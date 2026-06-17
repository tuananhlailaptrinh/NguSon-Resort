package fu.se.smms.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public class BookingRequestDTO {

    // Common fields
    private Integer userId;
    
    @NotNull(message = "Vui lòng chọn biệt thự/phòng trống.")
    private Integer roomId;

    private Integer packageId;

    // Dates (using String to handle both LocalDate and LocalDateTime formats from frontend)
    private String checkInDate;
    private String checkOutDate;

    // Module 2 uses LocalDateTime explicitly in its DTO
    private LocalDateTime checkInDateTime;
    private LocalDateTime checkOutDateTime;

    // Legacy/Guest info
    private String fullName;
    private String email;
    private String phone;
    private Integer guestsCount;

    private Integer villaId;
    private Integer roomTypeId;
    private List<Integer> serviceIds;

    // Medical profile fields
    private String allergies;
    private Boolean explicitConsentSigned;

    // Meal selections
    private Map<String, Map<String, Map<Integer, Integer>>> mealSelections;

    private String healthNote;
    private String specialRequest;

    // Selected services for Module 2
    private List<ServiceItemDTO> services;

    public BookingRequestDTO() {}

    // Getters and Setters
    public Integer getUserId() { return userId; }
    public void setUserId(Integer userId) { this.userId = userId; }
    public Integer getRoomId() { return roomId; }
    public void setRoomId(Integer roomId) { this.roomId = roomId; }
    public Integer getPackageId() { return packageId; }
    public void setPackageId(Integer packageId) { this.packageId = packageId; }
    public String getCheckInDate() { return checkInDate; }
    public void setCheckInDate(String checkInDate) { this.checkInDate = checkInDate; }
    public String getCheckOutDate() { return checkOutDate; }
    public void setCheckOutDate(String checkOutDate) { this.checkOutDate = checkOutDate; }
    public LocalDateTime getCheckInDateTime() { return checkInDateTime; }
    public void setCheckInDateTime(LocalDateTime checkInDateTime) { this.checkInDateTime = checkInDateTime; }
    public LocalDateTime getCheckOutDateTime() { return checkOutDateTime; }
    public void setCheckOutDateTime(LocalDateTime checkOutDateTime) { this.checkOutDateTime = checkOutDateTime; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public Integer getGuestsCount() { return guestsCount; }
    public void setGuestsCount(Integer guestsCount) { this.guestsCount = guestsCount; }
    public Integer getVillaId() { return villaId; }
    public void setVillaId(Integer villaId) { this.villaId = villaId; }
    public Integer getRoomTypeId() { return roomTypeId; }
    public void setRoomTypeId(Integer roomTypeId) { this.roomTypeId = roomTypeId; }
    public List<Integer> getServiceIds() { return serviceIds; }
    public void setServiceIds(List<Integer> serviceIds) { this.serviceIds = serviceIds; }
    public String getAllergies() { return allergies; }
    public void setAllergies(String allergies) { this.allergies = allergies; }
    public Boolean getExplicitConsentSigned() { return explicitConsentSigned; }
    public void setExplicitConsentSigned(Boolean explicitConsentSigned) { this.explicitConsentSigned = explicitConsentSigned; }
    public Map<String, Map<String, Map<Integer, Integer>>> getMealSelections() { return mealSelections; }
    public void setMealSelections(Map<String, Map<String, Map<Integer, Integer>>> mealSelections) { this.mealSelections = mealSelections; }
    public String getHealthNote() { return healthNote; }
    public void setHealthNote(String healthNote) { this.healthNote = healthNote; }
    public String getSpecialRequest() { return specialRequest; }
    public void setSpecialRequest(String specialRequest) { this.specialRequest = specialRequest; }
    public List<ServiceItemDTO> getServices() { return services; }
    public void setServices(List<ServiceItemDTO> services) { this.services = services; }

    public static class ServiceItemDTO {
        private String serviceId;
        private Integer quantity;

        public ServiceItemDTO() {}
        public ServiceItemDTO(String serviceId, Integer quantity) {
            this.serviceId = serviceId;
            this.quantity = quantity;
        }
        public String getServiceId() { return serviceId; }
        public void setServiceId(String serviceId) { this.serviceId = serviceId; }
        public Integer getQuantity() { return quantity; }
        public void setQuantity(Integer quantity) { this.quantity = quantity; }
    }

    @Override
    public String toString() {
        return "BookingRequestDTO{" +
                "userId=" + userId +
                ", fullName='" + fullName + '\'' +
                ", email='" + email + '\'' +
                ", roomId=" + roomId +
                ", checkInDate='" + checkInDate + '\'' +
                ", checkOutDate='" + checkOutDate + '\'' +
                '}';
    }
}
