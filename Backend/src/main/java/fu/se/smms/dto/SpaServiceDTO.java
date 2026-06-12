package fu.se.smms.dto;

import lombok.*;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SpaServiceDTO {
    private Long spaId;
    private String serviceName;
    private String description;
    private BigDecimal price;
    private Integer durationMinutes;
}
