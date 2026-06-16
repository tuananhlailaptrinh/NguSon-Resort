package fu.se.smms.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "spa_booking")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SpaBooking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "spa_booking_id")
    private Integer spaBookingId;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne
    @JoinColumn(name = "room_booking_id")
    private RoomBooking roomBooking;

    @ManyToOne
    @JoinColumn(name = "spa_id", referencedColumnName = "service_id", nullable = false)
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

    @Column(name = "price_at_booking", nullable = false)
    private BigDecimal priceAtBooking;

    @Column(name = "is_package_included")
    private Boolean isPackageIncluded;
}