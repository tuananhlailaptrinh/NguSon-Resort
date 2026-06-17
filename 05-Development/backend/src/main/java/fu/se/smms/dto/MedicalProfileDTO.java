package fu.se.smms.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MedicalProfileDTO {
    private Long profileId;
    private Integer userId;
    private String userFullName;
    private String physicalCondition;
    private String foodAllergies;
    private Boolean explicitConsentSigned;
    private LocalDateTime updatedAt;
}