package fu.se.smms.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.util.List;

@Entity
@Table(name = "retreat_packages")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RetreatPackage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "package_id")
    private Integer packageId;

    @Column(name = "package_name", nullable = false)
    private String packageName;

    @Column(name = "description")
    private String description;

    @Column(name = "base_price", nullable = false)
    private BigDecimal basePrice;

    @Column(name = "duration_days")
    private Integer durationDays;

    @Column(name = "duration_text")
    private String duration; // e.g. "5 days"

    @ElementCollection
    @CollectionTable(name = "package_highlights", joinColumns = @JoinColumn(name = "package_id"))
    @Column(name = "highlight")
    private List<String> highlights;

    @Column(name = "includes", columnDefinition = "NVARCHAR(MAX)")
    private String includes;

    @ElementCollection
    @CollectionTable(name = "package_features", joinColumns = @JoinColumn(name = "package_id"))
    @Column(name = "feature")
    private List<String> features;

    @Column(name = "goal")
    private String goal;

    @Column(name = "status")
    private String status;

    @Column(name = "image_url")
    private String imageUrl;

    @Column(name = "created_at")
    private java.time.LocalDateTime createdAt;

    // Helper methods for DTO mapping
    public String getName() { return packageName; }
    public BigDecimal getPrice() { return basePrice; }
}
