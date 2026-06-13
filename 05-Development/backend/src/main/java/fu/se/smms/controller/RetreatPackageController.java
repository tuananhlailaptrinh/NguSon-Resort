package fu.se.smms.controller;

import fu.se.smms.dto.RetreatPackageDTO;
import fu.se.smms.service.RetreatPackageService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/packages")
public class RetreatPackageController {

    private final RetreatPackageService retreatPackageService;

    public RetreatPackageController(RetreatPackageService retreatPackageService) {
        this.retreatPackageService = retreatPackageService;
    }

    @GetMapping
    public ResponseEntity<List<RetreatPackageDTO>> getPackages(@RequestParam(required = false) String goal) {
        if (goal != null && !goal.trim().isEmpty()) {
            return ResponseEntity.ok(retreatPackageService.getPackagesByGoal(goal));
        }
        return ResponseEntity.ok(retreatPackageService.getAllPackages());
    }

    @GetMapping("/{id}")
    public ResponseEntity<RetreatPackageDTO> getPackageById(@PathVariable Integer id) {
        RetreatPackageDTO packageDTO = retreatPackageService.getPackageById(id);
        if (packageDTO == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(packageDTO);
    }

    @PostMapping
    public ResponseEntity<RetreatPackageDTO> createPackage(@RequestBody RetreatPackageDTO packageDTO) {
        return ResponseEntity.ok(retreatPackageService.createPackage(packageDTO));
    }
}
