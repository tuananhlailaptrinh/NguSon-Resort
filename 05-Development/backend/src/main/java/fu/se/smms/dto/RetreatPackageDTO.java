package fu.se.smms.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RetreatPackageDTO {
    private Integer id;
    private String name;
    private String description;
    private BigDecimal basePrice;
    private String duration;
    private String goal;
    private String image;
    private List<String> highlights;
    private List<String> features;
}
