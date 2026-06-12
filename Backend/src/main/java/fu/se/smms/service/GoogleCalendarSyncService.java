package fu.se.smms.service;

import fu.se.smms.entity.SpaBooking;
import fu.se.smms.entity.WorkSchedule;
import fu.se.smms.repository.WorkScheduleRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.Map;

@Service
public class GoogleCalendarSyncService {

    @Value("${google.calendar.access-token}")
    private String accessToken;

    @Value("${google.calendar.calendar-id:primary}")
    private String calendarId;

    private final WorkScheduleRepository workScheduleRepository;
    private final RestTemplate restTemplate = new RestTemplate();

    public GoogleCalendarSyncService(WorkScheduleRepository workScheduleRepository) {
        this.workScheduleRepository = workScheduleRepository;
    }

    public String syncWorkSchedule(Long scheduleId) {
        WorkSchedule schedule = workScheduleRepository.findById(scheduleId)
                .orElseThrow(() -> new RuntimeException("WorkSchedule not found: " + scheduleId));

        if (schedule.getWorkDate() == null || schedule.getShiftStart() == null || schedule.getShiftEnd() == null) {
            throw new RuntimeException("Invalid work schedule data");
        }

        LocalDateTime startDateTime = LocalDateTime.of(schedule.getWorkDate(), schedule.getShiftStart());
        LocalDateTime endDateTime = LocalDateTime.of(schedule.getWorkDate(), schedule.getShiftEnd());

        String url = "https://www.googleapis.com/calendar/v3/calendars/" + calendarId + "/events";

        Map<String, Object> event = new HashMap<>();
        event.put("summary", "Work shift - " + schedule.getStaff().getFullName());
        event.put("description", "Status: " + schedule.getStatus());

        Map<String, String> start = new HashMap<>();
        start.put("dateTime", startDateTime.atZone(ZoneId.systemDefault()).toOffsetDateTime().toString());
        start.put("timeZone", ZoneId.systemDefault().getId());

        Map<String, String> end = new HashMap<>();
        end.put("dateTime", endDateTime.atZone(ZoneId.systemDefault()).toOffsetDateTime().toString());
        end.put("timeZone", ZoneId.systemDefault().getId());

        event.put("start", start);
        event.put("end", end);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(accessToken);

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(event, headers);

        ResponseEntity<String> response = restTemplate.exchange(
                url, HttpMethod.POST, request, String.class
        );

        return response.getBody();
    }

    public String syncSpaBooking(SpaBooking booking) {
        if (accessToken == null || accessToken.isBlank() || "your-access-token".equals(accessToken)) {
            throw new RuntimeException("Google Calendar access token is not configured");
        }

        String url = "https://www.googleapis.com/calendar/v3/calendars/" + calendarId + "/events";

        Map<String, Object> event = new HashMap<>();
        event.put("summary", booking.getSpaService().getServiceName() + " - Ngũ Sơn Spa");
        event.put("description", "Therapist: " + booking.getTherapist().getFullName()
                + " | Room: " + booking.getTreatmentRoom().getRoomName());

        Map<String, String> start = new HashMap<>();
        start.put("dateTime", booking.getStartDateTime().atZone(ZoneId.systemDefault()).toOffsetDateTime().toString());
        start.put("timeZone", ZoneId.systemDefault().getId());

        Map<String, String> end = new HashMap<>();
        end.put("dateTime", booking.getEndDateTime().atZone(ZoneId.systemDefault()).toOffsetDateTime().toString());
        end.put("timeZone", ZoneId.systemDefault().getId());

        event.put("start", start);
        event.put("end", end);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(accessToken);

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(event, headers);
        ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.POST, request, String.class);
        return response.getBody();
    }
}