package fu.se.smms.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class TherapistAppointmentDTO {
    private Long bookingId;
    private Long userId;
    private String guestName;
    private Long spaServiceId;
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

    public TherapistAppointmentDTO(Long bookingId, Long userId, String guestName,
                                   Long spaServiceId, String serviceName,
                                   Long therapistId, String therapistName,
                                   Long treatmentRoomId, String roomName,
                                   LocalDateTime startDateTime, LocalDateTime endDateTime,
                                   String status, BigDecimal priceAtBooking,
                                   Boolean isPackageIncluded) {
        this.bookingId = bookingId;
        this.userId = userId;
        this.guestName = guestName;
        this.spaServiceId = spaServiceId;
        this.serviceName = serviceName;
        this.therapistId = therapistId;
        this.therapistName = therapistName;
        this.treatmentRoomId = treatmentRoomId;
        this.roomName = roomName;
        this.startDateTime = startDateTime;
        this.endDateTime = endDateTime;
        this.status = status;
        this.priceAtBooking = priceAtBooking;
        this.isPackageIncluded = isPackageIncluded;
    }

    public Long getBookingId() { return bookingId; }
    public Long getUserId() { return userId; }
    public String getGuestName() { return guestName; }
    public Long getSpaServiceId() { return spaServiceId; }
    public String getServiceName() { return serviceName; }
    public Long getTherapistId() { return therapistId; }
    public String getTherapistName() { return therapistName; }
    public Long getTreatmentRoomId() { return treatmentRoomId; }
    public String getRoomName() { return roomName; }
    public LocalDateTime getStartDateTime() { return startDateTime; }
    public LocalDateTime getEndDateTime() { return endDateTime; }
    public String getStatus() { return status; }
    public BigDecimal getPriceAtBooking() { return priceAtBooking; }
    public Boolean getIsPackageIncluded() { return isPackageIncluded; }
}