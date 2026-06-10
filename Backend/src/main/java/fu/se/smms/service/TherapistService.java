package fu.se.smms.service;

import fu.se.smms.dto.MedicalProfileDTO;
import fu.se.smms.dto.ScheduleDTO;

import java.time.LocalDate;
import java.util.List;

public interface TherapistService {
    List<ScheduleDTO> getDailySchedule(Long therapistId, LocalDate date);
    MedicalProfileDTO getGuestMedicalProfile(Long guestId);
    void updateBookingStatus(Long bookingId, String status);
}