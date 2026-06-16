package fu.se.smms.dto;

import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class AvailableSlotDTO {
    private Long therapistId;
    private String therapistName;

    private Long roomId;
    private String roomName;

    private LocalDate bookingDate;
    private LocalTime startTime;
    private LocalTime endTime;
}