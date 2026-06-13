package fu.se.smms.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.util.List;

@Entity
@Table(name = "retreat_packages")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RetreatPackage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "package_id")
    private Integer packageId;

    @Column(name = "package_name", nullable = false)
    private String packageName;

    @Column(name = "description", length = 1000)
    private String description;

    @Column(name = "base_price", precision = 15, scale = 2)
    private BigDecimal basePrice;

    @Column(name = "duration_days")
    private Integer durationDays;

    public String getDuration() {
        return durationDays != null ? durationDays + " days" : null;
    }

    public void setDuration(String duration) {
        if (duration != null) {
            String clean = duration.replaceAll("[^\\d]", "");
            if (!clean.isEmpty()) {
                try {
                    this.durationDays = Integer.parseInt(clean);
                } catch (Exception ex) {}
            }
        }
    }

    @Column(name = "goal")
    private String goal;

    @Column(name = "image_url")
    private String imageUrl;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "retreat_package_highlights", joinColumns = @JoinColumn(name = "package_id"))
    @Column(name = "highlight")
    private List<String> highlights;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "retreat_package_features", joinColumns = @JoinColumn(name = "package_id"))
    @Column(name = "feature")
    private List<String> features;
}
