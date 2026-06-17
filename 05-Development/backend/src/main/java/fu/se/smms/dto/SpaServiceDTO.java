package fu.se.smms.dto;

import lombok.*;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SpaServiceDTO {
    private Integer serviceId;
    private String name;
    private String description;
    private String category;
    private Integer durationMinutes;
    private BigDecimal price;
    private String status;
    private String imageUrl;
    private String benefits;
}
