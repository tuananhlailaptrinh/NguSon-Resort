package fu.se.smms.service.impl;

import fu.se.smms.config.VNPayProperties;
import fu.se.smms.dto.InvoiceDTO;
import fu.se.smms.dto.PaymentRequestDTO;
import fu.se.smms.dto.VNPayPaymentDTO;
import fu.se.smms.entity.*;
import fu.se.smms.exception.BusinessException;
import fu.se.smms.repository.*;
import fu.se.smms.service.PaymentService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.net.URLEncoder;
import java.nio.charset.Charset;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class PaymentServiceImpl implements PaymentService {

    private static final DateTimeFormatter VNPAY_DATE_FORMAT = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");
    private static final Charset VNPAY_URL_CHARSET = StandardCharsets.US_ASCII;
    private static final ZoneId VNPAY_ZONE_ID = ZoneId.of("Asia/Ho_Chi_Minh");

    private final PaymentRepository paymentRepository;
    private final InvoiceRepository invoiceRepository;
    private final BookingRepository bookingRepository;
    private final RoomRepository roomRepository;
    private final VNPayProperties vnPayProperties;

    public PaymentServiceImpl(
            PaymentRepository paymentRepository,
            InvoiceRepository invoiceRepository,
            BookingRepository bookingRepository,
            RoomRepository roomRepository,
            VNPayProperties vnPayProperties) {
        this.paymentRepository = paymentRepository;
        this.invoiceRepository = invoiceRepository;
        this.bookingRepository = bookingRepository;
        this.roomRepository = roomRepository;
        this.vnPayProperties = vnPayProperties;
    }

    @Override
    @Transactional
    public VNPayPaymentDTO createPaymentUrl(PaymentRequestDTO request, String ipAddress) {
        validateVNPayConfiguration();

        // 1. Fetch Invoice
        Invoice invoice = invoiceRepository.findById(request.getInvoiceId())
                .orElseThrow(() -> new BusinessException("INV-404", HttpStatus.NOT_FOUND, "Invoice not found: " + request.getInvoiceId()));

        if ("PAID".equals(invoice.getStatus())) {
            throw new BusinessException("INV-409", HttpStatus.CONFLICT, "Invoice is already paid");
        }
        if ("CANCELLED".equals(invoice.getStatus())) {
            throw new BusinessException("INV-409", HttpStatus.CONFLICT, "Cancelled invoice cannot be paid");
        }

        // 2. Determine Payment Amount
        BigDecimal amount;
        if ("DEPOSIT".equalsIgnoreCase(request.getPaymentType())) {
            // Deposit is exactly 30% of total invoice amount
            amount = invoice.getTotalAmount().multiply(new BigDecimal("0.30")).setScale(2, RoundingMode.HALF_UP);
        } else {
            // Final payment is the remaining amount due
            amount = invoice.getRemainingAmount();
        }

        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("INV-400", HttpStatus.BAD_REQUEST, "Payment amount must be greater than zero. Current: " + amount);
        }

        // 3. Create Payment record in PENDING status
        Payment payment = new Payment();
        payment.setInvoice(invoice);
        payment.setPaymentType(request.getPaymentType().toUpperCase());
        payment.setPaymentMethod(request.getPaymentMethod().toUpperCase());
        payment.setAmount(amount);
        payment.setStatus("PENDING");
        payment.setTransactionRef("TXN-" + System.currentTimeMillis() + "-" + new Random().nextInt(1000));
        payment = paymentRepository.save(payment);

        // 4. Generate VNPay URL
        long amountInVnpayUnit = amount
                .multiply(BigDecimal.valueOf(100))
                .setScale(0, RoundingMode.HALF_UP)
                .longValueExact();

        String paymentIdStr = payment.getId().toString();
        String invoiceIdStr = invoice.getInvoiceId().toString();
        String paymentTypeStr = payment.getPaymentType();

        // Include paymentId, invoiceId, amount, and paymentType in returnUrl query parameters
        String returnUrlWithParams = appendReturnParams(vnPayProperties.getReturnUrl(), paymentIdStr, invoiceIdStr, paymentTypeStr);

        String orderInfo = "Thanh toan hoa don " + invoiceIdStr + " giao dich " + paymentIdStr + " loai " + paymentTypeStr;

        Map<String, String> params = new LinkedHashMap<>();
        params.put("vnp_Version", vnPayProperties.getVersion());
        params.put("vnp_Command", vnPayProperties.getCommand());
        params.put("vnp_TmnCode", vnPayProperties.getTmnCode());
        params.put("vnp_Amount", String.valueOf(amountInVnpayUnit));
        params.put("vnp_CurrCode", vnPayProperties.getCurrCode());
        params.put("vnp_TxnRef", paymentIdStr);
        params.put("vnp_OrderInfo", orderInfo);
        params.put("vnp_OrderType", vnPayProperties.getOrderType());
        params.put("vnp_Locale", vnPayProperties.getLocale());
        params.put("vnp_ReturnUrl", returnUrlWithParams);
        params.put("vnp_IpAddr", ipAddress);
        LocalDateTime now = LocalDateTime.now(VNPAY_ZONE_ID);
        params.put("vnp_CreateDate", now.format(VNPAY_DATE_FORMAT));
        params.put("vnp_ExpireDate", now.plusMinutes(vnPayProperties.getExpireMinutes())
                .format(VNPAY_DATE_FORMAT));

        String query = buildQuery(params);
        String hashData = buildHashData(params);
        String secureHash = hmacSha512(vnPayProperties.getHashSecret(), hashData);

        String paymentUrl = vnPayProperties.getPayUrl() + "?" + query + "&vnp_SecureHash=" + secureHash;

        VNPayPaymentDTO dto = new VNPayPaymentDTO();
        dto.setOrderId(paymentIdStr);
        dto.setAmount(amount.setScale(0, RoundingMode.HALF_UP).longValueExact());
        dto.setOrderInfo(orderInfo);
        dto.setReturnUrl(returnUrlWithParams);
        dto.setPaymentUrl(paymentUrl);
        dto.setSecureHash(secureHash);
        dto.setResponseCode("00");

        return dto;
    }

    @Override
    @Transactional
    public InvoiceDTO processVNPayCallback(Map<String, String> callbackData) {
        // 1. Verify Hash
        verifyVNPaySignature(callbackData);

        // 2. Fetch Payment
        String txnRef = callbackData.get("vnp_TxnRef");
        Integer paymentId = Integer.valueOf(txnRef);
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new BusinessException("PAY-404", HttpStatus.NOT_FOUND, "Payment transaction not found: " + paymentId));

        Invoice invoice = payment.getInvoice();
        Booking booking = invoice.getBooking();

        // 3. Prevent duplicate callbacks (Idempotency)
        if (!"PENDING".equals(payment.getStatus())) {
            return toDto(invoice);
        }

        // 4. Verify Amount
        String rawAmount = callbackData.get("vnp_Amount");
        long amountSent = Long.parseLong(rawAmount);
        long amountExpected = payment.getAmount().multiply(BigDecimal.valueOf(100)).setScale(0, RoundingMode.HALF_UP).longValue();
        if (amountSent != amountExpected) {
            throw new BusinessException("PAY-400", HttpStatus.BAD_REQUEST, "Amount mismatch. Expected: " + amountExpected + " but received: " + amountSent);
        }

        // 5. Verify Response Code
        String responseCode = callbackData.get("vnp_ResponseCode");
        String transactionStatus = callbackData.get("vnp_TransactionStatus");
        boolean isSuccess = "00".equals(responseCode) && (transactionStatus == null || "00".equals(transactionStatus));

        if (isSuccess) {
            payment.setStatus("PAID");
            payment.setPaidAt(LocalDateTime.now());
            payment.setVnpayTransactionNo(callbackData.get("vnp_TransactionNo"));
            payment.setVnpayResponseCode(responseCode);

            // Update invoice/booking state depending on paymentType
            if ("DEPOSIT".equals(payment.getPaymentType())) {
                invoice.setDepositStatus("PAID");
                invoice.setStatus("DEPOSIT_PAID");
                booking.setStatus("CONFIRMED");
            } else if ("FINAL".equals(payment.getPaymentType())) {
                invoice.setStatus("PAID");
                booking.setStatus("COMPLETED");
                roomRepository.markRoomsAsDirtyAfterCheckout(booking.getBookingId());
            }

            // Recalculate paid and remaining amounts on invoice
            paymentRepository.save(payment);
            bookingRepository.save(booking);

            recalculateInvoiceBalances(invoice);
        } else {
            payment.setStatus("FAILED");
            payment.setVnpayResponseCode(responseCode);
            paymentRepository.save(payment);
        }

        return toDto(invoice);
    }

    @Override
    @Transactional
    public Map<String, String> processVNPayIpn(Map<String, String> callbackData) {
        try {
            // 1. Verify Hash
            verifyVNPaySignature(callbackData);

            // 2. Fetch Payment
            String txnRef = callbackData.get("vnp_TxnRef");
            if (txnRef == null) {
                return ipnResponse("99", "Missing vnp_TxnRef");
            }
            Integer paymentId = Integer.valueOf(txnRef);
            Payment payment = paymentRepository.findById(paymentId).orElse(null);
            if (payment == null) {
                return ipnResponse("01", "Order not found");
            }

            // 3. Verify Amount
            String rawAmount = callbackData.get("vnp_Amount");
            long amountSent = Long.parseLong(rawAmount);
            long amountExpected = payment.getAmount().multiply(BigDecimal.valueOf(100)).setScale(0, RoundingMode.HALF_UP).longValue();
            if (amountSent != amountExpected) {
                return ipnResponse("04", "Invalid amount");
            }

            // 4. Duplicate Callback Protection
            if (!"PENDING".equals(payment.getStatus())) {
                return ipnResponse("02", "Order already confirmed");
            }

            // 5. Update Payment & Invoice
            String responseCode = callbackData.get("vnp_ResponseCode");
            String transactionStatus = callbackData.get("vnp_TransactionStatus");
            boolean isSuccess = "00".equals(responseCode) && (transactionStatus == null || "00".equals(transactionStatus));

            Invoice invoice = payment.getInvoice();
            Booking booking = invoice.getBooking();

            if (isSuccess) {
                payment.setStatus("PAID");
                payment.setPaidAt(LocalDateTime.now());
                payment.setVnpayTransactionNo(callbackData.get("vnp_TransactionNo"));
                payment.setVnpayResponseCode(responseCode);

                if ("DEPOSIT".equals(payment.getPaymentType())) {
                    invoice.setDepositStatus("PAID");
                    invoice.setStatus("DEPOSIT_PAID");
                    booking.setStatus("CONFIRMED");
                } else if ("FINAL".equals(payment.getPaymentType())) {
                    invoice.setStatus("PAID");
                    booking.setStatus("COMPLETED");
                    roomRepository.markRoomsAsDirtyAfterCheckout(booking.getBookingId());
                }

                paymentRepository.save(payment);
                bookingRepository.save(booking);

                recalculateInvoiceBalances(invoice);
            } else {
                payment.setStatus("FAILED");
                payment.setVnpayResponseCode(responseCode);
                paymentRepository.save(payment);
            }

            return ipnResponse("00", "Confirm Success");

        } catch (BusinessException ex) {
            if ("INV-403".equals(ex.getCode())) {
                return ipnResponse("97", "Invalid signature");
            }
            return ipnResponse("99", ex.getMessage());
        } catch (Exception ex) {
            return ipnResponse("99", "Unknown error");
        }
    }

    private void recalculateInvoiceBalances(Invoice invoice) {
        List<Payment> allPayments = paymentRepository.findByInvoice_InvoiceIdOrderByCreatedAtAsc(invoice.getInvoiceId());
        BigDecimal totalPaid = allPayments.stream()
                .filter(p -> "PAID".equals(p.getStatus()))
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        invoice.setPaidAmount(totalPaid);
        BigDecimal remaining = invoice.getTotalAmount().subtract(totalPaid);
        if (remaining.compareTo(BigDecimal.ZERO) < 0) {
            remaining = BigDecimal.ZERO;
        }
        invoice.setRemainingAmount(remaining);

        if (remaining.compareTo(BigDecimal.ZERO) == 0 && "PAID".equals(invoice.getStatus())) {
            // Already set or verify completed state
            invoice.setStatus("PAID");
            invoice.getBooking().setStatus("COMPLETED");
            bookingRepository.save(invoice.getBooking());
        }

        invoiceRepository.save(invoice);
    }

    private void verifyVNPaySignature(Map<String, String> callbackParams) {
        String receivedHash = callbackParams.get("vnp_SecureHash");
        if (receivedHash == null || receivedHash.isBlank()) {
            throw new BusinessException("INV-403", HttpStatus.FORBIDDEN, "Missing VNPay secure hash");
        }

        Map<String, String> signedParams = new TreeMap<>(callbackParams);
        signedParams.remove("vnp_SecureHash");
        signedParams.remove("vnp_SecureHashType");

        // Remove parameters added to the return URL by ourselves to not corrupt signature validation
        signedParams.remove("paymentId");
        signedParams.remove("invoiceId");
        signedParams.remove("paymentType");

        String hashData = buildHashData(signedParams);
        String calculatedHash = hmacSha512(vnPayProperties.getHashSecret(), hashData);

        if (!calculatedHash.equalsIgnoreCase(receivedHash)) {
            throw new BusinessException("INV-403", HttpStatus.FORBIDDEN, "Invalid VNPay secure hash");
        }
    }

    private String buildQuery(Map<String, String> params) {
        return params.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .map(entry -> encode(entry.getKey()) + "=" + encode(entry.getValue()))
                .reduce((left, right) -> left + "&" + right)
                .orElse("");
    }

    private String buildHashData(Map<String, String> params) {
        return params.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .map(entry -> encode(entry.getKey()) + "=" + encode(entry.getValue()))
                .reduce((left, right) -> left + "&" + right)
                .orElse("");
    }

    private String encode(String value) {
        if (value == null) return "";
        return URLEncoder.encode(value, VNPAY_URL_CHARSET);
    }

    private String appendReturnParams(String returnUrl, String paymentId, String invoiceId, String paymentType) {
        String separator = returnUrl.contains("?") ? "&" : "?";
        return returnUrl + separator
                + "paymentId=" + encode(paymentId)
                + "&invoiceId=" + encode(invoiceId)
                + "&paymentType=" + encode(paymentType);
    }

    private void validateVNPayConfiguration() {
        if (isBlank(vnPayProperties.getPayUrl())
                || isBlank(vnPayProperties.getReturnUrl())
                || isBlank(vnPayProperties.getTmnCode())
                || isBlank(vnPayProperties.getHashSecret())) {
            throw new BusinessException("PAY-500", HttpStatus.INTERNAL_SERVER_ERROR,
                    "VNPay configuration is incomplete. Check pay-url, return-url, tmn-code and hash-secret.");
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    private String hmacSha512(String key, String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA512");
            mac.init(new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA512"));
            byte[] bytes = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder hash = new StringBuilder();
            for (byte b : bytes) {
                hash.append(String.format("%02x", b));
            }
            return hash.toString();
        } catch (Exception ex) {
            throw new BusinessException("INV-500", HttpStatus.INTERNAL_SERVER_ERROR, "Cannot sign VNPay request");
        }
    }

    private Map<String, String> ipnResponse(String rspCode, String message) {
        Map<String, String> response = new LinkedHashMap<>();
        response.put("RspCode", rspCode);
        response.put("Message", message);
        return response;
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

        // For backward compatibility mapping
        dto.setFinalAmount(invoice.getTotalAmount());
        dto.setAmountDue(invoice.getRemainingAmount());
        
        // Populate room, spa, food subtotals from line items
        BigDecimal roomSub = BigDecimal.ZERO;
        BigDecimal spaSub = BigDecimal.ZERO;
        BigDecimal foodSub = BigDecimal.ZERO;
        BigDecimal taxSub = BigDecimal.ZERO;

        if (invoice.getInvoiceItems() != null) {
            List<InvoiceDTO.InvoiceItemDTO> itemDtos = new ArrayList<>();
            for (InvoiceItem item : invoice.getInvoiceItems()) {
                itemDtos.add(new InvoiceDTO.InvoiceItemDTO(
                        item.getId(),
                        item.getItemType(),
                        item.getDescription(),
                        item.getQuantity(),
                        item.getUnitPrice(),
                        item.getTotalPrice(),
                        item.getCreatedAt()
                ));

                if ("ROOM".equals(item.getItemType())) {
                    roomSub = roomSub.add(item.getTotalPrice());
                } else if ("SPA".equals(item.getItemType())) {
                    spaSub = spaSub.add(item.getTotalPrice());
                } else if ("FOOD_BEVERAGE".equals(item.getItemType())) {
                    foodSub = foodSub.add(item.getTotalPrice());
                } else if ("VAT".equals(item.getItemType()) || "SERVICE_FEE".equals(item.getItemType())) {
                    taxSub = taxSub.add(item.getTotalPrice());
                }
            }
            dto.setItems(itemDtos);
        }

        dto.setRoomSubtotal(roomSub);
        dto.setSpaSubtotal(spaSub);
        dto.setFoodSubtotal(foodSub);
        dto.setTaxAndFees(taxSub);

        paymentRepository.findByInvoice_InvoiceIdOrderByCreatedAtAsc(invoice.getInvoiceId()).stream()
                .filter(payment -> payment.getVnpayTransactionNo() != null)
                .reduce((first, second) -> second)
                .ifPresent(payment -> {
                    dto.setVnpayTranId(payment.getVnpayTransactionNo());
                    dto.setPaymentTime(payment.getPaidAt());
                });

        return dto;
    }
}
