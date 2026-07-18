package fu.se.smms.scheduler;

import fu.se.smms.entity.MedicalProfile;
import fu.se.smms.entity.RoomBooking;
import fu.se.smms.entity.User;
import fu.se.smms.repository.MedicalProfileRepository;
import fu.se.smms.repository.RoomBookingRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
public class HealthProfileCleanupScheduler {

    private static final Logger log = LoggerFactory.getLogger(HealthProfileCleanupScheduler.class);

    @Autowired
    private MedicalProfileRepository medicalProfileRepository;

    @Autowired
    private RoomBookingRepository roomBookingRepository;

    @jakarta.annotation.PostConstruct
    public void initCleanup() {
        System.out.println("[Scheduler] HealthProfileCleanupScheduler initialized. Running startup cleanup for sensitive health profiles...");
        cleanupHealthProfiles();
    }

    // Run every day at midnight (0 0 0 * * ?)
    @Scheduled(cron = "0 0 0 * * ?")
    @Transactional
    public void cleanupHealthProfiles() {
        try {
            List<MedicalProfile> profiles = medicalProfileRepository.findAll();
            int deletedCount = 0;
            for (MedicalProfile profile : profiles) {
                User user = profile.getUser();
                if (user != null) {
                    List<RoomBooking> bookings = roomBookingRepository.findAllByUserIdWithDetails(user.getUserId());
                    if (!bookings.isEmpty()) {
                        boolean allCompletedOrCancelled = bookings.stream()
                                .allMatch(b -> "CHECKED_OUT".equalsIgnoreCase(b.getStatus()) 
                                            || "CANCELLED".equalsIgnoreCase(b.getStatus()));
                        if (allCompletedOrCancelled) {
                            log.info("[Scheduler] Auto-deleting sensitive health profile for checked-out/cancelled user: {}", user.getEmail());
                            medicalProfileRepository.delete(profile);
                            deletedCount++;
                        }
                    }
                }
            }
            if (deletedCount > 0) {
                System.out.println("[Scheduler] Automatically cleaned up " + deletedCount + " checked-out guest health profiles.");
            }
        } catch (Exception e) {
            log.error("[Scheduler] Error cleaning up health profiles: {}", e.getMessage());
        }
    }
}
