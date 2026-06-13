package fu.se.smms.service.impl;

import fu.se.smms.config.VNPayProperties;
import fu.se.smms.dto.InvoiceDTO;
import fu.se.smms.dto.PaymentRequestDTO;
import fu.se.smms.dto.VNPayPaymentDTO;
import fu.se.smms.entity.*;
import fu.se.smms.exception.BusinessException;
import fu.se.smms.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class PaymentServiceImplTest {

    private PaymentRepository paymentRepository;
    private InvoiceRepository invoiceRepository;
    private BookingRepository bookingRepository;
    private RoomRepository roomRepository;
    private VNPayProperties vnPayProperties;
    private PaymentServiceImpl service;

    @BeforeEach
    void setUp() {
        paymentRepository = mock(PaymentRepository.class);
        invoiceRepository = mock(InvoiceRepository.class);
        bookingRepository = mock(BookingRepository.class);
        roomRepository = mock(RoomRepository.class);

        vnPayProperties = new VNPayProperties();
        vnPayProperties.setVersion("2.1.0");
        vnPayProperties.setCommand("pay");
        vnPayProperties.setTmnCode("TEST_TMN");
        vnPayProperties.setCurrCode("VND");
        vnPayProperties.setOrderType("other");
        vnPayProperties.setLocale("vn");
        vnPayProperties.setReturnUrl("http://localhost:8080/api/payments/vnpay/return");
        vnPayProperties.setPayUrl("https://sandbox.vnpayment.vn/paymentv2/vpcpay.html");
        vnPayProperties.setHashSecret("test_secret_key");
        vnPayProperties.setExpireMinutes(15);

        service = new PaymentServiceImpl(
                paymentRepository,
                invoiceRepository,
                bookingRepository,
                roomRepository,
                vnPayProperties
        );
    }

    // ─── createPaymentUrl Tests ──────────────────────────────────────────────

    @Test
    @DisplayName("Create Payment URL for DEPOSIT - Success")
    void createPaymentUrl_deposit_success() {
        Invoice invoice = buildTestInvoice(1, "OPEN", "UNPAID");
        invoice.setTotalAmount(new BigDecimal("10000000.00")); // Deposit will be 3,000,000.00 (30%)

        when(invoiceRepository.findById(1)).thenReturn(Optional.of(invoice));
        
        Payment savedPayment = new Payment();
        savedPayment.setId(101);
        savedPayment.setInvoice(invoice);
        savedPayment.setPaymentType("DEPOSIT");
        savedPayment.setAmount(new BigDecimal("3000000.00"));
        savedPayment.setStatus("PENDING");

        when(paymentRepository.save(any(Payment.class))).thenReturn(savedPayment);

        PaymentRequestDTO request = new PaymentRequestDTO();
        request.setInvoiceId(1);
        request.setPaymentType("DEPOSIT");
        request.setPaymentMethod("VNPAY");

        VNPayPaymentDTO result = service.createPaymentUrl(request, "127.0.0.1");

        assertNotNull(result);
        assertEquals("101", result.getOrderId());
        assertEquals(3000000L, result.getAmount());
        assertTrue(result.getPaymentUrl().contains("vnp_Amount=300000000")); // Amount in VNPay is *100
        assertTrue(result.getPaymentUrl().contains("vnp_TxnRef=101"));
        verify(paymentRepository).save(any(Payment.class));
    }

    @Test
    @DisplayName("Create Payment URL for FINAL - Success")
    void createPaymentUrl_final_success() {
        Invoice invoice = buildTestInvoice(1, "DEPOSIT_PAID", "PAID");
        invoice.setTotalAmount(new BigDecimal("10000000.00"));
        invoice.setPaidAmount(new BigDecimal("3000000.00"));
        invoice.setRemainingAmount(new BigDecimal("7000000.00"));

        when(invoiceRepository.findById(1)).thenReturn(Optional.of(invoice));

        Payment savedPayment = new Payment();
        savedPayment.setId(102);
        savedPayment.setInvoice(invoice);
        savedPayment.setPaymentType("FINAL");
        savedPayment.setAmount(new BigDecimal("7000000.00"));
        savedPayment.setStatus("PENDING");

        when(paymentRepository.save(any(Payment.class))).thenReturn(savedPayment);

        PaymentRequestDTO request = new PaymentRequestDTO();
        request.setInvoiceId(1);
        request.setPaymentType("FINAL");
        request.setPaymentMethod("VNPAY");

        VNPayPaymentDTO result = service.createPaymentUrl(request, "127.0.0.1");

        assertNotNull(result);
        assertEquals("102", result.getOrderId());
        assertEquals(7000000L, result.getAmount());
        assertTrue(result.getPaymentUrl().contains("vnp_Amount=700000000"));
    }

    @Test
    @DisplayName("Create Payment URL - Invoice Already Paid throws Conflict")
    void createPaymentUrl_alreadyPaid_throwsConflict() {
        Invoice invoice = buildTestInvoice(1, "PAID", "PAID");
        when(invoiceRepository.findById(1)).thenReturn(Optional.of(invoice));

        PaymentRequestDTO request = new PaymentRequestDTO();
        request.setInvoiceId(1);
        request.setPaymentType("FINAL");
        request.setPaymentMethod("VNPAY");

        BusinessException ex = assertThrows(BusinessException.class, () -> service.createPaymentUrl(request, "127.0.0.1"));
        assertEquals("INV-409", ex.getCode());
    }

    // ─── Callback & IPN Tests ────────────────────────────────────────────────

    @Test
    @DisplayName("Process VNPay Callback - Successful Deposit Payment")
    void processVNPayCallback_depositSuccess_updatesState() {
        Invoice invoice = buildTestInvoice(1, "OPEN", "UNPAID");
        invoice.setTotalAmount(new BigDecimal("10000000.00"));
        invoice.setRemainingAmount(new BigDecimal("10000000.00"));

        Payment payment = new Payment();
        payment.setId(101);
        payment.setInvoice(invoice);
        payment.setPaymentType("DEPOSIT");
        payment.setAmount(new BigDecimal("3000000.00"));
        payment.setStatus("PENDING");

        when(paymentRepository.findById(101)).thenReturn(Optional.of(payment));

        Map<String, String> callbackParams = new HashMap<>();
        callbackParams.put("vnp_Amount", "300000000"); // 3,000,000 * 100
        callbackParams.put("vnp_ResponseCode", "00");
        callbackParams.put("vnp_TransactionNo", "12345678");
        callbackParams.put("vnp_TxnRef", "101");
        
        // Mock calculations inside recalculateInvoiceBalances
        when(paymentRepository.findByInvoice_InvoiceIdOrderByCreatedAtAsc(1)).thenReturn(List.of(payment));

        // Sign parameters
        String hash = signParams(callbackParams, vnPayProperties.getHashSecret());
        callbackParams.put("vnp_SecureHash", hash);

        InvoiceDTO dto = service.processVNPayCallback(callbackParams);

        assertNotNull(dto);
        assertEquals("PAID", payment.getStatus());
        assertEquals("PAID", invoice.getDepositStatus());
        assertEquals("DEPOSIT_PAID", invoice.getStatus());
        assertEquals("CONFIRMED", invoice.getBooking().getStatus());
        verify(paymentRepository).save(payment);
        verify(bookingRepository).save(invoice.getBooking());
        verify(invoiceRepository).save(invoice);
    }

    @Test
    @DisplayName("Process VNPay Callback - Successful Final Payment")
    void processVNPayCallback_finalSuccess_updatesState() {
        Invoice invoice = buildTestInvoice(1, "DEPOSIT_PAID", "PAID");
        invoice.setTotalAmount(new BigDecimal("10000000.00"));
        invoice.setRemainingAmount(new BigDecimal("7000000.00"));

        Payment payment = new Payment();
        payment.setId(102);
        payment.setInvoice(invoice);
        payment.setPaymentType("FINAL");
        payment.setAmount(new BigDecimal("7000000.00"));
        payment.setStatus("PENDING");

        when(paymentRepository.findById(102)).thenReturn(Optional.of(payment));

        Map<String, String> callbackParams = new HashMap<>();
        callbackParams.put("vnp_Amount", "700000000");
        callbackParams.put("vnp_ResponseCode", "00");
        callbackParams.put("vnp_TransactionNo", "12345679");
        callbackParams.put("vnp_TxnRef", "102");

        // Mock calculations inside recalculateInvoiceBalances
        when(paymentRepository.findByInvoice_InvoiceIdOrderByCreatedAtAsc(1)).thenReturn(List.of(payment));

        String hash = signParams(callbackParams, vnPayProperties.getHashSecret());
        callbackParams.put("vnp_SecureHash", hash);

        InvoiceDTO dto = service.processVNPayCallback(callbackParams);

        assertNotNull(dto);
        assertEquals("PAID", payment.getStatus());
        assertEquals("PAID", invoice.getStatus());
        assertEquals("COMPLETED", invoice.getBooking().getStatus());
        verify(paymentRepository).save(payment);
        verify(bookingRepository).save(invoice.getBooking());
        verify(invoiceRepository).save(invoice);
    }

    @Test
    @DisplayName("Process VNPay Callback - Idempotency checks return early")
    void processVNPayCallback_alreadyProcessed_returnsImmediately() {
        Invoice invoice = buildTestInvoice(1, "DEPOSIT_PAID", "PAID");

        Payment payment = new Payment();
        payment.setId(101);
        payment.setInvoice(invoice);
        payment.setPaymentType("DEPOSIT");
        payment.setStatus("PAID"); // Already processed

        when(paymentRepository.findById(101)).thenReturn(Optional.of(payment));

        Map<String, String> callbackParams = new HashMap<>();
        callbackParams.put("vnp_Amount", "300000000");
        callbackParams.put("vnp_ResponseCode", "00");
        callbackParams.put("vnp_TxnRef", "101");

        String hash = signParams(callbackParams, vnPayProperties.getHashSecret());
        callbackParams.put("vnp_SecureHash", hash);

        InvoiceDTO dto = service.processVNPayCallback(callbackParams);

        assertNotNull(dto);
        verify(paymentRepository, never()).save(any(Payment.class));
    }

    @Test
    @DisplayName("Process VNPay Callback - Amount mismatch throws exception")
    void processVNPayCallback_amountMismatch_throwsException() {
        Invoice invoice = buildTestInvoice(1, "OPEN", "UNPAID");

        Payment payment = new Payment();
        payment.setId(101);
        payment.setInvoice(invoice);
        payment.setAmount(new BigDecimal("3000000.00"));
        payment.setStatus("PENDING");

        when(paymentRepository.findById(101)).thenReturn(Optional.of(payment));

        Map<String, String> callbackParams = new HashMap<>();
        callbackParams.put("vnp_Amount", "500000000"); // 5,000,000 * 100 instead of 3,000,000
        callbackParams.put("vnp_ResponseCode", "00");
        callbackParams.put("vnp_TxnRef", "101");

        String hash = signParams(callbackParams, vnPayProperties.getHashSecret());
        callbackParams.put("vnp_SecureHash", hash);

        BusinessException ex = assertThrows(BusinessException.class, () -> service.processVNPayCallback(callbackParams));
        assertEquals("PAY-400", ex.getCode());
        verify(paymentRepository, never()).save(any(Payment.class));
    }

    @Test
    @DisplayName("Process VNPay IPN - Success returns RspCode 00")
    void processVNPayIpn_success_returns00() {
        Invoice invoice = buildTestInvoice(1, "OPEN", "UNPAID");
        invoice.setTotalAmount(new BigDecimal("10000000.00"));
        invoice.setRemainingAmount(new BigDecimal("10000000.00"));

        Payment payment = new Payment();
        payment.setId(101);
        payment.setInvoice(invoice);
        payment.setPaymentType("DEPOSIT");
        payment.setAmount(new BigDecimal("3000000.00"));
        payment.setStatus("PENDING");

        when(paymentRepository.findById(101)).thenReturn(Optional.of(payment));
        when(paymentRepository.findByInvoice_InvoiceIdOrderByCreatedAtAsc(1)).thenReturn(List.of(payment));

        Map<String, String> callbackParams = new HashMap<>();
        callbackParams.put("vnp_Amount", "300000000");
        callbackParams.put("vnp_ResponseCode", "00");
        callbackParams.put("vnp_TransactionNo", "12345678");
        callbackParams.put("vnp_TxnRef", "101");

        String hash = signParams(callbackParams, vnPayProperties.getHashSecret());
        callbackParams.put("vnp_SecureHash", hash);

        Map<String, String> ipnResult = service.processVNPayIpn(callbackParams);

        assertEquals("00", ipnResult.get("RspCode"));
        assertEquals("Confirm Success", ipnResult.get("Message"));
        assertEquals("PAID", payment.getStatus());
    }

    @Test
    @DisplayName("Process VNPay IPN - Already Confirmed returns RspCode 02")
    void processVNPayIpn_alreadyPaid_returns02() {
        Invoice invoice = buildTestInvoice(1, "DEPOSIT_PAID", "PAID");

        Payment payment = new Payment();
        payment.setId(101);
        payment.setInvoice(invoice);
        payment.setAmount(new BigDecimal("3000000.00"));
        payment.setStatus("PAID"); // already PAID

        when(paymentRepository.findById(101)).thenReturn(Optional.of(payment));

        Map<String, String> callbackParams = new HashMap<>();
        callbackParams.put("vnp_Amount", "300000000");
        callbackParams.put("vnp_ResponseCode", "00");
        callbackParams.put("vnp_TxnRef", "101");

        String hash = signParams(callbackParams, vnPayProperties.getHashSecret());
        callbackParams.put("vnp_SecureHash", hash);

        Map<String, String> ipnResult = service.processVNPayIpn(callbackParams);

        assertEquals("02", ipnResult.get("RspCode"));
        assertEquals("Order already confirmed", ipnResult.get("Message"));
    }

    // ─── Helper Methods ──────────────────────────────────────────────────────

    private Invoice buildTestInvoice(Integer invoiceId, String status, String depositStatus) {
        User user = new User();
        user.setUserId(5);
        user.setFullName("Test Customer");

        Booking booking = new Booking();
        booking.setBookingId(10);
        booking.setUser(user);
        booking.setStatus("PENDING");

        Invoice invoice = new Invoice();
        invoice.setInvoiceId(invoiceId);
        invoice.setBooking(booking);
        invoice.setStatus(status);
        invoice.setDepositStatus(depositStatus);
        invoice.setCreatedAt(LocalDateTime.now());
        invoice.setUpdatedAt(LocalDateTime.now());
        return invoice;
    }

    private String signParams(Map<String, String> params, String secret) {
        try {
            Map<String, String> sorted = new TreeMap<>(params);
            sorted.remove("vnp_SecureHash");
            sorted.remove("vnp_SecureHashType");
            
            StringBuilder sb = new StringBuilder();
            for (Map.Entry<String, String> entry : sorted.entrySet()) {
                if (sb.length() > 0) {
                    sb.append("&");
                }
                sb.append(java.net.URLEncoder.encode(entry.getKey(), "UTF-8"))
                  .append("=")
                  .append(java.net.URLEncoder.encode(entry.getValue() == null ? "" : entry.getValue(), "UTF-8"));
            }

            Mac mac = Mac.getInstance("HmacSHA512");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA512"));
            byte[] bytes = mac.doFinal(sb.toString().getBytes(StandardCharsets.UTF_8));
            StringBuilder hash = new StringBuilder();
            for (byte b : bytes) {
                hash.append(String.format("%02x", b));
            }
            return hash.toString();
        } catch (Exception ex) {
            throw new RuntimeException(ex);
        }
    }
}
