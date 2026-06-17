package fu.se.smms.service.impl;

import fu.se.smms.entity.Invoice;
import fu.se.smms.entity.InvoiceItem;
import fu.se.smms.entity.Booking;
import fu.se.smms.repository.InvoiceRepository;
import fu.se.smms.repository.InvoiceItemRepository;
import fu.se.smms.service.FolioService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class FolioServiceImpl implements FolioService {

    private final InvoiceRepository invoiceRepository;
    private final InvoiceItemRepository invoiceItemRepository;

    @Override
    @Transactional
    public void postSpaChargeToFolio(Booking booking, BigDecimal amount) {
        Invoice invoice = invoiceRepository.findByRoomBookingIdForUpdate(booking.getBookingId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Guest folio not found for room booking ID " + booking.getBookingId()));

        if ("PAID".equalsIgnoreCase(invoice.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Cannot post spa charges to a settled folio.");
        }

        InvoiceItem item = new InvoiceItem();
        item.setInvoice(invoice);
        item.setItemType("SPA");
        item.setDescription("Spa Service Session Charge");
        item.setQuantity(1);
        item.setUnitPrice(amount);
        item.setTotalPrice(amount);
        invoiceItemRepository.save(item);

        // Recalculate invoice total
        List<InvoiceItem> items = invoiceItemRepository.findByInvoice_InvoiceId(invoice.getInvoiceId());
        BigDecimal total = items.stream()
                .map(InvoiceItem::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        invoice.setTotalAmount(total);
        BigDecimal remaining = total.subtract(invoice.getPaidAmount());
        if (remaining.compareTo(BigDecimal.ZERO) < 0) remaining = BigDecimal.ZERO;
        invoice.setRemainingAmount(remaining);

        if (remaining.compareTo(BigDecimal.ZERO) == 0 && total.compareTo(BigDecimal.ZERO) > 0) {
            invoice.setStatus("PAID");
        }

        invoiceRepository.save(invoice);

        log.info("Posted {} VND spa charge to folio {} (room booking {})",
                amount, invoice.getInvoiceId(), booking.getBookingId());
    }
}
