package fu.se.smms.dto;

import lombok.Data;

@Data
public class MedicalProfileDTO {
    private Long userId;
    private String fullName;
    private String healthNote;
    private String foodAllergies;
    private Boolean explicitConsentSigned;
}