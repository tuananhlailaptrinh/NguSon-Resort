package fu.se.smms.dto;

import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class SpaBookingResponseDTO {
    private Long bookingId;
    private Long guestId;
    private String guestName;

    private Long serviceId;
    private String serviceName;

    private Long therapistId;
    private String therapistName;

    private Long roomId;
    private String roomName;

    private LocalDate bookingDate;
    private LocalTime startTime;
    private LocalTime endTime;

    private String status;
}