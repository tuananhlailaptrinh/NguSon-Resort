package fu.se.smms.service;

import fu.se.smms.dto.InvoiceDTO;
import java.math.BigDecimal;
import java.util.List;

public interface InvoiceService {
    InvoiceDTO getInvoiceById(Integer invoiceId);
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
}
