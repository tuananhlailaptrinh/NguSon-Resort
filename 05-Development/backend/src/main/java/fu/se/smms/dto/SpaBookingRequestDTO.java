package fu.se.smms.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SpaBookingRequestDTO {
    private Integer userId; // The customer's user ID (optional, defaults to logged-in user if CUSTOMER)
    private Integer roomBookingId; // The related room booking (optional, required if isPackageIncluded=true)
    private Integer spaId; // The ID of the Spa service
    private Integer therapistId; // The ID of the requested therapist (optional, null for auto-match)
    private Integer treatmentRoomId; // The ID of the treatment room (optional, null for auto-match)
    private LocalDateTime startDateTime; // Format: yyyy-MM-dd'T'HH:mm:ss
    private Boolean isPackageIncluded; // true if session is deducted from package limits
}