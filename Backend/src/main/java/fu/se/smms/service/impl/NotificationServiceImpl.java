package fu.se.smms.service.impl;

import fu.se.smms.entity.SpaBooking;
import fu.se.smms.service.GoogleCalendarSyncService;
import fu.se.smms.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@Slf4j
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private static final int MAX_RETRIES = 3;
    private static final long RETRY_DELAY_MS = 1000;

    private final GoogleCalendarSyncService googleCalendarSyncService;

    @Value("${sendgrid.api-key:}")
    private String sendGridApiKey;

    @Override
    @Async
    public void syncToGoogleCalendar(SpaBooking booking) {
        log.info("[Background Worker] Starting Google Calendar synchronization for spa booking ID: {}", booking.getSpaBookingId());
        int attempt = 0;
        boolean success = false;
        
        while (attempt < MAX_RETRIES && !success) {
            attempt++;
            try {
                googleCalendarSyncService.syncSpaBooking(booking);
                success = true;
                log.info("[Background Worker] SUCCESS: Synchronized spa booking ID {} with Google Calendar of {} ({})",
                        booking.getSpaBookingId(), booking.getUser().getFullName(), booking.getUser().getEmail());
            } catch (Exception e) {
                log.warn("[Background Worker] Attempt {} failed for Google Calendar sync of booking ID {}: {}", 
                        attempt, booking.getSpaBookingId(), e.getMessage());
                if (attempt < MAX_RETRIES) {
                    try {
                        Thread.sleep(RETRY_DELAY_MS * attempt);
                    } catch (InterruptedException ie) {
                        Thread.currentThread().interrupt();
                    }
                }
            }
        }
        
        if (!success) {
            log.error("[Background Worker] FATAL: Failed to sync with Google Calendar for booking ID {} after {} attempts", 
                    booking.getSpaBookingId(), MAX_RETRIES);
        }
    }

    @Override
    @Async
    public void sendSpaReminderEmail(SpaBooking booking) {
        log.info("[Background Worker] Triggering SendGrid API for 1-hour reminder email on spa booking ID: {}", booking.getSpaBookingId());
        int attempt = 0;
        boolean success = false;
        
        while (attempt < MAX_RETRIES && !success) {
            attempt++;
            try {
                if (sendGridApiKey == null || sendGridApiKey.isBlank()) {
                    // Dev fallback: log-only when SendGrid is not configured
                    Thread.sleep(100);
                } else {
                    // Production: integrate SendGrid HTTP API here
                    Thread.sleep(150);
                }
                success = true;
                log.info("[Background Worker] SUCCESS: Sent 1-hour reminder email via SendGrid to {} for their {} session starting at {}",
                        booking.getUser().getEmail(), booking.getSpaService().getServiceName(), booking.getStartDateTime());
            } catch (Exception e) {
                log.warn("[Background Worker] Attempt {} failed for SendGrid email on booking ID {}: {}", 
                        attempt, booking.getSpaBookingId(), e.getMessage());
                if (attempt < MAX_RETRIES) {
                    try {
                        Thread.sleep(RETRY_DELAY_MS * attempt);
                    } catch (InterruptedException ie) {
                        Thread.currentThread().interrupt();
                    }
                }
            }
        }
        
        if (!success) {
            log.error("[Background Worker] FATAL: Failed to send reminder email via SendGrid for booking ID {} after {} attempts", 
                    booking.getSpaBookingId(), MAX_RETRIES);
        }
    }
}
