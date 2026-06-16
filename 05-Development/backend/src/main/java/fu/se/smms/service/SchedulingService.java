package fu.se.smms.service;

import fu.se.smms.dto.AvailableSlotDTO;
import fu.se.smms.dto.WorkScheduleDTO;
import org.springframework.security.core.Authentication;

import java.time.LocalDate;
import java.util.List;

public interface SchedulingService {
    List<AvailableSlotDTO> findAvailableSlots(LocalDate date, Integer serviceId);
    List<WorkScheduleDTO> getMyWorkSchedules(String date, Authentication authentication);
}