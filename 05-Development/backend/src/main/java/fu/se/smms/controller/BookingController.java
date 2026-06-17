package fu.se.smms.controller;

import fu.se.smms.dto.BookingRequestDTO;
import fu.se.smms.dto.BookingResponseDTO;
import fu.se.smms.dto.InvoiceDTO;
import fu.se.smms.entity.Booking;
import fu.se.smms.entity.SystemConfiguration;
import fu.se.smms.entity.User;
import fu.se.smms.exception.BusinessException;
import fu.se.smms.repository.SystemConfigurationRepository;
import fu.se.smms.repository.UserRepository;
import fu.se.smms.service.BookingService;
import fu.se.smms.service.InvoiceService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.security.Principal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@RestController
@RequestMapping
public class BookingController {

    @Autowired
    private BookingService bookingService;

    @Autowired
    private InvoiceService invoiceService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SystemConfigurationRepository systemConfigurationRepository;

    /**
     * Legacy/Guest booking creation (Module 1/5 style)
     */
    @PostMapping("/bookings")
    public ResponseEntity<BookingResponseDTO> createBookingLegacy(
            @Valid @RequestBody BookingRequestDTO request,
            Principal principal) {
        String email = (principal != null) ? principal.getName() : "guest1@gmail.com";
        BookingResponseDTO response = bookingService.createBooking(request, email);
        return ResponseEntity.ok(response);
    }

    /**
     * UC07/UC-13: Create a new retreat package booking with deposit payment (Authenticated).
     */
    @PostMapping("/v1/bookings")
    public ResponseEntity<BookingResponseDTO> createBookingV1(
            Principal principal,
            @Valid @RequestBody BookingRequestDTO request) {
        
        if (principal == null) {
            throw new BusinessException("AUTH-401", HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập để thực hiện đặt phòng.");
        }

        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new BusinessException(
                        "BOOKING-001", HttpStatus.NOT_FOUND,
                        "Không tìm thấy người dùng đang đăng nhập."));

        // Robust date parsing
        LocalDateTime checkIn = request.getCheckInDateTime();
        LocalDateTime checkOut = request.getCheckOutDateTime();

        if (checkIn == null && request.getCheckInDate() != null) {
            try {
                checkIn = LocalDate.parse(request.getCheckInDate()).atTime(14, 0);
            } catch (Exception e) {
                checkIn = LocalDateTime.parse(request.getCheckInDate());
            }
        }
        if (checkOut == null && request.getCheckOutDate() != null) {
            try {
                checkOut = LocalDate.parse(request.getCheckOutDate()).atTime(12, 0);
            } catch (Exception e) {
                checkOut = LocalDateTime.parse(request.getCheckOutDate());
            }
        }

        Booking booking = bookingService.createBooking(
                user.getUserId(),
                request.getPackageId(),
                request.getRoomId(),
                checkIn,
                checkOut);

        InvoiceDTO invoice = invoiceService.createInvoice(booking.getBookingId());

        BigDecimal depositRatio = systemConfigurationRepository.findByConfigKey("deposit_ratio")
                .map(SystemConfiguration::getConfigValue)
                .map(BigDecimal::new)
                .orElse(new BigDecimal("0.30"));

        BigDecimal requiredDeposit = invoice.getFinalAmount()
                .multiply(depositRatio)
                .setScale(0, RoundingMode.CEILING);

        BookingResponseDTO response = new BookingResponseDTO();
        response.setBookingId(booking.getBookingId());
        response.setInvoiceId(invoice.getInvoiceId());
        response.setTotalPrice(invoice.getFinalAmount());
        response.setRequiredDeposit(requiredDeposit);
        response.setStatus(booking.getStatus());

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
