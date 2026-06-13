package fu.se.smms.service.impl;

import fu.se.smms.dto.InvoiceDTO;
import fu.se.smms.entity.*;
import fu.se.smms.exception.BusinessException;
import fu.se.smms.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class InvoiceServiceImplTest {

    private InvoiceRepository invoiceRepository;
    private BookingRepository bookingRepository;
    private RoomRepository roomRepository;
    private PaymentRepository paymentRepository;
    private InvoiceItemRepository invoiceItemRepository;
    private InvoiceServiceImpl service;

    @BeforeEach
    void setUp() {
        invoiceRepository = mock(InvoiceRepository.class);
        bookingRepository = mock(BookingRepository.class);
        roomRepository = mock(RoomRepository.class);
        paymentRepository = mock(PaymentRepository.class);
        invoiceItemRepository = mock(InvoiceItemRepository.class);

        service = new InvoiceServiceImpl(
                invoiceRepository,
                bookingRepository,
                roomRepository,
                paymentRepository,
                invoiceItemRepository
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
        assertEquals("UNPAID", dto.getDepositStatus());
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

        when(invoiceRepository.findById(1)).thenReturn(Optional.of(invoice));
        when(invoiceItemRepository.findByInvoice_InvoiceId(1)).thenReturn(new ArrayList<>());
        when(paymentRepository.findByInvoice_InvoiceIdOrderByCreatedAtAsc(1)).thenReturn(new ArrayList<>());

        InvoiceDTO dto = service.markCashPayment(1);

        assertNotNull(dto);
        assertEquals("DEPOSIT_PAID", dto.getStatus());
        assertEquals("PAID", dto.getDepositStatus());
        assertEquals("CONFIRMED", invoice.getBooking().getStatus());
        verify(paymentRepository).save(any(Payment.class));
        verify(bookingRepository).save(any(Booking.class));
    }

    @Test
    @DisplayName("Mark Cash Payment for FINAL - Success")
    void markCashPayment_final_success() {
        Invoice invoice = buildTestInvoice(1, "DEPOSIT_PAID", "PAID");
        invoice.setTotalAmount(new BigDecimal("10000000.00"));
        invoice.setPaidAmount(new BigDecimal("3000000.00"));
        invoice.setRemainingAmount(new BigDecimal("7000000.00"));

        when(invoiceRepository.findById(1)).thenReturn(Optional.of(invoice));

        Payment paidDeposit = new Payment();
        paidDeposit.setAmount(new BigDecimal("3000000.00"));
        paidDeposit.setStatus("PAID");
        paidDeposit.setPaymentType("DEPOSIT");

        when(invoiceItemRepository.findByInvoice_InvoiceId(1)).thenReturn(new ArrayList<>());
        // Mock that payments list now includes the new cash payment which makes paid amount = total
        when(paymentRepository.findByInvoice_InvoiceIdOrderByCreatedAtAsc(1)).thenAnswer(inv -> {
            Payment cashFinal = new Payment();
            cashFinal.setAmount(new BigDecimal("7000000.00"));
            cashFinal.setStatus("PAID");
            cashFinal.setPaymentType("FINAL");
            return List.of(paidDeposit, cashFinal);
        });

        InvoiceDTO dto = service.markCashPayment(1);

        assertNotNull(dto);
        assertEquals("PAID", dto.getStatus());
        assertEquals("COMPLETED", invoice.getBooking().getStatus());
        verify(roomRepository).markRoomsAsDirtyAfterCheckout(invoice.getBooking().getBookingId());
        verify(paymentRepository).save(any(Payment.class));
        verify(bookingRepository).save(any(Booking.class));
    }

    @Test
    @DisplayName("Mark Cash Payment - Invoice already PAID throws conflict")
    void markCashPayment_alreadyPaid_throwsConflict() {
        Invoice invoice = buildTestInvoice(1, "PAID", "PAID");
        when(invoiceRepository.findById(1)).thenReturn(Optional.of(invoice));

        BusinessException ex = assertThrows(BusinessException.class, () -> service.markCashPayment(1));
        assertEquals("INV-409", ex.getCode());
    }

    // ─── Add Invoice Item Tests ──────────────────────────────────────────────

    @Test
    @DisplayName("Add Invoice Item - Success")
    void addInvoiceItem_success() {
        Invoice invoice = buildTestInvoice(1, "OPEN", "UNPAID");
        invoice.setTotalAmount(BigDecimal.ZERO);
        invoice.setRemainingAmount(BigDecimal.ZERO);

        when(invoiceRepository.findById(1)).thenReturn(Optional.of(invoice));
        
        InvoiceItem item = new InvoiceItem();
        item.setItemType("SPA");
        item.setUnitPrice(new BigDecimal("500000.00"));
        item.setQuantity(2);
        item.setTotalPrice(new BigDecimal("1000000.00"));

        when(invoiceItemRepository.findByInvoice_InvoiceId(1)).thenReturn(List.of(item));
        when(paymentRepository.findByInvoice_InvoiceIdOrderByCreatedAtAsc(1)).thenReturn(new ArrayList<>());

        InvoiceDTO dto = service.addInvoiceItem(1, "SPA", "Massage", 2, new BigDecimal("500000.00"));

        assertNotNull(dto);
        assertEquals(new BigDecimal("1000000.00"), dto.getTotalAmount());
        assertEquals(new BigDecimal("1000000.00"), dto.getRemainingAmount());
        verify(invoiceItemRepository).save(any(InvoiceItem.class));
    }

    // ─── Checkout Validation and Checkout Lock Tests ─────────────────────────

    @Test
    @DisplayName("Validate Checkout Lock - Blocks if pending spa sessions exist")
    void validateCheckoutLock_pendingSpa_throwsConflict() {
        when(invoiceRepository.countPendingSpaSessions(1)).thenReturn(1L);

        BusinessException ex = assertThrows(BusinessException.class, () -> service.validateCheckoutLock(1));
        assertEquals("INV-409", ex.getCode());
        assertTrue(ex.getMessage().contains("Spa"));
    }

    @Test
    @DisplayName("Validate Checkout Lock - Blocks if pending F&B orders exist")
    void validateCheckoutLock_pendingFood_throwsConflict() {
        when(invoiceRepository.countPendingSpaSessions(1)).thenReturn(0L);
        when(invoiceRepository.countPendingFoodOrders(1)).thenReturn(2L);

        BusinessException ex = assertThrows(BusinessException.class, () -> service.validateCheckoutLock(1));
        assertEquals("INV-409", ex.getCode());
        assertTrue(ex.getMessage().contains("F&B"));
    }

    @Test
    @DisplayName("Perform Checkout - Remaining amount = 0 marks as PAID and COMPLETED")
    void checkout_noRemainingAmount_marksPaid() {
        Invoice invoice = buildTestInvoice(1, "DEPOSIT_PAID", "PAID");
        invoice.setTotalAmount(new BigDecimal("3000000.00"));
        invoice.setPaidAmount(new BigDecimal("3000000.00"));
        invoice.setRemainingAmount(BigDecimal.ZERO);

        when(invoiceRepository.findById(1)).thenReturn(Optional.of(invoice));
        when(invoiceRepository.countPendingSpaSessions(any())).thenReturn(0L);
        when(invoiceRepository.countPendingFoodOrders(any())).thenReturn(0L);
        when(invoiceItemRepository.findByInvoice_InvoiceId(1)).thenReturn(new ArrayList<>());
        
        Payment payment = new Payment();
        payment.setAmount(new BigDecimal("3000000.00"));
        payment.setStatus("PAID");
        when(paymentRepository.findByInvoice_InvoiceIdOrderByCreatedAtAsc(1)).thenReturn(List.of(payment));

        InvoiceDTO dto = service.checkout(1);

        assertNotNull(dto);
        assertEquals("PAID", dto.getStatus());
        assertEquals("COMPLETED", invoice.getBooking().getStatus());
        verify(roomRepository).markRoomsAsDirtyAfterCheckout(invoice.getBooking().getBookingId());
    }

    @Test
    @DisplayName("Perform Checkout - With remaining balance creates PENDING final payment")
    void checkout_withRemainingBalance_createsPendingPayment() {
        Invoice invoice = buildTestInvoice(1, "DEPOSIT_PAID", "PAID");
        invoice.setTotalAmount(new BigDecimal("5000000.00"));
        invoice.setPaidAmount(new BigDecimal("1500000.00"));
        invoice.setRemainingAmount(new BigDecimal("3500000.00"));

        when(invoiceRepository.findById(1)).thenReturn(Optional.of(invoice));
        when(invoiceRepository.countPendingSpaSessions(any())).thenReturn(0L);
        when(invoiceRepository.countPendingFoodOrders(any())).thenReturn(0L);
        
        InvoiceItem item = new InvoiceItem();
        item.setUnitPrice(new BigDecimal("5000000.00"));
        item.setQuantity(1);
        item.setTotalPrice(new BigDecimal("5000000.00"));
        when(invoiceItemRepository.findByInvoice_InvoiceId(1)).thenReturn(List.of(item));
        
        Payment payment = new Payment();
        payment.setAmount(new BigDecimal("1500000.00"));
        payment.setStatus("PAID");
        when(paymentRepository.findByInvoice_InvoiceIdOrderByCreatedAtAsc(1)).thenReturn(List.of(payment));

        InvoiceDTO dto = service.checkout(1);

        assertNotNull(dto);
        assertEquals("DEPOSIT_PAID", dto.getStatus()); // remains DEPOSIT_PAID until fully paid
        verify(paymentRepository).save(argThat(p -> "FINAL".equals(p.getPaymentType()) && "PENDING".equals(p.getStatus())));
    }

    // ─── Helper Methods ──────────────────────────────────────────────────────

    private Invoice buildTestInvoice(Integer invoiceId, String status, String depositStatus) {
        User user = new User();
        user.setUserId(5);
        user.setFullName("Test Customer");

        Booking booking = new Booking();
        booking.setBookingId(10);
        booking.setUser(user);
        booking.setStatus("CONFIRMED");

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
