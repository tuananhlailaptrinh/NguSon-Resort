package fu.se.smms.controller;

import fu.se.smms.dto.InvoiceDTO;
import fu.se.smms.service.InvoiceService;
import fu.se.smms.service.PaymentService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.UriComponentsBuilder;

import java.math.BigDecimal;
import java.net.URI;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/invoices")
public class InvoiceController {

    private final InvoiceService invoiceService;
    private final PaymentService paymentService;

    @Value("${app.frontend.payment-result-url:http://localhost:5173/payment-result}")
    private String frontendPaymentResultUrl;

    public InvoiceController(InvoiceService invoiceService, PaymentService paymentService) {
        this.invoiceService = invoiceService;
        this.paymentService = paymentService;
    }

    @GetMapping("/{id}")
    public ResponseEntity<InvoiceDTO> getInvoice(@PathVariable Integer id) {
        return ResponseEntity.ok(invoiceService.getInvoiceById(id));
    }

    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<InvoiceDTO> getInvoiceByBooking(@PathVariable Integer bookingId) {
        return ResponseEntity.ok(invoiceService.getInvoiceByBookingId(bookingId));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<InvoiceDTO>> getUserInvoices(@PathVariable Integer userId) {
        return ResponseEntity.ok(invoiceService.getInvoicesByUserId(userId));
    }

    @PostMapping("/create")
    public ResponseEntity<InvoiceDTO> createInvoice(@RequestParam Integer bookingId) {
        return ResponseEntity.ok(invoiceService.createInvoice(bookingId));
    }

    @PostMapping("/{id}/cash-payment")
    public ResponseEntity<InvoiceDTO> markCashPayment(@PathVariable Integer id) {
        return ResponseEntity.ok(invoiceService.markCashPayment(id));
    }

    @PostMapping("/{id}/items")
    public ResponseEntity<InvoiceDTO> addInvoiceItem(
            @PathVariable Integer id,
            @RequestParam String itemType,
            @RequestParam String description,
            @RequestParam Integer quantity,
            @RequestParam BigDecimal unitPrice) {
        return ResponseEntity.ok(invoiceService.addInvoiceItem(id, itemType, description, quantity, unitPrice));
    }

    @PostMapping("/{id}/checkout")
    public ResponseEntity<InvoiceDTO> checkout(@PathVariable Integer id) {
        return ResponseEntity.ok(invoiceService.checkout(id));
    }

    // Keep perform-checkout for backward compatibility (maps to checkout)
    @PostMapping("/{id}/perform-checkout")
    public ResponseEntity<InvoiceDTO> performCheckout(@PathVariable Integer id) {
        return ResponseEntity.ok(invoiceService.checkout(id));
    }

    @GetMapping("/booking/{bookingId}/validate-checkout")
    public ResponseEntity<Void> validateCheckout(@PathVariable Integer bookingId) {
        invoiceService.validateCheckoutLock(bookingId);
        return ResponseEntity.ok().build();
    }

    // Legacy callback mappings delegating to PaymentService
    @GetMapping("/vnpay-return")
    public ResponseEntity<Void> paymentReturn(@RequestParam Map<String, String> callbackData) {
        paymentService.processVNPayCallback(callbackData);
        return redirectToFrontend(callbackData);
    }

    @GetMapping("/vnpay-callback")
    public ResponseEntity<Void> paymentCallback(@RequestParam Map<String, String> callbackData) {
        paymentService.processVNPayCallback(callbackData);
        return redirectToFrontend(callbackData);
    }

    private ResponseEntity<Void> redirectToFrontend(Map<String, String> callbackData) {
        UriComponentsBuilder builder = UriComponentsBuilder.fromUriString(frontendPaymentResultUrl);
        callbackData.forEach(builder::queryParam);
        HttpHeaders headers = new HttpHeaders();
        headers.setLocation(URI.create(builder.build(true).toUriString()));
        return new ResponseEntity<>(headers, HttpStatus.FOUND);
    }

    @GetMapping("/vnpay-ipn")
    public ResponseEntity<Map<String, String>> paymentIpn(@RequestParam Map<String, String> callbackData) {
        return ResponseEntity.ok(paymentService.processVNPayIpn(callbackData));
    }
}
