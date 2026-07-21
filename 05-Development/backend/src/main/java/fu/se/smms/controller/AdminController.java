package fu.se.smms.controller;

import fu.se.smms.dto.*;
import fu.se.smms.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * UC03 – Admin Account Management Controller.
 * All endpoints require ADMIN role.
 */
@RestController
@RequestMapping("/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired
    private UserService userService;

    /**
     * Get all staff/non-guest accounts for Admin management table.
     * GET /api/admin/users
     */
    @GetMapping("/users")
    public ResponseEntity<List<UserProfileDTO>> getAllStaffUsers() {
        return ResponseEntity.ok(userService.getAllStaffUsers());
    }

    /**
     * Create a new staff account with a specific role.
     * POST /api/admin/users
     * Body: { email, password, fullName, phone, idPassport, role }
     */
    @PostMapping("/users")
    public ResponseEntity<?> createStaffAccount(
            @Valid @RequestBody SignUpRequest request,
            @RequestParam(defaultValue = "STAFF") String role) {
        try {
            UserProfileDTO created = userService.createStaffAccount(request, role);
            return ResponseEntity.ok(created);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * Update a user's role and/or status.
     * PUT /api/admin/users/{userId}
     * Body: { role, status }
     */
    @PutMapping("/users/{userId}")
    public ResponseEntity<?> updateUserRoleAndStatus(
            @PathVariable Integer userId,
            @RequestBody AdminUpdateUserRequest request) {
        try {
            UserProfileDTO updated = userService.updateUserRoleAndStatus(
                    userId, request.getRole(), request.getStatus(), request.getSpecialty());
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * Delete (deactivate) a staff account.
     * DELETE /api/admin/users/{userId}
     */
    @DeleteMapping("/users/{userId}")
    public ResponseEntity<?> deleteUser(@PathVariable Integer userId) {
        try {
            userService.deleteUser(userId);
            return ResponseEntity.ok(Map.of("message", "Tài khoản đã được xóa thành công."));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @Autowired
    private fu.se.smms.repository.RoomBookingRepository roomBookingRepository;
    @Autowired
    private fu.se.smms.repository.InvoiceRepository invoiceRepository;
    @Autowired
    private fu.se.smms.service.EmailService emailService;

    /**
     * Admin confirms manual refund bank transfer and sends confirmation email to guest.
     * POST /api/admin/confirm-refund
     */
    @PostMapping("/confirm-refund")
    public ResponseEntity<?> confirmRefund(@RequestBody Map<String, Object> payload) {
        try {
            Integer bookingId = payload.get("bookingId") != null ? Integer.parseInt(payload.get("bookingId").toString()) : null;
            Integer invoiceId = payload.get("invoiceId") != null ? Integer.parseInt(payload.get("invoiceId").toString()) : null;
            String itemType = payload.get("itemType") != null ? payload.get("itemType").toString() : "Dịch vụ đặt phòng nghỉ dưỡng";

            fu.se.smms.entity.RoomBooking booking = null;
            if (bookingId != null) {
                booking = roomBookingRepository.findById(bookingId).orElse(null);
            } else if (invoiceId != null) {
                fu.se.smms.entity.Invoice inv = invoiceRepository.findById(invoiceId).orElse(null);
                if (inv != null) booking = inv.getRoomBooking();
            }

            if (booking == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "Không tìm thấy đơn hàng cần xác nhận hoàn tiền."));
            }

            String currentReason = booking.getCancellationReason() != null ? booking.getCancellationReason() : "";
            if (!currentReason.contains("[ĐÃ HOÀN TIỀN CHUYỂN KHOẢN]")) {
                String timestamp = java.time.LocalDateTime.now().format(java.time.format.DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy"));
                booking.setCancellationReason(currentReason + " [ĐÃ HOÀN TIỀN CHUYỂN KHOẢN lúc " + timestamp + "]");
                roomBookingRepository.save(booking);
            }

            // Trigger email send
            String email = booking.getUser() != null ? booking.getUser().getEmail() : null;
            String guestName = booking.getUser() != null ? booking.getUser().getFullName() : "Quý khách";
            java.math.BigDecimal refundAmt = booking.getRefundAmount() != null ? booking.getRefundAmount() : java.math.BigDecimal.ZERO;

            if (email != null && !email.isBlank()) {
                emailService.sendRefundConfirmationEmail(
                    email, 
                    guestName, 
                    itemType, 
                    refundAmt, 
                    currentReason
                );
            }

            return ResponseEntity.ok(Map.of("message", "Đã xác nhận chuyển khoản thành công và tự động gửi email cho khách hàng!"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}
