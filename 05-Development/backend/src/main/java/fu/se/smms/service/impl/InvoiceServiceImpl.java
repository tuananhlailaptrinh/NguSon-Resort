package fu.se.smms.service.impl;

import fu.se.smms.dto.InvoiceDTO;
import fu.se.smms.entity.*;
import fu.se.smms.exception.BusinessException;
import fu.se.smms.repository.*;
import fu.se.smms.service.InvoiceService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class InvoiceServiceImpl implements InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final BookingRepository bookingRepository;
    private final RoomRepository roomRepository;
    private final PaymentRepository paymentRepository;
    private final InvoiceItemRepository invoiceItemRepository;

    public InvoiceServiceImpl(
            InvoiceRepository invoiceRepository,
            BookingRepository bookingRepository,
            RoomRepository roomRepository,
            PaymentRepository paymentRepository,
            InvoiceItemRepository invoiceItemRepository) {
        this.invoiceRepository = invoiceRepository;
        this.bookingRepository = bookingRepository;
        this.roomRepository = roomRepository;
        this.paymentRepository = paymentRepository;
        this.invoiceItemRepository = invoiceItemRepository;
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
            // Recalculate just in case
            recalculateInvoice(invoice);
            payableAmount = invoice.getRemainingAmount();
        }

        // Determine payment type based on deposit status
        String paymentType = "DEPOSIT".equals(invoice.getDepositStatus()) ? "FINAL" : "DEPOSIT";
        if (invoice.getDepositStatus().equals("PAID")) {
            paymentType = "FINAL";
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
            invoice.setStatus("DEPOSIT_PAID");
            invoice.getBooking().setStatus("CONFIRMED");
        } else {
            invoice.setStatus("PAID");
            invoice.getBooking().setStatus("COMPLETED");
            roomRepository.markRoomsAsDirtyAfterCheckout(invoice.getBooking().getBookingId());
        }

        bookingRepository.save(invoice.getBooking());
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
                    " buổi trị liệu Spa chưa hoàn thành hoặc chưa xác nhận. " +
                    "Vui lòng hoàn tất tất cả lịch Spa trước khi trả phòng.");
        }
        Long pendingFood = invoiceRepository.countPendingFoodOrders(bookingId);
        if (pendingFood != null && pendingFood > 0) {
            throw new BusinessException("INV-409", HttpStatus.CONFLICT,
                    "Không thể Check-out: Còn " + pendingFood +
                    " đơn gọi món F&B đang chế biến hoặc chờ xử lý. " +
                    "Vui lòng đợi tất cả đơn ăn uống hoàn tất trước khi trả phòng.");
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
        if ("CANCELLED".equals(invoice.getStatus())) {
            throw conflict("Cannot add items: Invoice is cancelled");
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
            bookingRepository.save(booking);
            roomRepository.markRoomsAsDirtyAfterCheckout(booking.getBookingId());
            invoiceRepository.save(invoice);
        } else {
            // Create a pending FINAL payment record
            Payment payment = new Payment();
            payment.setInvoice(invoice);
            payment.setPaymentType("FINAL");
            payment.setPaymentMethod("VNPAY");
            payment.setAmount(invoice.getRemainingAmount());
            payment.setStatus("PENDING");
            payment.setTransactionRef("TXN-FINAL-" + System.currentTimeMillis());
            paymentRepository.save(payment);
        }

        return toDto(invoice);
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
        if (remaining.compareTo(BigDecimal.ZERO) < 0) {
            remaining = BigDecimal.ZERO;
        }
        invoice.setRemainingAmount(remaining);

        if (remaining.compareTo(BigDecimal.ZERO) == 0 && total.compareTo(BigDecimal.ZERO) > 0) {
            invoice.setStatus("PAID");
            if (!"COMPLETED".equals(invoice.getBooking().getStatus())) {
                invoice.getBooking().setStatus("COMPLETED");
                bookingRepository.save(invoice.getBooking());
                roomRepository.markRoomsAsDirtyAfterCheckout(invoice.getBooking().getBookingId());
            }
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

        // For backward compatibility
        dto.setFinalAmount(invoice.getTotalAmount());
        dto.setAmountDue(invoice.getRemainingAmount());

        BigDecimal roomSub = BigDecimal.ZERO;
        BigDecimal spaSub = BigDecimal.ZERO;
        BigDecimal foodSub = BigDecimal.ZERO;
        BigDecimal taxSub = BigDecimal.ZERO;

        List<InvoiceItem> items = invoiceItemRepository.findByInvoice_InvoiceId(invoice.getInvoiceId());
        List<InvoiceDTO.InvoiceItemDTO> itemDtos = new ArrayList<>();
        
        for (InvoiceItem item : items) {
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
        dto.setRoomSubtotal(roomSub);
        dto.setSpaSubtotal(spaSub);
        dto.setFoodSubtotal(foodSub);
        dto.setTaxAndFees(taxSub);

        return dto;
    }

    private BusinessException notFound(String message) {
        return new BusinessException("INV-404", HttpStatus.NOT_FOUND, message);
    }

    private BusinessException conflict(String message) {
        return new BusinessException("INV-409", HttpStatus.CONFLICT, message);
    }
}
