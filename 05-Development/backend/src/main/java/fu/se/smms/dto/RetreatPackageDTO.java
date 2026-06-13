package fu.se.smms.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RetreatPackageDTO {
    private Integer packageId;
    private Integer id; // mapping for Module 2

    @NotBlank(message = "Package name is required")
    private String name;

    private String description;

    @NotNull(message = "Duration days is required")
    private Integer durationDays;
    
    private String duration; // mapping for Module 2

    @NotNull(message = "Price is required")
    private BigDecimal price;
    
    private BigDecimal basePrice; // mapping for Module 2

    private String includes;
    private String status;
    private String goal;
    private String image;
    private List<String> highlights;
    private List<String> features;
}
