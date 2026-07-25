package fu.se.smms.service.impl;

import fu.se.smms.service.EmailService;
import fu.se.smms.service.InvoicePdfService;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import java.math.BigDecimal;
import org.springframework.stereotype.Service;

@Service
public class EmailServiceImpl implements EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailServiceImpl.class);

    @Autowired
    private JavaMailSender mailSender;

    @Autowired
    private InvoicePdfService invoicePdfService;

    @Value("${app.mail.from:noreply@ngusonresort.com}")
    private String fromEmail;

    @Value("${app.mail.from-name:Ngu Son Resort}")
    private String fromName;

    private java.nio.file.Path resolveOtpPath() {
        java.io.File workDir = new java.io.File(System.getProperty("user.dir"));
        java.io.File root = workDir;
        while (workDir != null) {
            if (new java.io.File(workDir, "data_dong_bo").exists() || new java.io.File(workDir, "05-Development").exists()) {
                root = workDir;
                break;
            }
            workDir = workDir.getParentFile();
        }
        return java.nio.file.Path.of(root.getAbsolutePath(), "dev-otp.txt");
    }

    @Override
    public void sendOtpEmail(String toEmail, String otpCode) {
        sendOtpEmail(toEmail, otpCode, false);
    }

    @Override
    public void sendOtpEmail(String toEmail, String otpCode, boolean isForgotPassword) {
        // Write OTP to a local file for easy developer access in dev environment
        try {
            String purpose = isForgotPassword ? "FORGOT PASSWORD" : "REGISTER / ACTIVATE ACCOUNT";
            String content = "========================================\n" +
                             "Email: " + toEmail + "\n" +
                             "Purpose: " + purpose + "\n" +
                             "OTP Code: " + otpCode + "\n" +
                             "Time: " + java.time.LocalDateTime.now() + "\n" +
                             "========================================\n";
            // Write to project root
            try {
                java.nio.file.Files.writeString(resolveOtpPath(), content);
            } catch (Exception ignored) {}
            // Write to relative paths just in case the execution directory differs
            try {
                java.nio.file.Files.writeString(java.nio.file.Path.of("./dev-otp.txt"), content);
            } catch (Exception ignored) {}
            try {
                java.nio.file.Files.writeString(java.nio.file.Path.of("../dev-otp.txt"), content);
            } catch (Exception ignored) {}
            try {
                java.nio.file.Files.writeString(java.nio.file.Path.of("../../dev-otp.txt"), content);
            } catch (Exception ignored) {}
        } catch (Exception e) {
            log.error("Error writing dev-otp.txt file: {}", e.getMessage());
        }

        // Skip sending actual emails to mock/dev domains to prevent Gmail bounces & spam
        if (toEmail != null && (toEmail.toLowerCase().endsWith("@nguson.com") || toEmail.toLowerCase().endsWith("@nguson.vn"))) {
            log.info("[MOCK EMAIL] OTP for {} is simulated. Skipping actual SMTP mail sending.", toEmail);
            log.warn("===== [MOCK EMAIL] OTP for {} is: {} =====", toEmail, otpCode);
            System.out.println("===================================================");
            System.out.println(" [MOCK EMAIL] OTP for " + toEmail + " : " + otpCode);
            System.out.println("===================================================");
            return;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            String subject = isForgotPassword 
                ? "Mã xác thực khôi phục tài khoản - Ngũ Sơn Resort & Spa" 
                : "Mã xác thực đăng ký tài khoản - Ngũ Sơn Resort & Spa";

            helper.setFrom(fromEmail, fromName);
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(buildHtmlEmail(otpCode, isForgotPassword), true);

            mailSender.send(message);
            log.info("OTP email sent successfully to: {}", toEmail);

        } catch (Exception e) {
            // Print FULL stack trace so the real SMTP error (auth/connection) is visible in console
            log.error("Failed to send OTP email to {}. Root cause: {}", toEmail, e.getMessage(), e);
            // Fallback: log OTP to console so dev can still test
            log.warn("===== [FALLBACK] OTP for {} is: {} =====", toEmail, otpCode);
            System.out.println("===================================================");
            System.out.println(" [EMAIL FAILED] OTP for " + toEmail + " : " + otpCode);
            System.out.println(" [EMAIL FAILED] Reason: " + e.getMessage());
            System.out.println("===================================================");
        }
    }

    private String buildHtmlEmail(String otpCode, boolean isForgotPassword) {
        String title = isForgotPassword ? "Khôi phục tài khoản của bạn" : "Kích hoạt tài khoản của bạn";
        String desc = isForgotPassword 
            ? "Chúng tôi đã nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn tại <strong>Ngũ Sơn Resort & Spa</strong>. Vui lòng sử dụng mã OTP dưới đây để tiến hành đặt lại mật khẩu:"
            : "Chúng tôi đã nhận được yêu cầu đăng ký tài khoản của bạn tại <strong>Ngũ Sơn Resort & Spa</strong>. Vui lòng sử dụng mã OTP dưới đây để tiến hành kích hoạt tài khoản:";
        String note = isForgotPassword
            ? "🔒 Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này. Tài khoản của bạn vẫn được bảo mật."
            : "🔒 Nếu bạn không thực hiện đăng ký tài khoản, hãy bỏ qua email này.";

        return """
            <!DOCTYPE html>
            <html lang="vi">
            <head>
              <meta charset="UTF-8"/>
              <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
            </head>
            <body style="margin:0;padding:0;background-color:#f0f4f0;font-family:'Segoe UI',Arial,sans-serif;">
              <table width="100%%" cellpadding="0" cellspacing="0" style="background-color:#f0f4f0;padding:40px 20px;">
                <tr>
                  <td align="center">
                    <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">

                      <!-- Header -->
                      <tr>
                        <td style="background:linear-gradient(135deg,#2d5a27,#4a7c3f);padding:40px 40px 30px;text-align:center;">
                          <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:700;letter-spacing:1px;">🌿 Ngũ Sơn Resort & Spa</h1>
                          <p style="margin:8px 0 0;color:#c8e6c9;font-size:14px;">%s</p>
                        </td>
                      </tr>

                      <!-- Body -->
                      <tr>
                        <td style="padding:40px;">
                          <p style="margin:0 0 20px;color:#37474f;font-size:15px;line-height:1.6;">
                            Xin chào,<br/><br/>
                            %s
                          </p>

                          <!-- OTP Box -->
                          <div style="text-align:center;margin:32px 0;">
                            <div style="display:inline-block;background:linear-gradient(135deg,#e8f5e9,#f1f8e9);border:2px dashed #66bb6a;border-radius:16px;padding:24px 48px;">
                              <p style="margin:0 0 8px;color:#558b2f;font-size:12px;font-weight:600;letter-spacing:2px;text-transform:uppercase;">Mã xác thực OTP</p>
                              <p style="margin:0;color:#1b5e20;font-size:40px;font-weight:800;letter-spacing:12px;font-family:'Courier New',monospace;">%s</p>
                            </div>
                          </div>

                          <p style="margin:0 0 12px;color:#37474f;font-size:14px;line-height:1.6;">
                            ⏱️ Mã OTP có hiệu lực trong <strong>10 phút</strong>.
                          </p>
                          <p style="margin:0 0 24px;color:#37474f;font-size:14px;line-height:1.6;">
                            %s
                          </p>

                          <hr style="border:none;border-top:1px solid #e8f5e9;margin:24px 0;"/>
                          <p style="margin:0;color:#90a4ae;font-size:12px;text-align:center;line-height:1.6;">
                            Email này được gửi tự động, vui lòng không trả lời.<br/>
                            &copy; 2025 Ngũ Sơn Resort & Spa. Bảo lưu mọi quyền.
                          </p>
                        </td>
                      </tr>

                    </table>
                  </td>
                </tr>
              </table>
            </body>
            </html>
            """.formatted(title, desc, otpCode, note);
    }

    @Override
    public void sendSpaReminderEmail(String toEmail, String guestName, String serviceName, java.time.LocalDateTime startDatetime) {
        // Write reminder to a local file for easy developer access in dev environment
        try {
            String content = "========================================\n" +
                             "SPA REMINDER EMAIL\n" +
                             "Email: " + toEmail + "\n" +
                             "Guest Name: " + guestName + "\n" +
                             "Service Name: " + serviceName + "\n" +
                             "Start Time: " + startDatetime + "\n" +
                             "Time Sent: " + java.time.LocalDateTime.now() + "\n" +
                             "========================================\n";
            try {
                java.nio.file.Files.writeString(
                    java.nio.file.Path.of("./dev-otp.txt"), 
                    content, 
                    java.nio.file.StandardOpenOption.CREATE, 
                    java.nio.file.StandardOpenOption.APPEND
                );
            } catch (Exception ignored) {}
        } catch (Exception e) {
            log.error("Error writing dev-otp.txt file for spa reminder: {}", e.getMessage());
        }

        // Skip actual SMTP mail sending for mock/dev domains
        if (toEmail != null && (toEmail.toLowerCase().endsWith("@nguson.com") || toEmail.toLowerCase().endsWith("@nguson.vn"))) {
            log.info("[MOCK EMAIL] Spa Reminder for {} is simulated. Skipping actual SMTP mail sending.", toEmail);
            return;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail, fromName);
            helper.setTo(toEmail);
            helper.setSubject("Nhắc nhở lịch hẹn dịch vụ Spa - Ngũ Sơn Resort & Spa");

            String htmlText = """
                <!DOCTYPE html>
                <html lang="vi">
                <head>
                  <meta charset="UTF-8"/>
                  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
                </head>
                <body style="margin:0;padding:0;background-color:#f0f4f0;font-family:'Segoe UI',Arial,sans-serif;">
                  <table width="100%%" cellpadding="0" cellspacing="0" style="background-color:#f0f4f0;padding:40px 20px;">
                    <tr>
                      <td align="center">
                        <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
                          <tr>
                            <td style="background:linear-gradient(135deg,#2d5a27,#4a7c3f);padding:40px 40px 30px;text-align:center;">
                              <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:700;letter-spacing:1px;">🌿 Ngũ Sơn Resort & Spa</h1>
                              <p style="margin:8px 0 0;color:#c8e6c9;font-size:14px;">Nhắc nhở lịch hẹn trị liệu Spa</p>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding:40px;">
                              <p style="margin:0 0 20px;color:#37474f;font-size:15px;line-height:1.6;">
                                Xin chào <strong>%s</strong>,<br/><br/>
                                Lịch hẹn trị liệu Spa của bạn sẽ bắt đầu sau 1 giờ nữa. Dưới đây là thông tin chi tiết lịch hẹn:
                              </p>
                              <div style="background-color:#f9f9f9; border-left:4px solid #2d5a27; padding:15px; margin:20px 0; font-size:14px;">
                                <p style="margin: 5px 0;"><strong>Dịch vụ:</strong> %s</p>
                                <p style="margin: 5px 0;"><strong>Thời gian bắt đầu:</strong> %s</p>
                              </div>
                              <p style="margin:20px 0 0;color:#37474f;font-size:14px;line-height:1.6;">
                                Quý khách vui lòng đến trước giờ hẹn 10 phút để chuẩn bị tốt nhất cho buổi trị liệu.
                              </p>
                              <hr style="border:none;border-top:1px solid #e8f5e9;margin:24px 0;"/>
                              <p style="margin:0;color:#90a4ae;font-size:12px;text-align:center;line-height:1.6;">
                                Email này được gửi tự động, vui lòng không trả lời.<br/>
                                &copy; 2025 Ngũ Sơn Resort & Spa. Bảo lưu mọi quyền.
                              </p>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
                </body>
                </html>
                """.formatted(guestName, serviceName, startDatetime.format(java.time.format.DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy")));

            helper.setText(htmlText, true);
            mailSender.send(message);
            log.info("Spa reminder email sent successfully to: {}", toEmail);

        } catch (Exception e) {
            log.error("Failed to send Spa reminder email to {}: {}", toEmail, e.getMessage());
        }
    }

    @Override
    public void sendSpaBookingConfirmationEmail(String toEmail, String guestName, String serviceName, java.time.LocalDateTime startDatetime, String therapistName, String roomName, boolean isPackageIncluded, java.math.BigDecimal price) {
        // Write booking confirmation to a local file for developer access
        try {
            String priceStr = isPackageIncluded ? "Miễn phí theo gói (Package Included)" : String.format("%,.0f VNĐ", price);
            String content = "========================================\n" +
                             "SPA BOOKING CONFIRMATION EMAIL\n" +
                             "Email: " + toEmail + "\n" +
                             "Guest Name: " + guestName + "\n" +
                             "Service Name: " + serviceName + "\n" +
                             "Start Time: " + startDatetime + "\n" +
                             "Therapist: " + therapistName + "\n" +
                             "Room: " + roomName + "\n" +
                             "Price: " + priceStr + "\n" +
                             "Time Sent: " + java.time.LocalDateTime.now() + "\n" +
                             "========================================\n";
            try {
                java.nio.file.Files.writeString(
                    resolveOtpPath(), 
                    content, 
                    java.nio.file.StandardOpenOption.CREATE, 
                    java.nio.file.StandardOpenOption.APPEND
                );
            } catch (Exception ignored) {}
            try {
                java.nio.file.Files.writeString(
                    java.nio.file.Path.of("./dev-otp.txt"), 
                    content, 
                    java.nio.file.StandardOpenOption.CREATE, 
                    java.nio.file.StandardOpenOption.APPEND
                );
            } catch (Exception ignored) {}
        } catch (Exception e) {
            log.error("Error writing dev-otp.txt file for spa confirmation: {}", e.getMessage());
        }

        // Skip actual SMTP mail sending for mock/dev domains
        if (toEmail != null && (toEmail.toLowerCase().endsWith("@nguson.com") || toEmail.toLowerCase().endsWith("@nguson.vn"))) {
            log.info("[MOCK EMAIL] Spa Confirmation for {} is simulated. Skipping actual SMTP mail sending.", toEmail);
            return;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail, fromName);
            helper.setTo(toEmail);
            helper.setSubject("Xác nhận lịch hẹn dịch vụ Spa thành công - Ngũ Sơn Resort & Spa");

            String priceDisplay = isPackageIncluded ? "Miễn phí (Theo gói trị liệu)" : String.format("%,.0f VNĐ", price);
            String formattedDate = startDatetime.format(java.time.format.DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy"));

            String htmlText = """
                <!DOCTYPE html>
                <html lang="vi">
                <head>
                  <meta charset="UTF-8"/>
                  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
                </head>
                <body style="margin:0;padding:0;background-color:#f0f4f0;font-family:'Segoe UI',Arial,sans-serif;">
                  <table width="100%%" cellpadding="0" cellspacing="0" style="background-color:#f0f4f0;padding:40px 20px;">
                    <tr>
                      <td align="center">
                        <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
                          <tr>
                            <td style="background:linear-gradient(135deg,#2d5a27,#4a7c3f);padding:40px 40px 30px;text-align:center;">
                              <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:700;letter-spacing:1px;">🌿 Ngũ Sơn Resort & Spa</h1>
                              <p style="margin:8px 0 0;color:#c8e6c9;font-size:14px;">Đặt lịch Spa thành công</p>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding:40px;">
                              <p style="margin:0 0 20px;color:#37474f;font-size:15px;line-height:1.6;">
                                Xin chào <strong>%s</strong>,<br/><br/>
                                Chúc mừng quý khách đã đặt lịch hẹn dịch vụ Spa thành công tại Ngũ Sơn Resort & Spa. Dưới đây là thông tin chi tiết:
                              </p>
                              <div style="background-color:#f9f9f9; border-left:4px solid #2d5a27; padding:15px; margin:20px 0; font-size:14px;">
                                <p style="margin: 5px 0;"><strong>Dịch vụ:</strong> %s</p>
                                <p style="margin: 5px 0;"><strong>Thời gian:</strong> %s</p>
                                <p style="margin: 5px 0;"><strong>Kỹ thuật viên:</strong> %s</p>
                                <p style="margin: 5px 0;"><strong>Phòng trị liệu:</strong> %s</p>
                                <p style="margin: 5px 0;"><strong>Chi phí:</strong> %s</p>
                              </div>
                              <p style="margin:20px 0 0;color:#37474f;font-size:14px;line-height:1.6;">
                                Quý khách vui lòng có mặt tại khu vực Spa trước giờ hẹn 10 phút để buổi trị liệu được diễn ra trọn vẹn và chu đáo nhất.
                              </p>
                              <hr style="border:none;border-top:1px solid #e8f5e9;margin:24px 0;"/>
                              <p style="margin:0;color:#90a4ae;font-size:12px;text-align:center;line-height:1.6;">
                                Email này được gửi tự động, vui lòng không trả lời.<br/>
                                &copy; 2025 Ngũ Sơn Resort & Spa. Bảo lưu mọi quyền.
                              </p>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
                </body>
                </html>
                """.formatted(guestName, serviceName, formattedDate, therapistName, roomName, priceDisplay);

            helper.setText(htmlText, true);
            mailSender.send(message);
            log.info("Spa booking confirmation email sent successfully to: {}", toEmail);

        } catch (Exception e) {
            log.error("Failed to send Spa booking confirmation email to {}: {}", toEmail, e.getMessage());
        }
    }

    @Override
    public void sendRoomBookingConfirmationEmail(
            String toEmail,
            String guestName,
            Integer bookingId,
            java.time.LocalDateTime checkInDate,
            java.time.LocalDateTime checkOutDate,
            String roomDetails,
            java.math.BigDecimal totalAmount,
            java.math.BigDecimal depositAmount,
            java.math.BigDecimal amountDue) {
        // Write booking confirmation to a local file for developer access
        try {
            String totalAmountStr = String.format("%,.0f VNĐ", totalAmount);
            String depositAmountStr = String.format("%,.0f VNĐ", depositAmount);
            String amountDueStr = String.format("%,.0f VNĐ", amountDue);
            String content = "========================================\n" +
                             "ROOM BOOKING CONFIVERMATION EMAIL\n" +
                             "Email: " + toEmail + "\n" +
                             "Guest Name: " + guestName + "\n" +
                             "Booking ID: #NS-" + bookingId + "\n" +
                             "Check-in: " + checkInDate + "\n" +
                             "Check-out: " + checkOutDate + "\n" +
                             "Rooms: " + roomDetails + "\n" +
                             "Total Amount: " + totalAmountStr + "\n" +
                             "Deposit Paid: " + depositAmountStr + "\n" +
                             "Amount Due: " + amountDueStr + "\n" +
                             "Time Sent: " + java.time.LocalDateTime.now() + "\n" +
                             "========================================\n";
            try {
                java.nio.file.Files.writeString(
                    resolveOtpPath(), 
                    content, 
                    java.nio.file.StandardOpenOption.CREATE, 
                    java.nio.file.StandardOpenOption.APPEND
                );
            } catch (Exception ignored) {}
            try {
                java.nio.file.Files.writeString(
                    java.nio.file.Path.of("./dev-otp.txt"), 
                    content, 
                    java.nio.file.StandardOpenOption.CREATE, 
                    java.nio.file.StandardOpenOption.APPEND
                );
            } catch (Exception ignored) {}
        } catch (Exception e) {
            log.error("Error writing dev-otp.txt file for room booking confirmation: {}", e.getMessage());
        }

        // Skip actual SMTP mail sending for mock/dev domains
        if (toEmail != null && (toEmail.toLowerCase().endsWith("@nguson.com") || toEmail.toLowerCase().endsWith("@nguson.vn"))) {
            log.info("[MOCK EMAIL] Room Booking Confirmation for {} is simulated. Skipping actual SMTP mail sending.", toEmail);
            return;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail, fromName);
            helper.setTo(toEmail);
            helper.setSubject("Xác nhận đặt phòng thành công - Ngũ Sơn Resort & Spa");

            String checkInStr = checkInDate.format(java.time.format.DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy"));
            String checkOutStr = checkOutDate.format(java.time.format.DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy"));
            String totalAmountDisplay = String.format("%,.0f VNĐ", totalAmount);
            String depositAmountDisplay = String.format("%,.0f VNĐ", depositAmount);
            String amountDueDisplay = String.format("%,.0f VNĐ", amountDue);

            String htmlText = """
                <!DOCTYPE html>
                <html lang="vi">
                <head>
                  <meta charset="UTF-8"/>
                  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
                </head>
                <body style="margin:0;padding:0;background-color:#f0f4f0;font-family:'Segoe UI',Arial,sans-serif;">
                  <table width="100%%" cellpadding="0" cellspacing="0" style="background-color:#f0f4f0;padding:40px 20px;">
                    <tr>
                      <td align="center">
                        <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
                          <tr>
                            <td style="background:linear-gradient(135deg,#2d5a27,#4a7c3f);padding:40px 40px 30px;text-align:center;">
                              <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:700;letter-spacing:1px;">🌿 Ngũ Sơn Resort & Spa</h1>
                              <p style="margin:8px 0 0;color:#c8e6c9;font-size:14px;">Xác nhận đặt phòng nghỉ dưỡng</p>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding:40px;">
                              <p style="margin:0 0 20px;color:#37474f;font-size:15px;line-height:1.6;">
                                Xin chào <strong>%s</strong>,<br/><br/>
                                Cảm ơn quý khách đã tin tưởng và lựa chọn dịch vụ của Ngũ Sơn Resort & Spa. Lịch đặt phòng của quý khách đã được xác nhận thành công sau khi thanh toán tiền đặt cọc. Dưới đây là thông tin chi tiết đặt phòng:
                              </p>
                              <div style="background-color:#f9f9f9; border-left:4px solid #2d5a27; padding:15px; margin:20px 0; font-size:14px;">
                                <p style="margin: 5px 0;"><strong>Mã đặt phòng:</strong> #NS-%d</p>
                                <p style="margin: 5px 0;"><strong>Ngày nhận phòng (Check-in):</strong> %s</p>
                                <p style="margin: 5px 0;"><strong>Ngày trả phòng (Check-out):</strong> %s</p>
                                <p style="margin: 5px 0;"><strong>Thông tin phòng:</strong> %s</p>
                                <p style="margin: 5px 0;"><strong>Tổng chi phí:</strong> %s</p>
                                <p style="margin: 5px 0;"><strong>Tiền cọc đã thanh toán (30%%):</strong> <span style="color:#2d5a27;font-weight:bold;">%s</span></p>
                                <p style="margin: 5px 0;"><strong>Số dư cần thanh toán khi Check-out:</strong> %s</p>
                              </div>
                              <p style="margin:20px 0 0;color:#37474f;font-size:14px;line-height:1.6;">
                                Quý khách vui lòng mang theo giấy tờ tùy thân (CMND/CCCD hoặc Hộ chiếu) để làm thủ tục nhận phòng. Thời gian nhận phòng tiêu chuẩn là 14:00 và trả phòng là 12:00.
                              </p>
                              <hr style="border:none;border-top:1px solid #e8f5e9;margin:24px 0;"/>
                              <p style="margin:0;color:#90a4ae;font-size:12px;text-align:center;line-height:1.6;">
                                Email này được gửi tự động, vui lòng không trả lời.<br/>
                                &copy; 2025 Ngũ Sơn Resort & Spa. Bảo lưu mọi quyền.
                              </p>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
                </body>
                </html>
                """.formatted(guestName, bookingId, checkInStr, checkOutStr, roomDetails, totalAmountDisplay, depositAmountDisplay, amountDueDisplay);

            helper.setText(htmlText, true);
            mailSender.send(message);
            log.info("Room booking confirmation email sent successfully to: {}", toEmail);

        } catch (Exception e) {
            log.error("Failed to send room booking confirmation email to {}: {}", toEmail, e.getMessage());
        }
    }

    @Override
    public void sendInvoiceEmail(String toEmail, fu.se.smms.dto.InvoiceDTO invoice) {
        if (toEmail == null || toEmail.isBlank() || invoice == null) {
            log.warn("[Invoice Email] Skipped: missing recipient or invoice data");
            return;
        }

        java.util.function.Function<java.math.BigDecimal, String> money = v ->
                String.format("%,.0f VNĐ", v == null ? java.math.BigDecimal.ZERO : v);

        String guestName = invoice.getCustomerName() != null && !invoice.getCustomerName().isBlank()
                ? invoice.getCustomerName() : "Quý khách";
        String invoiceCode = "#NS-INV-" + invoice.getInvoiceId();
        String roomNumber = invoice.getRoomNumber() != null ? invoice.getRoomNumber() : "N/A";

        java.time.format.DateTimeFormatter dtf =
                java.time.format.DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy");
        String checkInStr = invoice.getCheckInDate() != null ? invoice.getCheckInDate().format(dtf) : "N/A";
        String checkOutStr = invoice.getCheckOutDate() != null ? invoice.getCheckOutDate().format(dtf) : "N/A";
        String paymentTimeStr = invoice.getPaymentTime() != null
                ? invoice.getPaymentTime().format(dtf)
                : java.time.LocalDateTime.now().format(dtf);
        String paymentMethod = (invoice.getVnpayTranId() != null && !invoice.getVnpayTranId().isBlank())
                ? "VNPay (Mã GD: " + invoice.getVnpayTranId() + ")"
                : "Tiền mặt tại quầy";

        // Dev-only: append invoice info to local file for easy developer access
        try {
            String content = "========================================\n" +
                             "INVOICE EMAIL\n" +
                             "Email: " + toEmail + "\n" +
                             "Invoice: " + invoiceCode + "\n" +
                             "Guest: " + guestName + "\n" +
                             "Total: " + money.apply(invoice.getFinalAmount()) + "\n" +
                             "Payment Method: " + paymentMethod + "\n" +
                             "Time Sent: " + java.time.LocalDateTime.now() + "\n" +
                             "========================================\n";
            try {
                java.nio.file.Files.writeString(
                    java.nio.file.Path.of("./dev-otp.txt"),
                    content,
                    java.nio.file.StandardOpenOption.CREATE,
                    java.nio.file.StandardOpenOption.APPEND
                );
            } catch (Exception ignored) {}
        } catch (Exception e) {
            log.error("Error writing dev-otp.txt file for invoice email: {}", e.getMessage());
        }

        // Skip actual SMTP mail sending for mock/dev domains
        if (toEmail.toLowerCase().endsWith("@nguson.com") || toEmail.toLowerCase().endsWith("@nguson.vn")) {
            log.info("[MOCK EMAIL] Invoice email for {} is simulated. Skipping actual SMTP mail sending.", toEmail);
            return;
        }

        java.util.function.BiFunction<String, String, String> row = (label, val) ->
                "<tr><td style='padding:8px 0;color:#37474f;font-size:14px;border-bottom:1px solid #eef3ee;'>" + label + "</td>"
                + "<td style='padding:8px 0;color:#37474f;font-size:14px;text-align:right;border-bottom:1px solid #eef3ee;'>" + val + "</td></tr>";

        StringBuilder rows = new StringBuilder();
        rows.append(row.apply("Tiền phòng", money.apply(invoice.getRoomSubtotal())));
        if (invoice.getSpaSubtotal() != null && invoice.getSpaSubtotal().signum() > 0) {
            rows.append(row.apply("Dịch vụ Spa", money.apply(invoice.getSpaSubtotal())));
        }
        if (invoice.getFoodSubtotal() != null && invoice.getFoodSubtotal().signum() > 0) {
            rows.append(row.apply("Ẩm thực (F&B)", money.apply(invoice.getFoodSubtotal())));
        }
        rows.append(row.apply("Thuế & phí dịch vụ (10%)", money.apply(invoice.getTaxAndFees())));
        if (invoice.getDepositAmount() != null && invoice.getDepositAmount().signum() > 0) {
            rows.append(row.apply("Đã đặt cọc", "- " + money.apply(invoice.getDepositAmount())));
        }

        String bodyContent =
            "<p style='margin:0 0 20px;color:#37474f;font-size:15px;line-height:1.6;'>"
                + "Xin chào <strong>" + guestName + "</strong>,<br/><br/>"
                + "Cảm ơn quý khách đã sử dụng dịch vụ tại Ngũ Sơn Resort & Spa. "
                + "Thanh toán của quý khách đã hoàn tất. Dưới đây là hóa đơn chi tiết:</p>"
            + "<div style='background-color:#f9f9f9;border-left:4px solid #2d5a27;padding:15px;margin:20px 0;font-size:14px;'>"
                + "<p style='margin:5px 0;'><strong>Mã hóa đơn:</strong> " + invoiceCode + "</p>"
                + "<p style='margin:5px 0;'><strong>Phòng:</strong> " + roomNumber + "</p>"
                + "<p style='margin:5px 0;'><strong>Nhận phòng:</strong> " + checkInStr + "</p>"
                + "<p style='margin:5px 0;'><strong>Trả phòng:</strong> " + checkOutStr + "</p>"
                + "<p style='margin:5px 0;'><strong>Phương thức thanh toán:</strong> " + paymentMethod + "</p>"
                + "<p style='margin:5px 0;'><strong>Thời gian thanh toán:</strong> " + paymentTimeStr + "</p>"
            + "</div>"
            + "<table width='100%' cellpadding='0' cellspacing='0' style='margin:8px 0;'>"
                + rows
                + "<tr><td style='padding:14px 0 0;color:#1b5e20;font-size:16px;font-weight:700;'>Tổng thanh toán</td>"
                + "<td style='padding:14px 0 0;color:#1b5e20;font-size:18px;font-weight:800;text-align:right;'>"
                + money.apply(invoice.getFinalAmount()) + "</td></tr>"
            + "</table>"
            + "<div style='text-align:center;margin:28px 0 8px;'>"
                + "<span style='display:inline-block;background:#e8f5e9;color:#1b5e20;border:1px solid #66bb6a;border-radius:999px;padding:8px 22px;font-size:13px;font-weight:700;letter-spacing:1px;'>ĐÃ THANH TOÁN</span>"
            + "</div>";

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail, fromName);
            helper.setTo(toEmail);
            helper.setSubject("Hóa đơn thanh toán " + invoiceCode + " - Ngũ Sơn Resort & Spa");

            String htmlText = """
                <!DOCTYPE html>
                <html lang="vi">
                <head>
                  <meta charset="UTF-8"/>
                  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
                </head>
                <body style="margin:0;padding:0;background-color:#f0f4f0;font-family:'Segoe UI',Arial,sans-serif;">
                  <table width="100%%" cellpadding="0" cellspacing="0" style="background-color:#f0f4f0;padding:40px 20px;">
                    <tr>
                      <td align="center">
                        <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
                          <tr>
                            <td style="background:linear-gradient(135deg,#2d5a27,#4a7c3f);padding:40px 40px 30px;text-align:center;">
                              <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:700;letter-spacing:1px;">Ngũ Sơn Resort &amp; Spa</h1>
                              <p style="margin:8px 0 0;color:#c8e6c9;font-size:14px;">Hóa đơn thanh toán</p>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding:40px;">
                              %s
                              <hr style="border:none;border-top:1px solid #e8f5e9;margin:24px 0;"/>
                              <p style="margin:0;color:#90a4ae;font-size:12px;text-align:center;line-height:1.6;">
                                Email này được gửi tự động, vui lòng không trả lời.<br/>
                                &copy; 2025 Ngũ Sơn Resort &amp; Spa. Bảo lưu mọi quyền.
                              </p>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
                </body>
                </html>
                """.formatted(bodyContent);

            helper.setText(htmlText, true);

            // Attach the PDF invoice (with red stamp & signature) when it can be generated
            try {
                byte[] pdf = invoicePdfService.generateInvoicePdf(invoice);
                if (pdf != null && pdf.length > 0) {
                    helper.addAttachment(
                        "HoaDon-" + invoiceCode.replace("#", "") + ".pdf",
                        new org.springframework.core.io.ByteArrayResource(pdf),
                        "application/pdf");
                } else {
                    log.warn("[Invoice Email] PDF generation returned empty for {}", invoiceCode);
                }
            } catch (Exception attEx) {
                log.error("[Invoice Email] Failed to attach PDF: {}", attEx.getMessage());
            }

            mailSender.send(message);
            log.info("Invoice email sent successfully to: {} for invoice {}", toEmail, invoiceCode);

        } catch (Exception e) {
            log.error("Failed to send invoice email to {}: {}", toEmail, e.getMessage());
        }
    }

    @Override
    public void sendShiftRosterNotificationEmail(String toEmail, String employeeName, String date, String shiftTime, String role, String department) {
        log.info("[EMAIL] Sending shift roster email to {} for shift on {}", toEmail, date);
        if (toEmail != null && (toEmail.toLowerCase().endsWith("@nguson.com") || toEmail.toLowerCase().endsWith("@nguson.vn"))) {
            log.info("[MOCK EMAIL] Shift Roster update for {} on {} ({}): {}. Simulated sending.", employeeName, date, department, shiftTime);
            return;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail, fromName);
            helper.setTo(toEmail);
            helper.setSubject("Lịch làm việc ca trực mới - Ngũ Sơn Resort & Spa");

            String htmlText = """
                <html>
                <body style="font-family: Arial, sans-serif; background-color: #f7f9f7; margin: 0; padding: 20px;">
                    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e8f0e8; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
                        <div style="background: linear-gradient(135deg, #2d5a27, #4a7c3f); padding: 30px; text-align: center; color: #ffffff;">
                            <h1 style="margin: 0; font-size: 22px;">Thông Báo Lịch Trực Mới</h1>
                            <p style="margin: 5px 0 0; color: #e8f5e9; font-size: 14px;">Ngũ Sơn Resort & Spa</p>
                        </div>
                        <div style="padding: 30px; color: #333333; line-height: 1.6;">
                            <p>Xin chào <strong>%s</strong>,</p>
                            <p>Hệ thống vừa cập nhật ca trực mới của bạn tại resort. Chi tiết lịch làm việc:</p>
                            <table style="width: 100%%; border-collapse: collapse; margin: 20px 0; font-size: 14px;">
                                <tr>
                                    <td style="padding: 10px; border-bottom: 1px solid #f1f5f1; font-weight: bold; width: 120px;">Ngày trực:</td>
                                    <td style="padding: 10px; border-bottom: 1px solid #f1f5f1;">%s</td>
                                </tr>
                                <tr>
                                    <td style="padding: 10px; border-bottom: 1px solid #f1f5f1; font-weight: bold;">Ca làm việc:</td>
                                    <td style="padding: 10px; border-bottom: 1px solid #f1f5f1;">%s</td>
                                </tr>
                                <tr>
                                    <td style="padding: 10px; border-bottom: 1px solid #f1f5f1; font-weight: bold;">Vai trò:</td>
                                    <td style="padding: 10px; border-bottom: 1px solid #f1f5f1;">%s</td>
                                </tr>
                                <tr>
                                    <td style="padding: 10px; border-bottom: 1px solid #f1f5f1; font-weight: bold;">Bộ phận:</td>
                                    <td style="padding: 10px; border-bottom: 1px solid #f1f5f1;">%s</td>
                                </tr>
                            </table>
                            <p>Vui lòng có mặt đúng giờ và thực hiện điểm danh (Clock-in) trên hệ thống khi vào ca.</p>
                            <p style="margin-top: 30px; font-size: 13px; color: #666666;">Trân trọng,<br/>Ban Quản Trị Ngũ Sơn Resort & Spa</p>
                        </div>
                        <div style="background-color: #f7f9f7; padding: 20px; text-align: center; font-size: 11px; color: #999999; border-top: 1px solid #e8f0e8;">
                            Email này được gửi tự động từ hệ thống NSRMS. Vui lòng không trả lời trực tiếp email này.
                        </div>
                    </div>
                </body>
                </html>
                """.formatted(employeeName, date, shiftTime, role, department);

            helper.setText(htmlText, true);
            mailSender.send(message);
            log.info("Shift Roster email notification sent to {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send shift roster email to {}: {}", toEmail, e.getMessage());
        }
    }

    @Override
    public void sendSwapNotificationEmail(String toEmail, String senderName, String receiverName, String date, String shiftTime, String status) {
        log.info("[EMAIL] Sending shift swap email to {} for swap on {} status {}", toEmail, date, status);
        if (toEmail != null && (toEmail.toLowerCase().endsWith("@nguson.com") || toEmail.toLowerCase().endsWith("@nguson.vn"))) {
            log.info("[MOCK EMAIL] Shift Swap notification for {} and {} on {} ({}): Status {}. Simulated sending.", senderName, receiverName, date, shiftTime, status);
            return;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail, fromName);
            helper.setTo(toEmail);
            
            String subject = "Cập nhật yêu cầu đổi ca trực - Ngũ Sơn Resort & Spa";
            helper.setSubject(subject);

            String statusLabel = "Đã được phê duyệt";
            String statusColor = "#2d5a27";
            if ("Rejected".equalsIgnoreCase(status) || "Từ chối".equalsIgnoreCase(status)) {
                statusLabel = "Bị từ chối";
                statusColor = "#c62828";
            }

            String htmlText = """
                <html>
                <body style="font-family: Arial, sans-serif; background-color: #f7f9f7; margin: 0; padding: 20px;">
                    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e8f0e8; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
                        <div style="background: linear-gradient(135deg, #2d5a27, #4a7c3f); padding: 30px; text-align: center; color: #ffffff;">
                            <h1 style="margin: 0; font-size: 22px;">Cập Nhật Đổi Ca Trực</h1>
                            <p style="margin: 5px 0 0; color: #e8f5e9; font-size: 14px;">Ngũ Sơn Resort & Spa</p>
                        </div>
                        <div style="padding: 30px; color: #333333; line-height: 1.6;">
                            <p>Kính gửi nhân sự,</p>
                            <p>Yêu cầu đổi ca làm việc của bạn đã được quản lý phê duyệt xử lý.</p>
                            <table style="width: 100%%; border-collapse: collapse; margin: 20px 0; font-size: 14px;">
                                <tr>
                                    <td style="padding: 10px; border-bottom: 1px solid #f1f5f1; font-weight: bold; width: 150px;">Nhân viên xin đổi:</td>
                                    <td style="padding: 10px; border-bottom: 1px solid #f1f5f1;">%s</td>
                                </tr>
                                <tr>
                                    <td style="padding: 10px; border-bottom: 1px solid #f1f5f1; font-weight: bold;">Nhận ca/Đổi cùng:</td>
                                    <td style="padding: 10px; border-bottom: 1px solid #f1f5f1;">%s</td>
                                </tr>
                                <tr>
                                    <td style="padding: 10px; border-bottom: 1px solid #f1f5f1; font-weight: bold;">Ngày trực:</td>
                                    <td style="padding: 10px; border-bottom: 1px solid #f1f5f1;">%s</td>
                                </tr>
                                <tr>
                                    <td style="padding: 10px; border-bottom: 1px solid #f1f5f1; font-weight: bold;">Ca trực gốc:</td>
                                    <td style="padding: 10px; border-bottom: 1px solid #f1f5f1;">%s</td>
                                </tr>
                                <tr>
                                    <td style="padding: 10px; border-bottom: 1px solid #f1f5f1; font-weight: bold;">Trạng thái quyết định:</td>
                                    <td style="padding: 10px; border-bottom: 1px solid #f1f5f1; font-weight: bold; color: %s;">%s</td>
                                </tr>
                            </table>
                            <p>Vui lòng kiểm tra lại bảng phân công ca trực tuần này trên hệ thống để phối hợp làm việc.</p>
                            <p style="margin-top: 30px; font-size: 13px; color: #666666;">Trân trọng,<br/>Ban Quản Trị Ngũ Sơn Resort & Spa</p>
                        </div>
                        <div style="background-color: #f7f9f7; padding: 20px; text-align: center; font-size: 11px; color: #999999; border-top: 1px solid #e8f0e8;">
                            Email này được gửi tự động từ hệ thống NSRMS. Vui lòng không trả lời trực tiếp email này.
                        </div>
                    </div>
                </body>
                </html>
                """.formatted(senderName, receiverName, date, shiftTime, statusColor, statusLabel);

            helper.setText(htmlText, true);
            mailSender.send(message);
            log.info("Shift Swap email notification sent to {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send shift swap email to {}: {}", toEmail, e.getMessage());
        }
    }

    @Override
    public void sendWeeklyShiftRosterEmail(String toEmail, String employeeName, String startDate, String endDate, java.util.List<fu.se.smms.entity.Shift> shifts) {
        log.info("[EMAIL] Sending weekly shift roster email to {} for period {} to {}", toEmail, startDate, endDate);
        if (toEmail != null && (toEmail.toLowerCase().endsWith("@nguson.com") || toEmail.toLowerCase().endsWith("@nguson.vn"))) {
            log.info("[MOCK EMAIL] Weekly Shift Roster for {} ({} to {}): {} shifts. Simulated sending.", employeeName, startDate, endDate, shifts.size());
            return;
        }

        StringBuilder rows = new StringBuilder();
        for (fu.se.smms.entity.Shift s : shifts) {
            rows.append("""
                <tr>
                    <td style="padding: 12px; border-bottom: 1px solid #e8f0e8; font-weight: bold; color: #2d5a27;">%s</td>
                    <td style="padding: 12px; border-bottom: 1px solid #e8f0e8;">%s</td>
                    <td style="padding: 12px; border-bottom: 1px solid #e8f0e8;">%s</td>
                    <td style="padding: 12px; border-bottom: 1px solid #e8f0e8; color: #666666;">%s</td>
                </tr>
                """.formatted(s.getWorkDate(), s.getTime(), s.getRole(), s.getDepartment()));
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail, fromName);
            helper.setTo(toEmail);
            helper.setSubject("Lịch làm việc tuần mới (" + startDate + " đến " + endDate + ") - Ngũ Sơn Resort & Spa");

            String htmlText = """
                <html>
                <body style="font-family: 'Segoe UI', Arial, sans-serif; background-color: #f7f9f7; margin: 0; padding: 20px;">
                    <div style="max-width: 650px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e8f0e8; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.06);">
                        <div style="background: linear-gradient(135deg, #2d5a27, #4a7c3f); padding: 35px 30px; text-align: center; color: #ffffff;">
                            <h1 style="margin: 0; font-size: 24px; font-weight: 700; letter-spacing: 0.5px;">Tổng Hợp Lịch Làm Việc Tuần</h1>
                            <p style="margin: 8px 0 0; color: #c8e6c9; font-size: 15px; font-weight: 500;">%s đến %s</p>
                        </div>
                        <div style="padding: 30px 40px; color: #333333; line-height: 1.6;">
                            <p style="font-size: 16px; margin-bottom: 20px;">Xin chào <strong>%s</strong>,</p>
                            <p style="margin-bottom: 25px;">Ban Quản lý xin gửi tới bạn bảng tổng hợp lịch phân ca làm việc trong tuần tới. Vui lòng kiểm tra chi tiết dưới đây:</p>
                            
                            <table style="width: 100%%; border-collapse: collapse; margin: 20px 0; font-size: 13.5px; border: 1px solid #e8f0e8; text-align: left;">
                                <thead>
                                    <tr style="background-color: #f0f4f0; color: #2d5a27; font-weight: bold;">
                                        <th style="padding: 12px; border-bottom: 2px solid #2d5a27;">Ngày trực</th>
                                        <th style="padding: 12px; border-bottom: 2px solid #2d5a27;">Ca làm việc</th>
                                        <th style="padding: 12px; border-bottom: 2px solid #2d5a27;">Vai trò</th>
                                        <th style="padding: 12px; border-bottom: 2px solid #2d5a27;">Bộ phận</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    %s
                                </tbody>
                            </table>
                            
                            <div style="background-color: #f9fbf9; border-left: 4px solid #2d5a27; padding: 15px; margin: 25px 0; font-size: 13px; color: #4e6e4e;">
                                💡 <strong>Lưu ý:</strong> Vui lòng có mặt trước giờ bắt đầu ca trực ít nhất 10 phút và thực hiện điểm danh (Clock-in) trên ứng dụng nội bộ khi vào ca. Nếu có nhu cầu đổi ca, hãy gửi yêu cầu trước ít nhất 24 giờ.
                            </div>
                            
                            <p style="margin-top: 35px; font-size: 14px; color: #555555; border-top: 1px solid #eeeeee; padding-top: 20px;">Trân trọng,<br/><strong>Ban Nhân Sự Ngũ Sơn Resort & Spa</strong></p>
                        </div>
                        <div style="background-color: #f7f9f7; padding: 20px; text-align: center; font-size: 11px; color: #999999; border-top: 1px solid #e8f0e8;">
                            Email này được gửi tự động từ hệ thống quản lý nhân sự NSRMS. Vui lòng không trả lời trực tiếp email này.
                        </div>
                    </div>
                </body>
                </html>
                """.formatted(startDate, endDate, employeeName, rows.toString());

            helper.setText(htmlText, true);
            mailSender.send(message);
            log.info("Weekly Shift Roster email notification sent to {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send weekly shift roster email to {}: {}", toEmail, e.getMessage());
        }
    }

    @Override
    public void sendRefundConfirmationEmail(String toEmail, String guestName, Integer invoiceId, Integer bookingId, BigDecimal refundAmount) {
        if (toEmail == null || toEmail.isBlank()) return;
        String formattedAmount = String.format("%,.0f ₫", refundAmount != null ? refundAmount : BigDecimal.ZERO);
        String subject = "Thông báo hoàn tiền thủ tục hủy đơn - Ngũ Sơn Resort & Spa";
        String htmlContent = """
            <!DOCTYPE html>
            <html lang="vi">
            <head><meta charset="UTF-8"/></head>
            <body style="margin:0;padding:0;background-color:#f0f4f0;font-family:'Segoe UI',Arial,sans-serif;">
              <table width="100%%" cellpadding="0" cellspacing="0" style="background-color:#f0f4f0;padding:40px 20px;">
                <tr>
                  <td align="center">
                    <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
                      <tr>
                        <td style="background:linear-gradient(135deg,#1b4332,#2d6a4f);padding:40px 40px 30px;text-align:center;">
                          <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:700;">🌿 Ngũ Sơn Resort & Spa</h1>
                          <p style="margin:8px 0 0;color:#d8f3dc;font-size:14px;">Xác Nhận Hoàn Tiền Thủ Tục Hủy</p>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:40px;">
                          <p style="margin:0 0 20px;color:#37474f;font-size:15px;line-height:1.6;">
                            Kính gửi <strong>%s</strong>,<br/><br/>
                            Ngũ Sơn Resort xin thông báo: Bộ phận Kế toán đã hoàn tất thủ tục chuyển khoản hoàn tiền cho hóa đơn <strong>#NS-%d</strong> (Mã đặt phòng <strong>#BK-%d</strong>).
                          </p>
                          <div style="background-color:#e8f5e9; border-left:4px solid #2d6a4f; padding:18px; margin:20px 0; font-size:14px; border-radius:4px;">
                            <p style="margin: 5px 0;"><strong>Mã hóa đơn:</strong> #NS-%d</p>
                            <p style="margin: 5px 0;"><strong>Mã đặt phòng:</strong> #BK-%d</p>
                            <p style="margin: 5px 0; color:#1b4332; font-size:16px;"><strong>Số tiền hoàn trả:</strong> <span style="font-weight:bold; color:#2d6a4f;">%s</span></p>
                            <p style="margin: 5px 0;"><strong>Trạng thái:</strong> <span style="color:#2d6a4f; font-weight:bold;">ĐÃ HOÀN TIỀN THÀNH CÔNG</span></p>
                          </div>
                          <p style="margin:20px 0 0;color:#546e7a;font-size:13px;line-height:1.5;font-style:italic;">
                            * Tiền đã được chuyển khoản theo thông tin của quý khách. Quý khách vui lòng kiểm tra tài khoản ngân hàng. Cảm ơn quý khách đã tin tưởng Ngũ Sơn Resort!
                          </p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </body>
            </html>
            """.formatted(
                guestName != null ? guestName : "Quý khách",
                invoiceId, bookingId != null ? bookingId : 0,
                invoiceId, bookingId != null ? bookingId : 0,
                formattedAmount
            );

        try {
            String content = String.format("[REFUND EMAIL] To: %s | Invoice: #NS-%d | Amount: %s%n",
                toEmail, invoiceId, formattedAmount);
            java.nio.file.Files.writeString(
                java.nio.file.Path.of("./dev-otp.txt"), 
                content, 
                java.nio.file.StandardOpenOption.CREATE, 
                java.nio.file.StandardOpenOption.APPEND
            );
        } catch (Exception ignored) {}

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, fromName);
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);
            mailSender.send(message);
            log.info("[EMAIL] Refund confirmation email sent to {}", toEmail);
        } catch (Exception e) {
            log.error("[EMAIL ERROR] Failed to send refund confirmation email to {}: {}", toEmail, e.getMessage());
        }
    }
}
