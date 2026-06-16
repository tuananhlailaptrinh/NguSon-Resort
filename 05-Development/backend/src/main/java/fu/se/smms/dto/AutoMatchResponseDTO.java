package fu.se.smms.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AutoMatchResponseDTO {
    private Long therapistId;
    private String therapistName;
    private Long treatmentRoomId;
    private String roomName;
}
