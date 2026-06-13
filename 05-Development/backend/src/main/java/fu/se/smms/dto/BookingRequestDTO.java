package fu.se.smms.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookingRequestDTO {

    private Integer userId;
    private String fullName;
    private String email;
    private String phone;
    private String checkInDate;
    private String checkOutDate;
    private Integer guestsCount;

    private Integer villaId;
    private Integer roomTypeId;
    private Integer packageId;
    private List<Integer> serviceIds;

    // Medical profile fields
    private String allergies;
    private Boolean explicitConsentSigned;

    // Meal selections
    // Structure: Date (YYYY-MM-DD) -> Period (Breakfast, Lunch, Dinner) -> FoodId -> Quantity
    private Map<String, Map<String, Map<Integer, Integer>>> mealSelections;

    private String healthNote;
    private String specialRequest;

    // Selected services for Module 2
    private List<ServiceItemDTO> services;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ServiceItemDTO {
        private String serviceId;
        private Integer quantity;
    }
}
