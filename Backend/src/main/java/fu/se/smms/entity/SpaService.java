    package fu.se.smms.entity;

    import jakarta.persistence.*;
    import lombok.*;

    import java.math.BigDecimal;

    @Entity
    @Table(name = "spa_service")
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public class SpaService {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        @Column(name = "spa_id")
        private Long spaId;

        @Column(name = "service_name", nullable = false)
        private String serviceName;

        @Column(name = "description")
        private String description;

        @Column(name = "price", nullable = false)
        private BigDecimal price;

        @Column(name = "duration_minutes", nullable = false)
        private Integer durationMinutes;
    }