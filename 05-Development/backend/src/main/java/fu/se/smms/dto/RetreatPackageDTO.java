package fu.se.smms.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * DTO for RetreatPackage – used by UC6 (Search/Filter) and UC7 (Booking).
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RetreatPackageDTO {
    private Integer packageId;
    private Integer id; // mapping for compatibility

    @NotBlank(message = "Package name is required")
    private String name;

    private String description;

    @NotNull(message = "Duration days is required")
    private Integer durationDays;
    
    private String duration; // mapping for compatibility

    @NotNull(message = "Price is required")
    private BigDecimal price;
    
    private BigDecimal basePrice; // mapping for compatibility

    private String includes;
    private String status;
    private String goal;
    private String healthGoal;   // YOGA, WEIGHT_LOSS, STRESS_RELIEF, DETOX, GENERAL
    private String imageUrl;
    private String image; // mapping for compatibility
    private List<String> highlights;
    private List<String> features;
    private Integer maxGuests;
    private LocalDateTime createdAt;
}
