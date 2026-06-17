package fu.se.smms.service;

import fu.se.smms.dto.InvoiceDTO;
import fu.se.smms.dto.VNPayPaymentDTO;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public interface InvoiceService {
    InvoiceDTO getInvoiceById(Integer invoiceId);
    InvoiceDTO getInvoiceByBookingId(Integer bookingId);
    List<InvoiceDTO> getInvoicesByUserId(Integer userId);
    InvoiceDTO createInvoice(Integer bookingId);
    InvoiceDTO markCashPayment(Integer invoiceId);
    void validateCheckoutLock(Integer bookingId);
    
    /**
     * Add an item to the invoice and recalculate totals.
     */
    InvoiceDTO addInvoiceItem(Integer invoiceId, String itemType, String description, Integer quantity, BigDecimal unitPrice);

    /**
     * Initiate checkout: calculate totals and returns updated invoice state.
     */
    InvoiceDTO checkout(Integer invoiceId);

    InvoiceDTO processPaymentCallback(VNPayPaymentDTO paymentResult);
    InvoiceDTO processVNPayCallback(Map<String, String> callbackParams);
    Map<String, String> processVNPayIpn(Map<String, String> callbackParams);
}
