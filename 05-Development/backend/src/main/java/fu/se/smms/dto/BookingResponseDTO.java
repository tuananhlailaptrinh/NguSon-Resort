package fu.se.smms.dto;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookingResponseDTO {
    private Integer bookingId;
    private Integer invoiceId;
    private BigDecimal totalPrice;
    private BigDecimal requiredDeposit;
    private String status;
    private String message;
    private List<RoomDTO> assignedRooms;
    private LocalDateTime checkInDate;
    private LocalDateTime checkOutDate;
    private Boolean paymentRequired;
    private BigDecimal totalDeposit;



    public BookingResponseDTO(Integer bookingId, Integer invoiceId, String message) {
        this.bookingId = bookingId;
        this.invoiceId = invoiceId;
        this.message = message;
    }

    public Integer getBookingId() { return bookingId; }
    public void setBookingId(Integer bookingId) { this.bookingId = bookingId; }
    public Integer getInvoiceId() { return invoiceId; }
    public void setInvoiceId(Integer invoiceId) { this.invoiceId = invoiceId; }
    public BigDecimal getTotalPrice() { return totalPrice; }
    public void setTotalPrice(BigDecimal totalPrice) { this.totalPrice = totalPrice; }
    public BigDecimal getRequiredDeposit() { return requiredDeposit; }
    public void setRequiredDeposit(BigDecimal requiredDeposit) { this.requiredDeposit = requiredDeposit; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public List<RoomDTO> getAssignedRooms() { return assignedRooms; }
    public void setAssignedRooms(List<RoomDTO> assignedRooms) { this.assignedRooms = assignedRooms; }
    public LocalDateTime getCheckInDate() { return checkInDate; }
    public void setCheckInDate(LocalDateTime checkInDate) { this.checkInDate = checkInDate; }
    public LocalDateTime getCheckOutDate() { return checkOutDate; }
    public void setCheckOutDate(LocalDateTime checkOutDate) { this.checkOutDate = checkOutDate; }
    public Boolean getPaymentRequired() { return paymentRequired; }
    public void setPaymentRequired(Boolean paymentRequired) { this.paymentRequired = paymentRequired; }
    public BigDecimal getTotalDeposit() { return totalDeposit; }
    public void setTotalDeposit(BigDecimal totalDeposit) { this.totalDeposit = totalDeposit; }
}
