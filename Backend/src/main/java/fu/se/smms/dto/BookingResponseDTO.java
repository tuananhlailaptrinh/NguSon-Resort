package fu.se.smms.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookingResponseDTO {
    private Integer bookingId;
    private String status;
    private List<RoomDTO> assignedRooms;
    private LocalDateTime checkInDate;
    private LocalDateTime checkOutDate;
    private Boolean paymentRequired;
    private BigDecimal totalDeposit;
}
