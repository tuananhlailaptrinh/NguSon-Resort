package fu.se.smms.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "spa_booking")
@Data
@AllArgsConstructor
@Builder
public class SpaBooking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "spa_booking_id")
    private Integer spaBookingId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", referencedColumnName = "id")
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", referencedColumnName = "id")
    private Booking booking;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "spa_id", referencedColumnName = "service_id")
    private SpaService spaService;

    @ManyToOne
    @JoinColumn(name = "therapist_id")
    private User therapist;

    @ManyToOne
    @JoinColumn(name = "treatment_room_id")
    private TreatmentRoom treatmentRoom;

    @Column(name = "start_datetime", nullable = false)
    private LocalDateTime startDatetime;

    @Column(name = "end_datetime", nullable = false)
    private LocalDateTime endDatetime;

    @Enumerated(EnumType.STRING)
    private SpaBookingStatus status;

    @Column(name = "price_at_booking", precision = 15, scale = 2, nullable = false)
    private BigDecimal priceAtBooking;

    @Column(name = "is_package_included", nullable = false)
    private Boolean isPackageIncluded = false;

    @PrePersist
    protected void onCreate() {
        if (status == null) status = SpaBookingStatus.PENDING;
        if (isPackageIncluded == null) isPackageIncluded = false;
    }

    public SpaBooking() {}

    // Getters and Setters
    public Integer getSpaBookingId() { return spaBookingId; }
    public void setSpaBookingId(Integer spaBookingId) { this.spaBookingId = spaBookingId; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public Booking getBooking() { return booking; }
    public void setBooking(Booking booking) { this.booking = booking; }

    public SpaService getSpaService() { return spaService; }
    public void setSpaService(SpaService spaService) { this.spaService = spaService; }

    public LocalDateTime getStartDatetime() { return startDatetime; }
    public void setStartDatetime(LocalDateTime startDatetime) { this.startDatetime = startDatetime; }

    public LocalDateTime getEndDatetime() { return endDatetime; }
    public void setEndDatetime(LocalDateTime endDatetime) { this.endDatetime = endDatetime; }


    public BigDecimal getPriceAtBooking() { return priceAtBooking; }
    public void setPriceAtBooking(BigDecimal priceAtBooking) { this.priceAtBooking = priceAtBooking; }

    public Boolean getIsPackageIncluded() { return isPackageIncluded; }
    public void setIsPackageIncluded(Boolean isPackageIncluded) { this.isPackageIncluded = isPackageIncluded; }
}
