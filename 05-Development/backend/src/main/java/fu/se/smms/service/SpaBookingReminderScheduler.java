package fu.se.smms.service;

import fu.se.smms.entity.SpaBooking;
import fu.se.smms.repository.SpaBookingRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Component
@RequiredArgsConstructor
@Slf4j
public class SpaBookingReminderScheduler {

    private final SpaBookingRepository spaBookingRepository;
    private final NotificationService notificationService;
    
    // In-memory set to prevent duplicate emails if a booking falls in overlapping scan bounds
    private final Set<Integer> notifiedBookingIds = ConcurrentHashMap.newKeySet();

    /**
     * Runs every 5 minutes to check for bookings starting in ~1 hour (55 to 65 minutes).
     */
    @Scheduled(cron = "0 */5 * * * *")
    public void scanAndSendReminders() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime scanStart = now.plusMinutes(55);
        LocalDateTime scanEnd = now.plusMinutes(65);
        
        log.info("[Scheduler] Scanning database for confirmed spa bookings starting between {} and {}", scanStart, scanEnd);
        
        List<SpaBooking> upcomingBookings = spaBookingRepository.findConfirmedBookingsStartingBetween(scanStart, scanEnd);
        
        if (upcomingBookings.isEmpty()) {
            log.info("[Scheduler] No upcoming confirmed spa bookings found in this window.");
            return;
        }
        
        for (SpaBooking booking : upcomingBookings) {
            if (!notifiedBookingIds.contains(booking.getSpaBookingId())) {
                log.info("[Scheduler] Found upcoming spa session ID {} for guest {} starting at {}", 
                        booking.getSpaBookingId(), booking.getUser().getFullName(), booking.getStartDatetime());
                
                // Dispatch notification in background thread
                notificationService.sendSpaReminderEmail(booking);
                
                // Add to notified cache
                notifiedBookingIds.add(booking.getSpaBookingId());
            }
        }
    }
}
