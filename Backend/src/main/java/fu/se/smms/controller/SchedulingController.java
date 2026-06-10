package fu.se.smms.controller;

import fu.se.smms.dto.AvailableSlotDTO;
import fu.se.smms.dto.WorkScheduleDTO;
import fu.se.smms.service.SchedulingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/scheduling")
@CrossOrigin(origins = "http://localhost:5173")
public class SchedulingController {

    @Autowired
    private SchedulingService schedulingService;

    @GetMapping("/available")
    public List<AvailableSlotDTO> getAvailableSlots(
            @RequestParam String date,
            @RequestParam Long serviceId
    ) {
        return schedulingService.findAvailableSlots(LocalDate.parse(date), serviceId);
    }

    @GetMapping("/work-me")
    public List<WorkScheduleDTO> getMyWorkSchedules(
            @RequestParam String date,
            Authentication authentication
    ) {
        return schedulingService.getMyWorkSchedules(date, authentication);
    }
    @GetMapping("/test")
    public String test() {
        return "ok";
    }
}
