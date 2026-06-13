package fu.se.smms.service;

import fu.se.smms.dto.InvoiceDTO;
import fu.se.smms.dto.VNPayPaymentDTO;
import fu.se.smms.dto.PaymentRequestDTO;
import java.util.Map;

public interface PaymentService {
    VNPayPaymentDTO createPaymentUrl(PaymentRequestDTO request, String ipAddress);
    InvoiceDTO processVNPayCallback(Map<String, String> callbackData);
    Map<String, String> processVNPayIpn(Map<String, String> callbackData);
}
