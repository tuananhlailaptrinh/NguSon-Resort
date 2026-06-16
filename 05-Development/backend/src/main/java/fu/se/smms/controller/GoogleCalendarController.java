package fu.se.smms.controller;

import fu.se.smms.service.GoogleCalendarSyncService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/scheduling")
public class GoogleCalendarController {

    private final GoogleCalendarSyncService googleCalendarSyncService;

    public GoogleCalendarController(GoogleCalendarSyncService googleCalendarSyncService) {
        this.googleCalendarSyncService = googleCalendarSyncService;
    }

    @PostMapping("/sync-calendar/{scheduleId}")
    public ResponseEntity<String> syncCalendar(@PathVariable Integer scheduleId) {
        return ResponseEntity.ok(googleCalendarSyncService.syncWorkSchedule(scheduleId));
    }
}
