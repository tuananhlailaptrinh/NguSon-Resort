package fu.se.smms.dto;

public class BookingResponseDTO {
    private Integer bookingId;
    private Integer invoiceId;
    private String message;

    public BookingResponseDTO() {}

    public BookingResponseDTO(Integer bookingId, Integer invoiceId, String message) {
        this.bookingId = bookingId;
        this.invoiceId = invoiceId;
        this.message = message;
    }

    public Integer getBookingId() { return bookingId; }
    public void setBookingId(Integer bookingId) { this.bookingId = bookingId; }

    public Integer getInvoiceId() { return invoiceId; }
    public void setInvoiceId(Integer invoiceId) { this.invoiceId = invoiceId; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
