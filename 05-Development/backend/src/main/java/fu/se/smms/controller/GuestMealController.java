package fu.se.smms.controller;

import fu.se.smms.dto.MealPreselectionDTO;
import fu.se.smms.entity.User;
import fu.se.smms.repository.UserRepository;
import fu.se.smms.service.GuestMealService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.Map;

@RestController
@RequestMapping("/guest")
public class GuestMealController {

    private final GuestMealService guestMealService;
    private final UserRepository userRepository;

    public GuestMealController(GuestMealService guestMealService, UserRepository userRepository) {
        this.guestMealService = guestMealService;
        this.userRepository = userRepository;
    }

    /**
     * Retrieve guest details, active booking, and health profile status.
     */
    @GetMapping("/profile")
    public ResponseEntity<?> getGuestProfile(@RequestParam String email, Authentication authentication) {
        try {
            String authenticatedEmail = authentication.getName();
            boolean isStaffOrAdmin = authentication.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .anyMatch(role -> role.equals("ROLE_ADMIN") || role.equals("ROLE_MANAGER") || role.equals("ROLE_RECEPTIONIST") || role.equals("ROLE_STAFF"));

            if (!isStaffOrAdmin && !email.equalsIgnoreCase(authenticatedEmail)) {
                return ResponseEntity.status(403).body("Access Denied: You cannot access another user's profile.");
            }

            return ResponseEntity.ok(guestMealService.getGuestProfile(email));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(e.getMessage());
        }
    }

    /**
     * Guest signs explicit consent for personal sensitive data processing.
     */
    @PostMapping("/consent")
    public ResponseEntity<?> updateConsent(@RequestParam Integer userId, @RequestParam Boolean consent, Authentication authentication) {
        try {
            String email = authentication.getName();
            boolean isStaffOrAdmin = authentication.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .anyMatch(role -> role.equals("ROLE_ADMIN") || role.equals("ROLE_MANAGER") || role.equals("ROLE_RECEPTIONIST") || role.equals("ROLE_STAFF"));

            return ResponseEntity.ok(guestMealService.updateConsent(userId, consent, email, isStaffOrAdmin));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(e.getMessage());
        }
    }

    /**
     * Retrieve food menu with automatic warning indicator flags based on the user's allergy profile.
     */
    @GetMapping("/menu")
    public ResponseEntity<?> getFilteredMenu(@RequestParam(required = false) Integer userId, Authentication authentication) {
        String email = authentication.getName();
        boolean isStaffOrAdmin = authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(role -> role.equals("ROLE_ADMIN") || role.equals("ROLE_MANAGER") || role.equals("ROLE_RECEPTIONIST") || role.equals("ROLE_STAFF"));

        return ResponseEntity.ok(guestMealService.getFilteredMenu(userId, email, isStaffOrAdmin));
    }

    /**
     * Submit daily meal selections. Checks package food limits to apply pricing.
     */
    @PostMapping("/preselect-meals")
    public ResponseEntity<?> preselectMeals(@RequestBody MealPreselectionDTO dto, Authentication authentication) {
        try {
            String email = authentication.getName();
            boolean isStaffOrAdmin = authentication.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .anyMatch(role -> role.equals("ROLE_ADMIN") || role.equals("ROLE_MANAGER") || role.equals("ROLE_RECEPTIONIST") || role.equals("ROLE_STAFF"));

            if (!isStaffOrAdmin) {
                User user = userRepository.findById(dto.getUserId()).orElse(null);
                if (user == null || !email.equalsIgnoreCase(user.getEmail())) {
                    return ResponseEntity.status(403).body("Access Denied: You cannot preselect meals for another user.");
                }
            }

            return ResponseEntity.ok(guestMealService.preselectMeals(dto));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Chef role specific endpoint (Data Minimization compliance - UC20 / RBAC)
     */
    @GetMapping("/chef/allergies")
    public ResponseEntity<?> getChefAllergies() {
        return ResponseEntity.ok(guestMealService.getChefAllergies());
    }

    @PostMapping("/checkout")
    public ResponseEntity<?> checkout(@RequestBody Map<String, Object> payload) {
        return ResponseEntity.ok(Collections.singletonMap("success", true));
    }

    @PostMapping("/order-extra")
    public ResponseEntity<?> orderExtra(@RequestBody MealPreselectionDTO dto, Authentication authentication) {
        try {
            String email = authentication.getName();
            boolean isStaffOrAdmin = authentication.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .anyMatch(role -> role.equals("ROLE_ADMIN") || role.equals("ROLE_MANAGER") || role.equals("ROLE_RECEPTIONIST") || role.equals("ROLE_STAFF"));

            if (!isStaffOrAdmin) {
                User user = userRepository.findById(dto.getUserId()).orElse(null);
                if (user == null || !email.equalsIgnoreCase(user.getEmail())) {
                    return ResponseEntity.status(403).body("Access Denied: You cannot order meals for another user.");
                }
            }

            return ResponseEntity.ok(guestMealService.orderExtra(dto));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(e.getMessage());
        }
    }

    @PostMapping("/orders/{orderId}/cancel")
    public ResponseEntity<?> cancelFoodOrder(@PathVariable Integer orderId,
                                             @RequestBody Map<String, String> request) {
        try {
            String reason = request.get("reason");
            return ResponseEntity.ok(guestMealService.cancelFoodOrder(orderId, reason));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}
