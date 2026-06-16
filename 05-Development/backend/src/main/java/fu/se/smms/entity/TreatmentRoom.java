package fu.se.smms.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "treatment_room")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TreatmentRoom {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "treatment_room_id")
    private Long treatmentRoomId;

    @Column(name = "room_name", nullable = false)
    private String roomName;

    @Column(name = "status")
    private String status;
}