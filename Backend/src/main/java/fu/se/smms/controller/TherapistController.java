package fu.se.smms.controller;

import fu.se.smms.dto.MedicalProfileDTO;
import fu.se.smms.dto.ScheduleDTO;
import fu.se.smms.service.TherapistService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/therapists")
@CrossOrigin(origins = "*")
public class TherapistController {

    @Autowired
    private TherapistService therapistService;

    @GetMapping("/{therapistId}/schedule")
    public List<ScheduleDTO> getDailySchedule(
            @PathVariable Long therapistId,
            @RequestParam LocalDate date) {
        return therapistService.getDailySchedule(therapistId, date);
    }

    @GetMapping("/guest/{guestId}/medical-profile")
    public MedicalProfileDTO getMedicalProfile(@PathVariable Long guestId) {
        return therapistService.getGuestMedicalProfile(guestId);
    }

    @PutMapping("/booking/{bookingId}/status")
    public void updateStatus(
            @PathVariable Long bookingId,
            @RequestParam String status) {
        therapistService.updateBookingStatus(bookingId, status);
    }
}