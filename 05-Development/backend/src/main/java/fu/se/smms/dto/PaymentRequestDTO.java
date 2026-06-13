package fu.se.smms.dto;

public class PaymentRequestDTO {
    private Integer invoiceId;
    private String paymentType; // DEPOSIT, FINAL, EXTRA_SERVICE
    private String paymentMethod = "VNPAY"; // VNPAY, CASH, BANK_TRANSFER

    public PaymentRequestDTO() {}

    public Integer getInvoiceId() { return invoiceId; }
    public void setInvoiceId(Integer invoiceId) { this.invoiceId = invoiceId; }

    public String getPaymentType() { return paymentType; }
    public void setPaymentType(String paymentType) { this.paymentType = paymentType; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
}
