package fu.se.smms.controller;

import fu.se.smms.dto.MedicalProfileDTO;
import fu.se.smms.dto.TherapistAppointmentDTO;
import fu.se.smms.dto.UpdateSessionStatusRequest;
import fu.se.smms.entity.SpaBooking;
import fu.se.smms.service.SpaBookingService;
import fu.se.smms.service.TherapistService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("therapist")
@CrossOrigin(origins = "http://localhost:5173")
public class TherapistController {

    @Autowired
    private SpaBookingService spaBookingService;
    @Autowired
    private TherapistService therapistService;

    @GetMapping("/test")
    public String test() {
        return "OK";
    }

    @GetMapping("/{therapistId}/appointments")
    public List<TherapistAppointmentDTO> getTherapistAppointments(@PathVariable Long therapistId) {
        return spaBookingService.getTherapistAppointments(therapistId);
    }

    @PatchMapping("/booking/{bookingId}/status")
    public SpaBooking updateStatus(
            @PathVariable Long bookingId,
            @RequestBody UpdateSessionStatusRequest request
    ) {
        return spaBookingService.updateStatus(bookingId, request.getStatus());
    }

    @GetMapping("/medical-profile/{userId}")
    public MedicalProfileDTO getGuestMedicalProfile(@PathVariable Long userId) {
        return therapistService.getGuestMedicalProfile(userId);
    }

}