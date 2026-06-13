package fu.se.smms.service.impl;

import fu.se.smms.dto.RetreatPackageDTO;
import fu.se.smms.entity.RetreatPackage;
import fu.se.smms.repository.RetreatPackageRepository;
import fu.se.smms.service.RetreatPackageService;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class RetreatPackageServiceImpl implements RetreatPackageService {

    private final RetreatPackageRepository retreatPackageRepository;

    public RetreatPackageServiceImpl(RetreatPackageRepository retreatPackageRepository) {
        this.retreatPackageRepository = retreatPackageRepository;
    }

    @Override
    public List<RetreatPackageDTO> getAllPackages() {
        return retreatPackageRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<RetreatPackageDTO> getPackagesByGoal(String goal) {
        return retreatPackageRepository.findByGoal(goal).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public RetreatPackageDTO getPackageById(Integer id) {
        return retreatPackageRepository.findById(id)
                .map(this::convertToDTO)
                .orElse(null);
    }

    @Override
    public RetreatPackageDTO createPackage(RetreatPackageDTO dto) {
        RetreatPackage entity = convertToEntity(dto);
        RetreatPackage savedEntity = retreatPackageRepository.save(entity);
        return convertToDTO(savedEntity);
    }

    private RetreatPackageDTO convertToDTO(RetreatPackage entity) {
        if (entity == null) {
            return null;
        }
        return RetreatPackageDTO.builder()
                .id(entity.getPackageId())
                .packageId(entity.getPackageId())
                .name(entity.getPackageName())
                .description(entity.getDescription())
                .basePrice(entity.getBasePrice())
                .price(entity.getBasePrice())
                .duration(entity.getDuration())
                .durationDays(entity.getDurationDays())
                .goal(entity.getGoal())
                .image(entity.getImageUrl())
                .highlights(entity.getHighlights())
                .features(entity.getFeatures())
                .build();
    }

    private RetreatPackage convertToEntity(RetreatPackageDTO dto) {
        if (dto == null) {
            return null;
        }
        RetreatPackage entity = RetreatPackage.builder()
                .packageId(dto.getId())
                .packageName(dto.getName())
                .description(dto.getDescription())
                .basePrice(dto.getBasePrice())
                .goal(dto.getGoal())
                .imageUrl(dto.getImage())
                .highlights(dto.getHighlights())
                .features(dto.getFeatures())
                .build();
        entity.setDuration(dto.getDuration() != null ? dto.getDuration() : (dto.getDurationDays() != null ? dto.getDurationDays() + " days" : null));
        return entity;
    }
}
