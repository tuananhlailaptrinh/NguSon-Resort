package fu.se.smms.service.impl;

import fu.se.smms.entity.Invoice;
import fu.se.smms.entity.RoomBooking;
import fu.se.smms.repository.InvoiceRepository;
import fu.se.smms.service.FolioService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
@Slf4j
public class FolioServiceImpl implements FolioService {

    private final InvoiceRepository invoiceRepository;

    @Override
    @Transactional
    public void postSpaChargeToFolio(RoomBooking roomBooking, BigDecimal amount) {
        Invoice invoice = invoiceRepository.findByRoomBookingIdForUpdate(roomBooking.getBookingId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Guest folio not found for room booking ID " + roomBooking.getBookingId()));

        if ("PAID".equalsIgnoreCase(invoice.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Cannot post spa charges to a settled folio.");
        }

        BigDecimal newSpaSubtotal = invoice.getSpaSubtotal().add(amount);
        BigDecimal newFinal = invoice.getRoomSubtotal()
                .add(newSpaSubtotal)
                .add(invoice.getFoodSubtotal())
                .add(invoice.getTaxAndFees());
        BigDecimal newAmountDue = newFinal.subtract(invoice.getDepositAmount());

        invoice.setSpaSubtotal(newSpaSubtotal);
        invoice.setFinalAmount(newFinal);
        invoice.setAmountDue(newAmountDue);
        invoiceRepository.save(invoice);

        log.info("Posted {} VND spa charge to folio {} (room booking {})",
                amount, invoice.getInvoiceId(), roomBooking.getBookingId());
    }
}
