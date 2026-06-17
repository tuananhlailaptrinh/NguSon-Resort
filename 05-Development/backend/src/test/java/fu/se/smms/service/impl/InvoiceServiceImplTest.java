package fu.se.smms.service.impl;

import fu.se.smms.config.VNPayProperties;
import fu.se.smms.dto.InvoiceDTO;
import fu.se.smms.dto.VNPayPaymentDTO;
import fu.se.smms.entity.*;
import fu.se.smms.exception.BusinessException;
import fu.se.smms.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class InvoiceServiceImplTest {

    private InvoiceRepository invoiceRepository;
    private BookingRepository bookingRepository;
    private RoomBookingRepository roomBookingRepository;
    private RoomRepository roomRepository;
    private PaymentRepository paymentRepository;
    private InvoiceItemRepository invoiceItemRepository;
    private SystemConfigurationRepository systemConfigurationRepository;
    private VNPayProperties vnPayProperties;
    private InvoiceServiceImpl service;

    @BeforeEach
    void setUp() {
        invoiceRepository = mock(InvoiceRepository.class);
        bookingRepository = mock(BookingRepository.class);
        roomBookingRepository = mock(RoomBookingRepository.class);
        roomRepository = mock(RoomRepository.class);
        paymentRepository = mock(PaymentRepository.class);
        invoiceItemRepository = mock(InvoiceItemRepository.class);
        systemConfigurationRepository = mock(SystemConfigurationRepository.class);
        vnPayProperties = new VNPayProperties();

        vnPayProperties.setPayUrl("https://sandbox.vnpayment.vn/paymentv2/vpcpay.html");
        vnPayProperties.setReturnUrl("http://localhost:8080/api/invoices/vnpay-callback");
        vnPayProperties.setTmnCode("TEST");
        vnPayProperties.setHashSecret("test-secret");

        SystemConfiguration depositConfig = new SystemConfiguration();
        depositConfig.setConfigKey("deposit_ratio");
        depositConfig.setConfigValue("0.30");
        when(systemConfigurationRepository.findByConfigKey("deposit_ratio"))
                .thenReturn(Optional.of(depositConfig));

        service = new InvoiceServiceImpl(
                invoiceRepository,
                bookingRepository,
                roomBookingRepository,
                roomRepository,
                paymentRepository,
                invoiceItemRepository,
                vnPayProperties,
                systemConfigurationRepository
        );
    }

    // ─── Retrieve Invoice Tests ──────────────────────────────────────────────

    @Test
    @DisplayName("Retrieve Invoice by ID - Success")
    void getInvoiceById_success() {
        Invoice invoice = buildTestInvoice(1, "OPEN", "UNPAID");
        when(invoiceRepository.findById(1)).thenReturn(Optional.of(invoice));
        when(invoiceItemRepository.findByInvoice_InvoiceId(1)).thenReturn(new ArrayList<>());

        InvoiceDTO dto = service.getInvoiceById(1);

        assertNotNull(dto);
        assertEquals(1, dto.getInvoiceId());
        assertEquals("OPEN", dto.getStatus());
    }

    @Test
    @DisplayName("Retrieve Invoice by ID - Not Found")
    void getInvoiceById_notFound_throwsException() {
        when(invoiceRepository.findById(99)).thenReturn(Optional.empty());

        BusinessException ex = assertThrows(BusinessException.class, () -> service.getInvoiceById(99));
        assertEquals("INV-404", ex.getCode());
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
    }

    // ─── Cash Payment Tests ──────────────────────────────────────────────────

    @Test
    @DisplayName("Mark Cash Payment for DEPOSIT - Success")
    void markCashPayment_deposit_success() {
        Invoice invoice = buildTestInvoice(1, "OPEN", "UNPAID");
        invoice.setTotalAmount(new BigDecimal("10000000.00"));
        invoice.setRemainingAmount(new BigDecimal("10000000.00"));
        invoice.getBooking().setStatus("PENDING_DEPOSIT");

        when(invoiceRepository.findById(1)).thenReturn(Optional.of(invoice));
        when(invoiceItemRepository.findByInvoice_InvoiceId(1)).thenReturn(new ArrayList<>());
        when(paymentRepository.findByInvoice_InvoiceIdOrderByCreatedAtAsc(1)).thenReturn(new ArrayList<>());

        InvoiceDTO dto = service.markCashPayment(1);

        assertNotNull(dto);
        assertEquals("PAID", invoice.getDepositStatus());
        assertEquals("CONFIRMED", invoice.getBooking().getStatus());
        verify(paymentRepository).save(any(Payment.class));
        verify(roomBookingRepository).save(any(Booking.class));
    }

    @Test
    @DisplayName("Mark Cash Payment for FINAL - Success")
    void markCashPayment_final_success() {
        Invoice invoice = buildTestInvoice(1, "OPEN", "PAID");
        invoice.setTotalAmount(new BigDecimal("10000000.00"));
        invoice.setPaidAmount(new BigDecimal("3000000.00"));
        invoice.setRemainingAmount(new BigDecimal("7000000.00"));
        invoice.getBooking().setStatus("CONFIRMED");

        when(invoiceRepository.findById(1)).thenReturn(Optional.of(invoice));

        Payment paidDeposit = new Payment();
        paidDeposit.setAmount(new BigDecimal("3000000.00"));
        paidDeposit.setStatus("PAID");
        paidDeposit.setPaymentType("DEPOSIT");

        when(invoiceItemRepository.findByInvoice_InvoiceId(1)).thenReturn(new ArrayList<>());
        when(paymentRepository.findByInvoice_InvoiceIdOrderByCreatedAtAsc(1)).thenReturn(List.of(paidDeposit));

        InvoiceDTO dto = service.markCashPayment(1);

        assertNotNull(dto);
        assertEquals("PAID", invoice.getStatus());
        assertEquals("COMPLETED", invoice.getBooking().getStatus());
        verify(roomRepository).markRoomsAsDirtyAfterCheckout(invoice.getBooking().getBookingId());
        verify(paymentRepository).save(any(Payment.class));
        verify(roomBookingRepository).save(any(Booking.class));
    }

    // ─── VNPay Callback Tests ────────────────────────────────────────────────

    @Test
    @DisplayName("Valid VNPay callback marks invoice PAID")
    void validVNPayCallbackMarksInvoicePaid() {
        Invoice invoice = buildTestInvoice(1, "OPEN", "PAID");
        invoice.setTotalAmount(new BigDecimal("10000000.00"));
        invoice.setRemainingAmount(new BigDecimal("10000000.00"));
        invoice.getBooking().setStatus("CONFIRMED");

        when(invoiceRepository.findById(1)).thenReturn(Optional.of(invoice));
        when(invoiceRepository.save(any(Invoice.class))).thenAnswer(invocation -> invocation.getArgument(0));

        VNPayPaymentDTO result = new VNPayPaymentDTO();
        result.setOrderId("1");
        result.setResponseCode("00");
        result.setTransactionNo("VNP123456");
        result.setTransactionStatus("00");

        InvoiceDTO dto = service.processPaymentCallback(result);

        assertEquals("PAID", dto.getStatus());
        verify(paymentRepository).save(any(Payment.class));
    }

    // ─── Checkout Validation Tests ───────────────────────────────────────────

    @Test
    @DisplayName("Validate Checkout Lock - Blocks if pending spa sessions exist")
    void validateCheckoutLock_pendingSpa_throwsConflict() {
        when(invoiceRepository.countPendingSpaSessions(1)).thenReturn(1L);

        BusinessException ex = assertThrows(BusinessException.class, () -> service.validateCheckoutLock(1));
        assertEquals("INV-409", ex.getCode());
    }

    @Test
    @DisplayName("Perform Checkout - Success")
    void checkout_success() {
        Invoice invoice = buildTestInvoice(1, "OPEN", "PAID");
        invoice.setTotalAmount(new BigDecimal("3000000.00"));
        invoice.setPaidAmount(new BigDecimal("3000000.00"));
        invoice.setRemainingAmount(BigDecimal.ZERO);

        when(invoiceRepository.findById(1)).thenReturn(Optional.of(invoice));
        when(invoiceRepository.countPendingSpaSessions(any())).thenReturn(0L);
        when(invoiceRepository.countPendingFoodOrders(any())).thenReturn(0L);
        when(invoiceItemRepository.findByInvoice_InvoiceId(1)).thenReturn(new ArrayList<>());
        when(paymentRepository.findByInvoice_InvoiceIdOrderByCreatedAtAsc(1)).thenReturn(new ArrayList<>());

        InvoiceDTO dto = service.checkout(1);

        assertNotNull(dto);
        assertEquals("PAID", invoice.getStatus());
        assertEquals("COMPLETED", invoice.getBooking().getStatus());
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
}
