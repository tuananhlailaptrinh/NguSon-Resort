package fu.se.smms.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "package_spa_limit")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PackageSpaLimit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "package_spa_id")
    private Long packageSpaId;

    @ManyToOne
    @JoinColumn(name = "package_id", nullable = false)
    private RetreatPackage packageRef;

    @ManyToOne
    @JoinColumn(name = "spa_id", nullable = false)
    private SpaService spaService;

    @Column(name = "quantity_included", nullable = false)
    private Integer quantityIncluded;
}