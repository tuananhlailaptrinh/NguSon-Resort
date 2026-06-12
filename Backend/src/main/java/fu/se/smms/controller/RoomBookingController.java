package fu.se.smms.controller;

import fu.se.smms.dto.BookingRequestDTO;
import fu.se.smms.dto.BookingResponseDTO;
import fu.se.smms.dto.GuestDeclarationDTO;
import fu.se.smms.dto.ItineraryDTO;
import fu.se.smms.service.RoomBookingService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/bookings")
public class RoomBookingController {

    private final RoomBookingService roomBookingService;

    public RoomBookingController(RoomBookingService roomBookingService) {
        this.roomBookingService = roomBookingService;
    }

    @PostMapping
    public ResponseEntity<BookingResponseDTO> createBooking(@RequestBody BookingRequestDTO dto) {
        return ResponseEntity.ok(roomBookingService.createBooking(dto));
    }

    @GetMapping("/expected-arrivals")
    public ResponseEntity<List<BookingResponseDTO>> getExpectedArrivals(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        LocalDate searchDate = (date != null) ? date : LocalDate.now();
        return ResponseEntity.ok(roomBookingService.getExpectedArrivals(searchDate));
    }

    @PostMapping("/{id}/check-in")
    public ResponseEntity<BookingResponseDTO> performCheckIn(
            @PathVariable Integer id,
            @RequestBody CheckInRequest request) {
        BookingResponseDTO response = roomBookingService.performCheckIn(
                id,
                request.getRoomIds(),
                request.getDeclarations()
        );
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/itinerary")
    public ResponseEntity<ItineraryDTO> getItinerary(@PathVariable Integer id) {
        return ResponseEntity.ok(roomBookingService.getItineraryTimeline(id));
    }

    @GetMapping("/itinerary-by-phone")
    public ResponseEntity<ItineraryDTO> getItineraryByPhone(@RequestParam String phone) {
        return ResponseEntity.ok(roomBookingService.getItineraryTimelineByPhone(phone));
    }

    public static class CheckInRequest {
        private List<Integer> roomIds;
        private List<GuestDeclarationDTO> declarations;

        public List<Integer> getRoomIds() {
            return roomIds;
        }

        public void setRoomIds(List<Integer> roomIds) {
            this.roomIds = roomIds;
        }

        public List<GuestDeclarationDTO> getDeclarations() {
            return declarations;
        }

        public void setDeclarations(List<GuestDeclarationDTO> declarations) {
            this.declarations = declarations;
        }
    }
}
