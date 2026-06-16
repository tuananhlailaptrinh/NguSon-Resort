package fu.se.smms.service;

import fu.se.smms.dto.MedicalProfileDTO;
import fu.se.smms.dto.ScheduleDTO;

import java.time.LocalDate;
import java.util.List;

public interface TherapistService {
    List<ScheduleDTO> getDailySchedule(Integer therapistId, LocalDate date);
    MedicalProfileDTO getGuestMedicalProfile(Integer guestId);
    void updateBookingStatus(Integer bookingId, String status);
}