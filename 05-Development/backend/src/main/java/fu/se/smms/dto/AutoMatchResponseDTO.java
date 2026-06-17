package fu.se.smms.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AutoMatchResponseDTO {
    private Integer therapistId;
    private String therapistName;
    private Integer treatmentRoomId;
    private String roomName;
}
