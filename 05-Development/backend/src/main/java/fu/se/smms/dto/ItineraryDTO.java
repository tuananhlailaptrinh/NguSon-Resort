package fu.se.smms.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ItineraryDTO {
    private Integer bookingId;
    private List<ItineraryItem> timeline;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ItineraryItem {
        private LocalDateTime time;
        private String activityType; // "ROOM_CHECK_IN", "SPA", "DIETARY", "ROOM_CHECK_OUT"
        private String title;
        private String description;
    }
}
