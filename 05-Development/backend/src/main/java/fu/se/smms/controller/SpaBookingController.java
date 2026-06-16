package fu.se.smms.controller;

import fu.se.smms.dto.AutoMatchResponseDTO;
import fu.se.smms.dto.SpaBookingRequestDTO;
import fu.se.smms.dto.SpaBookingResponseDTO;
import fu.se.smms.dto.TherapistScheduleResponseDTO;
import fu.se.smms.service.SpaBookingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/spa-bookings")
@RequiredArgsConstructor
@Slf4j
public class SpaBookingController {

    private final SpaBookingService spaBookingService;

    @PostMapping("/book")
    public ResponseEntity<SpaBookingResponseDTO> bookSpaSession(
            @RequestBody SpaBookingRequestDTO request,
            @AuthenticationPrincipal String email) {
        log.info("REST: Request to book spa session for guest from principal: {}", email);
        if (email == null || "anonymousUser".equals(email)) {
            // Default to customer1 for local testing if security context is empty
            email = "guest1@gmail.com";
        }
        SpaBookingResponseDTO response = spaBookingService.bookSpaSession(request, email);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/book/extra")
    public ResponseEntity<SpaBookingResponseDTO> bookExtraSpaService(
            @RequestBody SpaBookingRequestDTO request,
            @AuthenticationPrincipal String email) {
        log.info("REST: Receptionist/extra spa booking request from principal: {}", email);
        if (email == null || "anonymousUser".equals(email)) {
            email = "reception@nguson.vn";
        }
        SpaBookingResponseDTO response = spaBookingService.bookExtraSpaService(request, email);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/auto-match")
    public ResponseEntity<AutoMatchResponseDTO> getAutoMatch(
            @RequestParam("spaId") Integer spaId,
            @RequestParam("startDateTime") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDateTime) {
        log.info("REST: Request to auto-match therapist and room for spa ID {} at {}", spaId, startDateTime);
        AutoMatchResponseDTO response = spaBookingService.getAutoMatchRecommendation(spaId, startDateTime);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/therapist/schedule")
    public ResponseEntity<List<TherapistScheduleResponseDTO>> getTherapistSchedule(
            @AuthenticationPrincipal String email) {
        log.info("REST: Request to query schedule for therapist principal: {}", email);
        if (email == null || "anonymousUser".equals(email)) {
            // Default to therapist1 for testing
            email = "therapist1@nguson.vn";
        }
        List<TherapistScheduleResponseDTO> schedule = spaBookingService.getTherapistSchedule(email);
        return ResponseEntity.ok(schedule);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<SpaBookingResponseDTO> updateStatus(
            @PathVariable("id") Integer id,
            @RequestParam("status") String status,
            @AuthenticationPrincipal String email) {
        log.info("REST: Request to update booking status ID {} to {} by principal: {}", id, status, email);
        if (email == null || "anonymousUser".equals(email)) {
            email = "therapist1@nguson.vn";
        }
        SpaBookingResponseDTO response = spaBookingService.updateBookingStatus(id, status, email);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/my-bookings")
    public ResponseEntity<List<SpaBookingResponseDTO>> getMyBookings(
            @AuthenticationPrincipal String email) {
        log.info("REST: Request for customer bookings list: {}", email);
        if (email == null || "anonymousUser".equals(email)) {
            email = "guest1@gmail.com";
        }
        List<SpaBookingResponseDTO> bookings = spaBookingService.getCustomerBookings(email);
        return ResponseEntity.ok(bookings);
    }

    @GetMapping
    public ResponseEntity<List<SpaBookingResponseDTO>> getAllBookings() {
        log.info("REST: Request to list all system spa bookings");
        List<SpaBookingResponseDTO> list = spaBookingService.getAllBookings();
        return ResponseEntity.ok(list);
    }
}
