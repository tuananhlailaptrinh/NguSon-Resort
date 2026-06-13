package fu.se.smms.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "room_guest_declaration")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoomGuestDeclaration {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "declaration_id")
    private Integer declarationId;

    @ManyToOne
    @JoinColumn(name = "booking_detail_id", nullable = false)
    private RoomBookingDetail roomBookingDetail;

    @Column(name = "guest_full_name", nullable = false)
    private String guestFullName;

    @Column(name = "guest_id_passport_encrypted", nullable = false, columnDefinition = "VARCHAR(MAX)")
    private String guestIdPassportEncrypted;

    @Builder.Default
    @Column(name = "declared_at", nullable = false)
    private LocalDateTime declaredAt = LocalDateTime.now();
}
