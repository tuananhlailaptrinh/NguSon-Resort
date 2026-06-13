package fu.se.smms.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookingRequestDTO {
    private Integer userId;
    private Integer packageId;
    private Integer roomTypeId;
    private LocalDateTime checkInDate;
    private LocalDateTime checkOutDate;

    // Guest details
    private String fullName;
    private String phone;
    private String email;

    // Selected services
    private List<ServiceItemDTO> services;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ServiceItemDTO {
        private String serviceId;
        private Integer quantity;
    }
}

