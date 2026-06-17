package fu.se.smms.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "room_type")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoomType {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Integer roomTypeId;

    @Column(name = "type_name", nullable = false)
    private String typeName;

    @Column(name = "description")
    private String description;

    @Column(name = "base_price", nullable = false)
    private BigDecimal basePrice;

    @Column(name = "capacity")
    private Integer capacity;

    @Column(name = "area_sqm")
    private Integer areaSqm;

    // Helper methods for DTO mapping
    public BigDecimal getBasePricePerNight() { return basePrice; }
    public Integer getMaxOccupancy() { return capacity; }
}
