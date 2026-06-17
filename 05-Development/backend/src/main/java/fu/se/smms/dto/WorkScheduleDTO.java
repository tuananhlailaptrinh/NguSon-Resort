package fu.se.smms.dto;

import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class WorkScheduleDTO {
    private Integer scheduleId;
    private Integer staffId;
    private String staffName;
    private LocalDate workDate;
    private LocalTime shiftStart;
    private LocalTime shiftEnd;
    private String status;
}