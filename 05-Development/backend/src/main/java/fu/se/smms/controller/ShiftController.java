package fu.se.smms.controller;

import fu.se.smms.entity.Shift;
import fu.se.smms.entity.ShiftPreference;
import fu.se.smms.entity.SwapRequest;
import fu.se.smms.entity.User;
import fu.se.smms.repository.UserRepository;
import fu.se.smms.service.ShiftService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/shifts")
public class ShiftController {

    private final ShiftService shiftService;
    private final UserRepository userRepository;

    public ShiftController(ShiftService shiftService, UserRepository userRepository) {
        this.shiftService = shiftService;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<Shift>> getAllShifts(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        return ResponseEntity.ok(shiftService.getAllShifts(startDate, endDate));
    }

    @PostMapping("/generate")
    public ResponseEntity<List<Shift>> generateWeeklyRoster(
            @RequestParam String startDate,
            @RequestParam String endDate) {
        return ResponseEntity.ok(shiftService.generateWeeklyRoster(startDate, endDate));
    }

    @PostMapping("/publish")
    public ResponseEntity<Void> publishRoster(
            @RequestParam String startDate,
            @RequestParam String endDate) {
        shiftService.publishRoster(startDate, endDate);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/preferences")
    public ResponseEntity<ShiftPreference> getShiftPreference(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        Optional<User> userOpt = userRepository.findByEmail(principal.getName());
        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        return shiftService.getPreference(userOpt.get().getFullName())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.ok(new ShiftPreference()));
    }

    @PostMapping("/preferences")
    public ResponseEntity<ShiftPreference> saveShiftPreference(
            Principal principal,
            @RequestBody ShiftPreference preferenceDto) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        Optional<User> userOpt = userRepository.findByEmail(principal.getName());
        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        ShiftPreference saved = shiftService.savePreference(
                userOpt.get().getFullName(),
                preferenceDto.getPreferredShifts(),
                preferenceDto.getUnavailableDates()
        );
        return ResponseEntity.ok(saved);
    }

    @PostMapping("/swap-requests/{id}/approve")
    public ResponseEntity<SwapRequest> approveSwapRequest(@PathVariable Integer id) {
        try {
            return ResponseEntity.ok(shiftService.approveSwapRequest(id));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/swap-requests/{id}/reject")
    public ResponseEntity<SwapRequest> rejectSwapRequest(@PathVariable Integer id) {
        try {
            return ResponseEntity.ok(shiftService.rejectSwapRequest(id));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Shift> updateShiftStatus(
            @PathVariable Integer id,
            @RequestParam String status) {
        try {
            return ResponseEntity.ok(shiftService.updateShiftStatus(id, status));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/clock-in-by-name")
    public ResponseEntity<Shift> clockInByName(
            @RequestParam String name,
            @RequestParam String status,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String department) {
        return ResponseEntity.ok(shiftService.clockInByName(name, status, role, department));
    }

    @PostMapping
    public ResponseEntity<Shift> createShift(@RequestBody Shift shift) {
        return ResponseEntity.ok(shiftService.createShift(shift));
    }
}
