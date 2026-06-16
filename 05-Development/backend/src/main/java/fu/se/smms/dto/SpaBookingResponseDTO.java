package fu.se.smms.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SpaBookingResponseDTO {
    private Integer spaBookingId;
    private Integer userId;
    private String guestName;
    private Integer spaId;
    private String serviceName;
    private Integer therapistId;
    private String therapistName;
    private Integer treatmentRoomId;
    private String roomName;
    private LocalDateTime startDateTime;
    private LocalDateTime endDateTime;
    private String status;
    private BigDecimal priceAtBooking;
    private Boolean isPackageIncluded;
}