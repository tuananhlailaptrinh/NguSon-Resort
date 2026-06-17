package fu.se.smms.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TherapistScheduleResponseDTO {
    private Integer spaBookingId;
    private Integer guestId;
    private String guestName;
    private String guestPhone;
    private String serviceName;
    private LocalDateTime startDateTime;
    private LocalDateTime endDateTime;
    private String status;
    private String physicalCondition; // Decrypted physical health condition only (no food allergies, no finances)
}
