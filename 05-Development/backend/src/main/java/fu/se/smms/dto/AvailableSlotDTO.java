package fu.se.smms.dto;

import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class AvailableSlotDTO {
    private Integer therapistId;
    private String therapistName;

    private Integer roomId;
    private String roomName;

    private LocalDate bookingDate;
    private LocalTime startTime;
    private LocalTime endTime;
}