package fu.se.smms.controller;

import fu.se.smms.dto.InvoiceDTO;
import fu.se.smms.dto.PaymentRequestDTO;
import fu.se.smms.dto.VNPayPaymentDTO;
import fu.se.smms.service.PaymentService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.util.UriComponentsBuilder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/payments")
public class PaymentController {

    private final PaymentService paymentService;

    @Value("${app.frontend.payment-result-url:http://localhost:5173/payment-result}")
    private String frontendPaymentResultUrl;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/vnpay/create")
    public ResponseEntity<VNPayPaymentDTO> createPaymentUrl(
            @RequestBody PaymentRequestDTO request,
            HttpServletRequest servletRequest) {
        String ipAddress = getClientIp(servletRequest);
        VNPayPaymentDTO response = paymentService.createPaymentUrl(request, ipAddress);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/vnpay/return")
    public ResponseEntity<Void> paymentReturn(@RequestParam Map<String, String> callbackData) {
        paymentService.processVNPayCallback(callbackData);
        return redirectToFrontend(callbackData);
    }

    @GetMapping("/vnpay/verify")
    public ResponseEntity<InvoiceDTO> paymentVerify(@RequestParam Map<String, String> callbackData) {
        InvoiceDTO invoice = paymentService.processVNPayCallback(callbackData);
        return ResponseEntity.ok(invoice);
    }

    @RequestMapping(value = "/vnpay/ipn", method = {RequestMethod.GET, RequestMethod.POST})
    public ResponseEntity<Map<String, String>> paymentIpn(@RequestParam Map<String, String> callbackData) {
        Map<String, String> ipnResponse = paymentService.processVNPayIpn(callbackData);
        return ResponseEntity.ok(ipnResponse);
    }

    private ResponseEntity<Void> redirectToFrontend(Map<String, String> callbackData) {
        UriComponentsBuilder builder = UriComponentsBuilder.fromUriString(frontendPaymentResultUrl);
        callbackData.forEach(builder::queryParam);
        HttpHeaders headers = new HttpHeaders();
        headers.setLocation(java.net.URI.create(builder.build(true).toUriString()));
        return new ResponseEntity<>(headers, HttpStatus.FOUND);
    }

    private String getClientIp(HttpServletRequest request) {
        String forwardedFor = request.getHeader("X-Forwarded-For");
        String ip;
        if (forwardedFor != null && !forwardedFor.isBlank()) {
            ip = forwardedFor.split(",")[0].trim();
        } else {
            ip = request.getRemoteAddr();
        }
        if ("0:0:0:0:0:0:0:1".equals(ip) || "::1".equals(ip)) {
            ip = "127.0.0.1";
        }
        return ip;
    }
}
