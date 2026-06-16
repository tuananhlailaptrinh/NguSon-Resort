package fu.se.smms.controller;

import fu.se.smms.dto.SpaServiceDTO;
import fu.se.smms.repository.SpaServiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/spa-services")
@RequiredArgsConstructor
public class SpaServiceController {

    private final SpaServiceRepository spaServiceRepository;

    @GetMapping
    public ResponseEntity<List<SpaServiceDTO>> listSpaServices() {
        List<SpaServiceDTO> services = spaServiceRepository.findAll().stream()
                .map(s -> SpaServiceDTO.builder()
                        .spaId(s.getSpaId())
                        .serviceName(s.getServiceName())
                        .description(s.getDescription())
                        .price(s.getPrice())
                        .durationMinutes(s.getDurationMinutes())
                        .build())
                .collect(Collectors.toList());
        return ResponseEntity.ok(services);
    }
}
