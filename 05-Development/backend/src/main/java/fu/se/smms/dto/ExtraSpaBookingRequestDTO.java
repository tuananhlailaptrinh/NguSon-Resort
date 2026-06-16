package fu.se.smms.dto;

import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class ExtraSpaBookingRequestDTO {
    private Long roomBookingId;
    private Long guestId;
    private Long serviceId;
    private LocalDate bookingDate;
    private LocalTime startTime;
}