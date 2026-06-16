package fu.se.smms.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "room_guest_declaration")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class RoomGuestDeclaration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "declaration_id")
    private Long declarationId;

    @ManyToOne
    @JoinColumn(name = "booking_detail_id", nullable = false)
    private RoomBookingDetail bookingDetail;

    @Column(name = "guest_full_name", nullable = false)
    private String guestFullName;

    @Column(name = "guest_id_passport_encrypted")
    private String guestIdPassportEncrypted;

    @Column(name = "declared_at")
    private LocalDateTime declaredAt;
}