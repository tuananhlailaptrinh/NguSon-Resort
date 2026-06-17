package fu.se.smms.service.impl;

import fu.se.smms.config.VNPayProperties;
import fu.se.smms.dto.InvoiceDTO;
import fu.se.smms.dto.VNPayPaymentDTO;
import fu.se.smms.entity.*;
import fu.se.smms.exception.BusinessException;
import fu.se.smms.repository.*;
import fu.se.smms.service.InvoiceService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.Principal;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class InvoiceServiceImpl implements InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final BookingRepository bookingRepository;
    private final RoomBookingRepository roomBookingRepository;
    private final RoomRepository roomRepository;
    private final PaymentRepository paymentRepository;
    private final InvoiceItemRepository invoiceItemRepository;
    private final VNPayProperties vnPayProperties;
    private final SystemConfigurationRepository systemConfigurationRepository;

    public InvoiceServiceImpl(
            InvoiceRepository invoiceRepository,
            BookingRepository bookingRepository,
            RoomBookingRepository roomBookingRepository,
            RoomRepository roomRepository,
            PaymentRepository paymentRepository,
            InvoiceItemRepository invoiceItemRepository,
            VNPayProperties vnPayProperties,
            SystemConfigurationRepository systemConfigurationRepository) {
        this.invoiceRepository = invoiceRepository;
        this.bookingRepository = bookingRepository;
        this.roomBookingRepository = roomBookingRepository;
        this.roomRepository = roomRepository;
        this.paymentRepository = paymentRepository;
        this.invoiceItemRepository = invoiceItemRepository;
        this.vnPayProperties = vnPayProperties;
        this.systemConfigurationRepository = systemConfigurationRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public InvoiceDTO getInvoiceById(Integer invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> notFound("Invoice not found: " + invoiceId));
        return toDto(invoice);
    }

    @Override
    @Transactional(readOnly = true)
    public InvoiceDTO getInvoiceByBookingId(Integer bookingId) {
        Invoice invoice = invoiceRepository.findFirstByBooking_BookingId(bookingId)
                .orElseThrow(() -> notFound("Invoice not found for booking: " + bookingId));
        return toDto(invoice);
    }

    @Override
    @Transactional(readOnly = true)
    public List<InvoiceDTO> getInvoicesByUserId(Integer userId) {
        return invoiceRepository.findByBooking_User_UserId(userId).stream()
                .map(this::toDto)
                .toList();
    }

    @Override
    @Transactional
    public InvoiceDTO createInvoice(Integer bookingId) {
        Invoice invoice = invoiceRepository.findFirstByBooking_BookingId(bookingId)
                .orElseGet(() -> buildInvoiceForBooking(bookingId));

        recalculateInvoice(invoice);
        return toDto(invoice);
    }

    @Override
    @Transactional
    public InvoiceDTO markCashPayment(Integer invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> notFound("Invoice not found: " + invoiceId));

        if ("PAID".equals(invoice.getStatus())) {
            throw conflict("Invoice is already paid");
        }
        if ("CANCELLED".equals(invoice.getStatus())) {
            throw conflict("Cancelled invoice cannot be paid");
        }

        BigDecimal payableAmount = invoice.getRemainingAmount();
        if (payableAmount.compareTo(BigDecimal.ZERO) <= 0) {
            recalculateInvoice(invoice);
            payableAmount = invoice.getRemainingAmount();
        }

        Booking booking = invoice.getBooking();
        String paymentType = "FINAL";
        
        if (booking != null && "PENDING_DEPOSIT".equals(booking.getStatus())) {
            paymentType = "DEPOSIT";
        } else if ("UNPAID".equals(invoice.getDepositStatus())) {
            paymentType = "DEPOSIT";
        }

        Payment payment = new Payment();
        payment.setInvoice(invoice);
        payment.setPaymentType(paymentType);
        payment.setPaymentMethod("CASH");
        payment.setAmount(payableAmount);
        payment.setStatus("PAID");
        payment.setTransactionRef("CASH-" + System.currentTimeMillis());
        payment.setPaidAt(LocalDateTime.now());
        paymentRepository.save(payment);

        if ("DEPOSIT".equals(paymentType)) {
            invoice.setDepositStatus("PAID");
            if (booking != null) {
                booking.setStatus("CONFIRMED");
                booking.setTotalDeposit(payableAmount);
                roomBookingRepository.save(booking);
            }
        } else {
            invoice.setStatus("PAID");
            if (booking != null) {
                booking.setStatus("COMPLETED");
                roomRepository.markRoomsAsDirtyAfterCheckout(booking.getBookingId());
                roomBookingRepository.save(booking);
            }
        }

        invoiceRepository.save(invoice);
        recalculateInvoice(invoice);
        return toDto(invoice);
    }

    @Override
    @Transactional(readOnly = true)
    public void validateCheckoutLock(Integer bookingId) {
        Long pendingSpa = invoiceRepository.countPendingSpaSessions(bookingId);
        if (pendingSpa != null && pendingSpa > 0) {
            throw new BusinessException("INV-409", HttpStatus.CONFLICT,
                    "Không thể Check-out: Còn " + pendingSpa +
                    " buổi trị liệu Spa chưa hoàn thành hoặc chưa xác nhận.");
        }
        Long pendingFood = invoiceRepository.countPendingFoodOrders(bookingId);
        if (pendingFood != null && pendingFood > 0) {
            throw new BusinessException("INV-409", HttpStatus.CONFLICT,
                    "Không thể Check-out: Còn " + pendingFood +
                    " đơn gọi món F&B đang chế biến hoặc chờ xử lý.");
        }
    }

    @Override
    @Transactional
    public InvoiceDTO addInvoiceItem(Integer invoiceId, String itemType, String description, Integer quantity, BigDecimal unitPrice) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> notFound("Invoice not found: " + invoiceId));

        if ("PAID".equals(invoice.getStatus())) {
            throw conflict("Cannot add items: Invoice is already paid");
        }

        InvoiceItem item = new InvoiceItem();
        item.setInvoice(invoice);
        item.setItemType(itemType.toUpperCase());
        item.setDescription(description);
        item.setQuantity(quantity);
        item.setUnitPrice(unitPrice);
        item.setTotalPrice(unitPrice.multiply(BigDecimal.valueOf(quantity)));
        invoiceItemRepository.save(item);

        recalculateInvoice(invoice);
        return toDto(invoice);
    }

    @Override
    @Transactional
    public InvoiceDTO checkout(Integer invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> notFound("Invoice not found: " + invoiceId));

        Booking booking = invoice.getBooking();
        validateCheckoutLock(booking.getBookingId());

        recalculateInvoice(invoice);

        if (invoice.getRemainingAmount().compareTo(BigDecimal.ZERO) <= 0) {
            invoice.setStatus("PAID");
            booking.setStatus("COMPLETED");
            roomBookingRepository.save(booking);
            roomRepository.markRoomsAsDirtyAfterCheckout(booking.getBookingId());
            invoiceRepository.save(invoice);
        } else {
            // Logic for pending payment can be added here
        }

        return toDto(invoice);
    }

    @Override
    @Transactional
    public InvoiceDTO processPaymentCallback(VNPayPaymentDTO paymentResult) {
        Integer invoiceId = parseInvoiceId(paymentResult.getOrderId());
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> notFound("Invoice not found: " + invoiceId));

        Booking booking = invoice.getBooking();
        BigDecimal paymentAmount = payableAmount(invoice);

        boolean success = "00".equals(paymentResult.getResponseCode())
                && (paymentResult.getTransactionStatus() == null || "00".equals(paymentResult.getTransactionStatus()));

        Payment payment = new Payment();
        payment.setInvoice(invoice);
        payment.setAmount(paymentAmount);
        payment.setVnpayTransactionNo(paymentResult.getTransactionNo());
        payment.setVnpayResponseCode(paymentResult.getResponseCode());
        payment.setPaymentMethod("VNPAY");
        
        if (booking != null && "PENDING_DEPOSIT".equals(booking.getStatus())) {
            payment.setPaymentType("DEPOSIT");
        } else {
            payment.setPaymentType("FINAL");
        }

        if (success) {
            payment.setStatus("PAID");
            payment.setPaidAt(LocalDateTime.now());
            if ("DEPOSIT".equals(payment.getPaymentType())) {
                invoice.setDepositStatus("PAID");
                if (booking != null) {
                    booking.setStatus("CONFIRMED");
                    booking.setTotalDeposit(paymentAmount);
                }
            } else {
                invoice.setStatus("PAID");
                if (booking != null) {
                    booking.setStatus("COMPLETED");
                    roomRepository.markRoomsAsDirtyAfterCheckout(booking.getBookingId());
                }
            }
        } else {
            payment.setStatus("FAILED");
        }

        paymentRepository.save(payment);
        if (booking != null) {
            roomBookingRepository.save(booking);
        }
        invoiceRepository.save(invoice);
        recalculateInvoice(invoice);

        return toDto(invoice);
    }

    @Override
    @Transactional
    public InvoiceDTO processVNPayCallback(Map<String, String> callbackParams) {
        verifyVNPaySignature(callbackParams);

        VNPayPaymentDTO dto = new VNPayPaymentDTO();
        dto.setOrderId(callbackParams.get("vnp_TxnRef"));
        dto.setResponseCode(callbackParams.get("vnp_ResponseCode"));
        dto.setTransactionStatus(callbackParams.get("vnp_TransactionStatus"));
        dto.setTransactionNo(callbackParams.get("vnp_TransactionNo"));
        dto.setSecureHash(callbackParams.get("vnp_SecureHash"));
        
        validateVNPayAmount(dto.getOrderId(), callbackParams.get("vnp_Amount"));
        return processPaymentCallback(dto);
    }

    @Override
    @Transactional
    public Map<String, String> processVNPayIpn(Map<String, String> callbackParams) {
        try {
            verifyVNPaySignature(callbackParams);
            String orderId = callbackParams.get("vnp_TxnRef");
            Invoice invoice = invoiceRepository.findById(parseInvoiceId(orderId)).orElse(null);
            if (invoice == null) return ipnResponse("01", "Order not found");
            
            if (!isVNPayAmountValid(invoice, callbackParams.get("vnp_Amount"))) return ipnResponse("04", "Invalid amount");
            if ("PAID".equals(invoice.getStatus())) return ipnResponse("02", "Order already confirmed");

            VNPayPaymentDTO dto = new VNPayPaymentDTO();
            dto.setOrderId(orderId);
            dto.setResponseCode(callbackParams.get("vnp_ResponseCode"));
            dto.setTransactionStatus(callbackParams.get("vnp_TransactionStatus"));
            dto.setTransactionNo(callbackParams.get("vnp_TransactionNo"));
            processPaymentCallback(dto);
            return ipnResponse("00", "Confirm Success");
        } catch (Exception ex) {
            return ipnResponse("99", "Error: " + ex.getMessage());
        }
    }

    private Invoice buildInvoiceForBooking(Integer bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> notFound("Booking not found: " + bookingId));

        Invoice invoice = new Invoice();
        invoice.setBooking(booking);
        invoice.setStatus("OPEN");
        invoice.setDepositStatus("UNPAID");
        return invoice;
    }

    private void recalculateInvoice(Invoice invoice) {
        List<InvoiceItem> items = invoiceItemRepository.findByInvoice_InvoiceId(invoice.getInvoiceId());
        BigDecimal total = items.stream()
                .map(InvoiceItem::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<Payment> payments = paymentRepository.findByInvoice_InvoiceIdOrderByCreatedAtAsc(invoice.getInvoiceId());
        BigDecimal totalPaid = payments.stream()
                .filter(p -> "PAID".equals(p.getStatus()))
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        invoice.setTotalAmount(total);
        invoice.setPaidAmount(totalPaid);
        BigDecimal remaining = total.subtract(totalPaid);
        if (remaining.compareTo(BigDecimal.ZERO) < 0) remaining = BigDecimal.ZERO;
        invoice.setRemainingAmount(remaining);

        if (remaining.compareTo(BigDecimal.ZERO) == 0 && total.compareTo(BigDecimal.ZERO) > 0) {
            invoice.setStatus("PAID");
        }

        invoiceRepository.save(invoice);
    }

    private InvoiceDTO toDto(Invoice invoice) {
        InvoiceDTO dto = new InvoiceDTO();
        dto.setInvoiceId(invoice.getInvoiceId());
        dto.setUserId(invoice.getBooking().getUser().getUserId());
        dto.setBookingId(invoice.getBooking().getBookingId());
        dto.setTotalAmount(invoice.getTotalAmount());
        dto.setPaidAmount(invoice.getPaidAmount());
        dto.setRemainingAmount(invoice.getRemainingAmount());
        dto.setStatus(invoice.getStatus());
        dto.setDepositStatus(invoice.getDepositStatus());
        dto.setCreatedAt(invoice.getCreatedAt());
        dto.setUpdatedAt(invoice.getUpdatedAt());
        
        // For compatibility
        dto.setFinalAmount(invoice.getTotalAmount());
        dto.setAmountDue(invoice.getRemainingAmount());
        
        return dto;
    }

    private void verifyVNPaySignature(Map<String, String> callbackParams) {
        String receivedHash = callbackParams.get("vnp_SecureHash");
        Map<String, String> signedParams = new TreeMap<>(callbackParams);
        signedParams.remove("vnp_SecureHash");
        signedParams.remove("vnp_SecureHashType");
        String hashData = buildHashData(signedParams);
        String calculatedHash = hmacSha512(vnPayProperties.getHashSecret(), hashData);

        if (!calculatedHash.equalsIgnoreCase(receivedHash)) {
            throw new BusinessException("INV-403", HttpStatus.FORBIDDEN, "Invalid VNPay secure hash");
        }
    }

    private void validateVNPayAmount(String orderId, String rawAmount) {
        Invoice invoice = invoiceRepository.findById(parseInvoiceId(orderId))
                .orElseThrow(() -> notFound("Invoice not found: " + orderId));
        if (!isVNPayAmountValid(invoice, rawAmount)) {
            throw conflict("Invalid VNPay amount");
        }
    }

    private boolean isVNPayAmountValid(Invoice invoice, String rawAmount) {
        try {
            long expected = payableAmount(invoice)
                    .multiply(BigDecimal.valueOf(100))
                    .setScale(0, RoundingMode.HALF_UP)
                    .longValueExact();
            return expected == Long.parseLong(rawAmount);
        } catch (Exception ex) {
            return false;
        }
    }

    private BigDecimal payableAmount(Invoice invoice) {
        Booking booking = invoice.getBooking();
        if (booking != null && "PENDING_DEPOSIT".equals(booking.getStatus())) {
            BigDecimal total = invoice.getTotalAmount();
            return total.multiply(getDepositRatio()).setScale(0, RoundingMode.CEILING);
        }
        return invoice.getRemainingAmount();
    }

    private BigDecimal getDepositRatio() {
        return systemConfigurationRepository.findByConfigKey("deposit_ratio")
                .map(SystemConfiguration::getConfigValue)
                .map(BigDecimal::new)
                .orElse(new BigDecimal("0.30"));
    }

    private String buildHashData(Map<String, String> params) {
        return params.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .map(entry -> entry.getKey() + "=" + (entry.getValue() == null ? "" : entry.getValue()))
                .reduce((left, right) -> left + "&" + right)
                .orElse("");
    }

    private String hmacSha512(String key, String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA512");
            mac.init(new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA512"));
            byte[] bytes = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder hash = new StringBuilder();
            for (byte b : bytes) hash.append(String.format("%02x", b));
            return hash.toString();
        } catch (Exception e) {
            throw new RuntimeException("HMAC_SHA512 error", e);
        }
    }

    private Integer parseInvoiceId(String orderId) {
        try {
            return Integer.parseInt(orderId);
        } catch (Exception e) {
            // Handle prefix if any, e.g. INV-123
            return Integer.parseInt(orderId.replaceAll("[^0-9]", ""));
        }
    }

    private Map<String, String> ipnResponse(String rspCode, String message) {
        Map<String, String> response = new LinkedHashMap<>();
        response.put("RspCode", rspCode);
        response.put("Message", message);
        return response;
    }

    private BusinessException notFound(String message) {
        return new BusinessException("INV-404", HttpStatus.NOT_FOUND, message);
    }

    private BusinessException conflict(String message) {
        return new BusinessException("INV-409", HttpStatus.CONFLICT, message);
    }
}
