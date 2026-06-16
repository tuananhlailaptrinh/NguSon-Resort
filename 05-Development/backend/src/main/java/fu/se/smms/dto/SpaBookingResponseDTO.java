package fu.se.smms.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SpaBookingResponseDTO {
    private Long spaBookingId;
    private Long userId;
    private String guestName;
    private Long spaId;
    private String serviceName;
    private Long therapistId;
    private String therapistName;
    private Long treatmentRoomId;
    private String roomName;
    private LocalDateTime startDateTime;
    private LocalDateTime endDateTime;
    private String status;
    private BigDecimal priceAtBooking;
    private Boolean isPackageIncluded;
}