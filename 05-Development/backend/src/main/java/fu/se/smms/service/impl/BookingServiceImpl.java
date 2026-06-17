package fu.se.smms.service.impl;

import fu.se.smms.dto.BookingRequestDTO;
import fu.se.smms.dto.BookingResponseDTO;
import fu.se.smms.entity.*;
import fu.se.smms.exception.BusinessException;
import fu.se.smms.repository.*;
import fu.se.smms.service.BookingService;
import fu.se.smms.service.InvoiceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class BookingServiceImpl implements BookingService {

    @Autowired
    private RoomBookingRepository roomBookingRepository;

    @Autowired
    private RoomBookingDetailRepository roomBookingDetailRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private RetreatPackageRepository retreatPackageRepository;

    @Autowired
    private SystemConfigurationRepository systemConfigurationRepository;

    @Autowired
    private InvoiceService invoiceService;

    @Autowired
    private RoomTypeRepository roomTypeRepository;

    @Autowired
    private InvoiceRepository invoiceRepository;

    @Autowired
    private InvoiceItemRepository invoiceItemRepository;

    /**
     * Legacy/Guest booking creation (Module 1/5 style)
     */
    @Override
    @Transactional
    public BookingResponseDTO createBooking(BookingRequestDTO request, String userEmail) {
        // 1. Find the customer
        String lookupEmail = (request.getEmail() != null && !request.getEmail().isBlank())
                ? request.getEmail()
                : userEmail;

        User customer = userRepository.findByEmail(lookupEmail).orElse(null);

        if (customer == null) {
            customer = new User();
            customer.setEmail(lookupEmail);
            customer.setFullName(request.getFullName() != null ? request.getFullName() : "Guest");
            customer.setPhone(request.getPhone() != null ? request.getPhone() : "");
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
                .orElseThrow(() -> new BusinessException("BK-404", HttpStatus.NOT_FOUND,
                        "Room type not found with ID: " + request.getRoomTypeId()));

        // 4. Find package if specified.
        RetreatPackage retreatPackage = null;
        if (request.getPackageId() != null) {
            retreatPackage = retreatPackageRepository.findById(request.getPackageId()).orElse(null);
        }

        // 5. Select first available room of this type
        Room assignedRoom = roomRepository.findAll().stream()
                .filter(r -> r.getRoomType().getRoomTypeId().equals(roomType.getRoomTypeId())
                        && "AVAILABLE".equalsIgnoreCase(r.getStatus()))
                .findFirst()
                .orElseGet(() -> {
                    return roomRepository.findAll().stream()
                            .filter(r -> r.getRoomType().getRoomTypeId().equals(roomType.getRoomTypeId()))
                            .findFirst()
                            .orElseThrow(() -> new BusinessException("BK-404", HttpStatus.NOT_FOUND,
                                    "No rooms found for room type: " + roomType.getTypeName()));
                });

        // BR-09: Check for overlapping bookings
        if (roomBookingRepository.countOverlappingBookings(assignedRoom.getRoomId(), checkIn, checkOut) > 0) {
            throw new BusinessException("BOOKING-003", HttpStatus.CONFLICT,
                    "Phòng/Villa này đã được đặt trong khoảng thời gian yêu cầu. Vui lòng chọn ngày khác.");
        }

        // 6. Create booking
        Booking booking = new Booking();
        booking.setUser(customer);
        booking.setRetreatPackage(retreatPackage);
        booking.setCheckInDate(checkIn);
        booking.setCheckOutDate(checkOut);
        booking.setStatus("PENDING");
        booking.setTotalDeposit(BigDecimal.ZERO);
        booking.setCreatedAt(LocalDateTime.now());

        // 7. Add booking detail for room assignment
        RoomBookingDetail detail = new RoomBookingDetail();
        detail.setBooking(booking);
        detail.setRoom(assignedRoom);
        detail.setPriceAtBooking(roomType.getBasePrice() != null ? roomType.getBasePrice() : BigDecimal.ZERO);
        booking.setDetails(List.of(detail));

        booking = roomBookingRepository.save(booking);

        // 8. Create Invoice (Using the integrated InvoiceService if possible, or manual)
        // For compatibility with HEAD, we keep manual invoice creation if InvoiceService.createInvoice is different
        // But let's try to use InvoiceService if it's available.
        try {
             invoiceService.createInvoice(booking.getBookingId());
        } catch (Exception e) {
            // Fallback to manual if InvoiceService fails (e.g. during migration)
            System.err.println("InvoiceService failed, falling back to manual invoice creation: " + e.getMessage());
            createManualInvoice(booking, retreatPackage, roomType, nights);
        }

        return new BookingResponseDTO(booking.getBookingId(), null, // invoiceId will be fetched by frontend if needed
                "Đặt phòng thành công. Đang chờ thanh toán đặt cọc.");
    }

    private void createManualInvoice(Booking booking, RetreatPackage retreatPackage, RoomType roomType, long nights) {
        Invoice invoice = new Invoice();
        invoice.setBooking(booking);
        invoice.setStatus("OPEN");
        invoice.setDepositStatus("UNPAID");

        BigDecimal roomTotal;
        String roomDesc;
        int qty;
        BigDecimal unitPrice;

        if (retreatPackage != null) {
            roomTotal = retreatPackage.getBasePrice();
            roomDesc = retreatPackage.getPackageName() + " Package Booking";
            qty = 1;
            unitPrice = retreatPackage.getBasePrice();
        } else {
            BigDecimal pricePerNight = roomType.getBasePrice() != null ? roomType.getBasePrice() : BigDecimal.ZERO;
            roomTotal = pricePerNight.multiply(BigDecimal.valueOf(nights));
            roomDesc = roomType.getTypeName() + " Room Booking (" + nights + " nights)";
            qty = (int) nights;
            unitPrice = pricePerNight;
        }

        BigDecimal vatAmount = roomTotal.multiply(new BigDecimal("0.10")).setScale(2, RoundingMode.HALF_UP);
        BigDecimal grandTotal = roomTotal.add(vatAmount);

        invoice.setTotalAmount(grandTotal);
        invoice.setPaidAmount(BigDecimal.ZERO);
        invoice.setRemainingAmount(grandTotal);

        invoice = invoiceRepository.save(invoice);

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
    }

    /**
     * Module 2 version of createBooking (Authenticated users)
     */
    @Override
    @Transactional
    public Booking createBooking(Integer userId, Integer packageId, Integer roomId,
                                     LocalDateTime checkIn, LocalDateTime checkOut) {
        // Validate dates
        if (checkOut.isBefore(checkIn) || checkOut.isEqual(checkIn)) {
            throw new BusinessException("BOOKING-001", HttpStatus.BAD_REQUEST, "Ngày nhận phòng phải trước ngày trả phòng.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException("BOOKING-001", HttpStatus.NOT_FOUND, "Không tìm thấy người dùng với ID: " + userId));

        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new BusinessException("BOOKING-001", HttpStatus.NOT_FOUND, "Không tìm thấy phòng với ID: " + roomId));

        RetreatPackage retreatPackage = null;
        if (packageId != null) {
            retreatPackage = retreatPackageRepository.findById(packageId)
                    .orElseThrow(() -> new BusinessException("BOOKING-001", HttpStatus.NOT_FOUND, "Không tìm thấy gói trị liệu với ID: " + packageId));

            if (!"ACTIVE".equals(retreatPackage.getStatus())) {
                throw new BusinessException("BOOKING-001", HttpStatus.BAD_REQUEST, "Gói trị liệu này hiện không hoạt động.");
            }
        }

        // BR-09: Check for overlapping bookings
        if (roomBookingRepository.countOverlappingBookings(roomId, checkIn, checkOut) > 0) {
            throw new BusinessException("BOOKING-003", HttpStatus.CONFLICT, "Phòng/Villa này đã được đặt trong khoảng thời gian yêu cầu. Vui lòng chọn ngày khác.");
        }

        // Create Booking
        Booking booking = new Booking();
        booking.setUser(user);
        booking.setRetreatPackage(retreatPackage);
        booking.setCheckInDate(checkIn);
        booking.setCheckOutDate(checkOut);
        booking.setStatus("PENDING_DEPOSIT");
        booking.setTotalDeposit(BigDecimal.ZERO);
        booking.setCreatedAt(LocalDateTime.now());

        Booking savedBooking = roomBookingRepository.save(booking);

        // Create RoomBookingDetail
        RoomBookingDetail detail = new RoomBookingDetail();
        detail.setBooking(savedBooking);
        detail.setRoom(room);

        BigDecimal priceAtBooking = BigDecimal.ZERO;
        if (room.getRoomType() != null && room.getRoomType().getBasePrice() != null) {
            priceAtBooking = room.getRoomType().getBasePrice();
        }
        detail.setPriceAtBooking(priceAtBooking);

        roomBookingDetailRepository.save(detail);

        // Initialize consolidated invoice via InvoiceService
        invoiceService.createInvoice(savedBooking.getBookingId());

        return savedBooking;
    }

    @Override
    @Transactional
    public boolean confirmPayment(Integer bookingId, BigDecimal depositPaid, BigDecimal totalAmount) {
        Booking booking = roomBookingRepository.findById(bookingId)
                .orElseThrow(() -> new BusinessException("BOOKING-001", HttpStatus.NOT_FOUND, "Không tìm thấy đặt phòng với ID: " + bookingId));

        String configVal = systemConfigurationRepository.findByConfigKey("deposit_ratio")
                .map(SystemConfiguration::getConfigValue)
                .orElse("0.30");
        BigDecimal depositRatio = new BigDecimal(configVal);

        BigDecimal minimumDeposit = totalAmount.multiply(depositRatio).setScale(0, RoundingMode.CEILING);

        if (depositPaid.compareTo(minimumDeposit) < 0) {
            throw new BusinessException("BOOKING-002", HttpStatus.BAD_REQUEST,
                    String.format("Số tiền đặt cọc (%.0f VND) thấp hơn mức tối thiểu %.0f%% (%.0f VND).",
                            depositPaid, depositRatio.multiply(new BigDecimal("100")), minimumDeposit));
        }

        booking.setStatus("CONFIRMED");
        booking.setTotalDeposit(depositPaid);
        roomBookingRepository.save(booking);
        return true;
    }
}
