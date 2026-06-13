package fu.se.smms.controller;

import fu.se.smms.dto.BookingRequestDTO;
import fu.se.smms.dto.BookingResponseDTO;
import fu.se.smms.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public ResponseEntity<BookingResponseDTO> createBooking(
            @Valid @RequestBody BookingRequestDTO request,
            Principal principal) {
        System.out.println("Create booking request: " + request);
        // Fallback to guest1@gmail.com for local/anonymous testing if Principal is null
        String email = (principal != null) ? principal.getName() : "guest1@gmail.com";
        BookingResponseDTO response = bookingService.createBooking(request, email);
        return ResponseEntity.ok(response);
    }
}
