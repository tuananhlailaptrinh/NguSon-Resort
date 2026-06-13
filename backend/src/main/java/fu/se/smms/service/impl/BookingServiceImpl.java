package fu.se.smms.service.impl;

import fu.se.smms.dto.BookingRequestDTO;
import fu.se.smms.dto.BookingResponseDTO;
import fu.se.smms.entity.*;
import fu.se.smms.exception.BusinessException;
import fu.se.smms.repository.*;
import fu.se.smms.service.BookingService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class BookingServiceImpl implements BookingService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final RetreatPackageRepository retreatPackageRepository;
    private final RoomTypeRepository roomTypeRepository;
    private final RoomRepository roomRepository;
    private final InvoiceRepository invoiceRepository;
    private final InvoiceItemRepository invoiceItemRepository;

    public BookingServiceImpl(
            BookingRepository bookingRepository,
            UserRepository userRepository,
            RetreatPackageRepository retreatPackageRepository,
            RoomTypeRepository roomTypeRepository,
            RoomRepository roomRepository,
            InvoiceRepository invoiceRepository,
            InvoiceItemRepository invoiceItemRepository) {
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.retreatPackageRepository = retreatPackageRepository;
        this.roomTypeRepository = roomTypeRepository;
        this.roomRepository = roomRepository;
        this.invoiceRepository = invoiceRepository;
        this.invoiceItemRepository = invoiceItemRepository;
    }

    @Override
    @Transactional
    public BookingResponseDTO createBooking(BookingRequestDTO request, String userEmail) {
        // 1. Find the customer
        // Priority: use email from DTO (guest booking), fallback to authenticated user email
        String lookupEmail = (request.getEmail() != null && !request.getEmail().isBlank()) 
            ? request.getEmail() 
            : userEmail;
        
        // Try to find existing user by email
        User customer = userRepository.findByEmail(lookupEmail).orElse(null);
        
        // If not found, create a new guest user on-the-fly
        if (customer == null) {
            customer = new User();
            customer.setEmail(lookupEmail);
            customer.setFullName(request.getFullName() != null ? request.getFullName() : "Guest");
            customer.setPhone(request.getPhone() != null ? request.getPhone() : "");
            // Guest users created from public booking still need a non-null password_hash.
            // They cannot log in with this placeholder; registration/login can update it later.
            customer.setPasswordHash("GUEST_BOOKING_NO_PASSWORD");
            customer.setRole("GUEST");
            customer.setStatus("ACTIVE");
            customer = userRepository.save(customer);
        }

        // 2. Parse check-in and check-out dates
        LocalDateTime checkIn, checkOut;
        try {
            checkIn = LocalDate.parse(request.getCheckInDate()).atTime(14, 0);
        } catch (Exception e) {
            try {
                checkIn = LocalDateTime.parse(request.getCheckInDate());
            } catch (Exception ex) {
                throw new BusinessException("BK-400", HttpStatus.BAD_REQUEST, "Invalid check-in date format.");
            }
        }

        try {
            checkOut = LocalDate.parse(request.getCheckOutDate()).atTime(12, 0);
        } catch (Exception e) {
            try {
                checkOut = LocalDateTime.parse(request.getCheckOutDate());
            } catch (Exception ex) {
                throw new BusinessException("BK-400", HttpStatus.BAD_REQUEST, "Invalid check-out date format.");
            }
        }

        long nights = java.time.temporal.ChronoUnit.DAYS.between(checkIn.toLocalDate(), checkOut.toLocalDate());
        if (nights <= 0) {
            throw new BusinessException("BK-400", HttpStatus.BAD_REQUEST, "Check-out date must be after check-in date.");
        }

        // 3. Find room type
        RoomType roomType = roomTypeRepository.findById(request.getRoomTypeId())
                .orElseThrow(() -> new BusinessException("BK-404", HttpStatus.NOT_FOUND, "Room type not found with ID: " + request.getRoomTypeId()));

        // 4. Find package if specified
        RetreatPackage retreatPackage = null;
        if (request.getPackageId() != null) {
            retreatPackage = retreatPackageRepository.findById(request.getPackageId())
                    .orElseThrow(() -> new BusinessException("BK-404", HttpStatus.NOT_FOUND, "Retreat package not found with ID: " + request.getPackageId()));
        }

        // 5. Select first available room of this type
        Room assignedRoom = roomRepository.findAll().stream()
                .filter(r -> r.getRoomType().getRoomTypeId().equals(roomType.getRoomTypeId()) && "AVAILABLE".equalsIgnoreCase(r.getStatus()))
                .findFirst()
                .orElseGet(() -> {
                    // Fallback to any room of this type if none is marked AVAILABLE
                    return roomRepository.findAll().stream()
                            .filter(r -> r.getRoomType().getRoomTypeId().equals(roomType.getRoomTypeId()))
                            .findFirst()
                            .orElseThrow(() -> new BusinessException("BK-404", HttpStatus.NOT_FOUND, "No rooms found for room type: " + roomType.getTypeName()));
                });

        // 6. Create booking
        Booking booking = new Booking();
        booking.setUser(customer);
        booking.setRetreatPackage(retreatPackage);
        booking.setCheckInDate(checkIn);
        booking.setCheckOutDate(checkOut);
        booking.setStatus("PENDING");

        // 7. Add booking detail for room assignment (saves via cascade)
        RoomBookingDetail detail = new RoomBookingDetail();
        detail.setBooking(booking);
        detail.setRoom(assignedRoom);
        detail.setPriceAtBooking(roomType.getBasePricePerNight() != null ? roomType.getBasePricePerNight() : BigDecimal.ZERO);
        booking.setDetails(List.of(detail));

        booking = bookingRepository.save(booking);

        // 8. Create Invoice/Folio linked to booking
        Invoice invoice = new Invoice();
        invoice.setBooking(booking);
        invoice.setStatus("OPEN");
        invoice.setDepositStatus("UNPAID");

        BigDecimal roomTotal;
        String roomDesc;
        int qty;
        BigDecimal unitPrice;

        if (retreatPackage != null) {
            roomTotal = retreatPackage.getPrice();
            roomDesc = retreatPackage.getName() + " Package Booking";
            qty = 1;
            unitPrice = retreatPackage.getPrice();
        } else {
            BigDecimal pricePerNight = roomType.getBasePricePerNight() != null ? roomType.getBasePricePerNight() : BigDecimal.ZERO;
            roomTotal = pricePerNight.multiply(BigDecimal.valueOf(nights));
            roomDesc = roomType.getTypeName() + " Room Booking (" + nights + " nights)";
            qty = (int) nights;
            unitPrice = pricePerNight;
        }

        BigDecimal vatAmount = roomTotal.multiply(new BigDecimal("0.10")).setScale(2, java.math.RoundingMode.HALF_UP);
        BigDecimal grandTotal = roomTotal.add(vatAmount);

        invoice.setTotalAmount(grandTotal);
        invoice.setPaidAmount(BigDecimal.ZERO);
        invoice.setRemainingAmount(grandTotal);

        invoice = invoiceRepository.save(invoice);

        // 9. Create InvoiceItems
        List<InvoiceItem> items = new ArrayList<>();
        
        InvoiceItem roomItem = new InvoiceItem();
        roomItem.setInvoice(invoice);
        roomItem.setItemType("ROOM");
        roomItem.setDescription(roomDesc);
        roomItem.setQuantity(qty);
        roomItem.setUnitPrice(unitPrice);
        roomItem.setTotalPrice(roomTotal);
        items.add(roomItem);

        InvoiceItem vatItem = new InvoiceItem();
        vatItem.setInvoice(invoice);
        vatItem.setItemType("VAT");
        vatItem.setDescription("VAT 10%");
        vatItem.setQuantity(1);
        vatItem.setUnitPrice(vatAmount);
        vatItem.setTotalPrice(vatAmount);
        items.add(vatItem);

        invoiceItemRepository.saveAll(items);

        // 10. Update rooms status to OCCUPIED if booking is immediately check_in, but since it is PENDING booking, keep rooms AVAILABLE or mark them. In standard flow, booking is PENDING first.

        return new BookingResponseDTO(booking.getBookingId(), invoice.getInvoiceId(), "Đặt phòng thành công. Đang chờ thanh toán đặt cọc.");
    }
}
