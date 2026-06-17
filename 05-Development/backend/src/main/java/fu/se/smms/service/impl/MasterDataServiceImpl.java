package fu.se.smms.service.impl;

import fu.se.smms.dto.*;
import fu.se.smms.entity.RetreatPackage;
import fu.se.smms.entity.RoomType;
import fu.se.smms.entity.SpaService;
import fu.se.smms.repository.RetreatPackageRepository;
import fu.se.smms.repository.RoomTypeRepository;
import fu.se.smms.repository.SpaServiceRepository;
import fu.se.smms.service.MasterDataService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class MasterDataServiceImpl implements MasterDataService {

    @Autowired private SpaServiceRepository spaServiceRepository;
    @Autowired private RetreatPackageRepository retreatPackageRepository;
    @Autowired private RoomTypeRepository roomTypeRepository;

    // ========== SPA SERVICES ==========
    @Override @Transactional(readOnly = true)
    public List<SpaServiceDTO> getAllSpaServices() {
        return spaServiceRepository.findAll().stream().map(this::toSpaDTO).collect(Collectors.toList());
    }

    @Override @Transactional(readOnly = true)
    public List<SpaServiceDTO> getActiveSpaServices() {
        return spaServiceRepository.findByStatus("ACTIVE").stream().map(this::toSpaDTO).collect(Collectors.toList());
    }

    @Override @Transactional(readOnly = true)
    public SpaServiceDTO getSpaServiceById(Integer id) {
        return toSpaDTO(spaServiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Spa service not found with id: " + id)));
    }

    @Override
    public SpaServiceDTO createSpaService(SpaServiceDTO dto) {
        SpaService entity = new SpaService();
        entity.setName(dto.getName());
        entity.setDescription(dto.getDescription());
        entity.setCategory(dto.getCategory());
        entity.setDurationMinutes(dto.getDurationMinutes());
        entity.setPrice(dto.getPrice());
        entity.setStatus(dto.getStatus() != null ? dto.getStatus() : "ACTIVE");
        return toSpaDTO(spaServiceRepository.save(entity));
    }

    @Override
    public SpaServiceDTO updateSpaService(Integer id, SpaServiceDTO dto) {
        SpaService entity = spaServiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Spa service not found with id: " + id));
        entity.setName(dto.getName());
        entity.setDescription(dto.getDescription());
        entity.setCategory(dto.getCategory());
        entity.setDurationMinutes(dto.getDurationMinutes());
        entity.setPrice(dto.getPrice());
        if (dto.getStatus() != null) entity.setStatus(dto.getStatus());
        return toSpaDTO(spaServiceRepository.save(entity));
    }

    @Override
    public void deleteSpaService(Integer id) {
        if (!spaServiceRepository.existsById(id))
            throw new RuntimeException("Spa service not found with id: " + id);
        spaServiceRepository.deleteById(id);
    }

    // ========== RETREAT PACKAGES ==========
    @Override @Transactional(readOnly = true)
    public List<RetreatPackageDTO> getAllRetreatPackages() {
        return retreatPackageRepository.findAll().stream().map(this::toPackageDTO).collect(Collectors.toList());
    }

    @Override @Transactional(readOnly = true)
    public List<RetreatPackageDTO> getActiveRetreatPackages() {
        return retreatPackageRepository.findByStatus("ACTIVE").stream().map(this::toPackageDTO).collect(Collectors.toList());
    }

    @Override @Transactional(readOnly = true)
    public RetreatPackageDTO getRetreatPackageById(Integer id) {
        return toPackageDTO(retreatPackageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Retreat package not found with id: " + id)));
    }

    @Override @Transactional(readOnly = true)
    public List<RetreatPackageDTO> filterPackages(PackageFilterRequest filter) {
        String keyword    = (filter != null && StringUtils.hasText(filter.getKeyword()))
                            ? filter.getKeyword().trim().toLowerCase() : null;
        String healthGoal = (filter != null && StringUtils.hasText(filter.getHealthGoal()))
                            ? filter.getHealthGoal().toUpperCase().trim() : null;

        List<RetreatPackage> activeList = retreatPackageRepository.findByStatus("ACTIVE");

        return activeList.stream()
                .map(this::toPackageDTO)
                .filter(dto -> {
                    if (healthGoal != null && !healthGoal.equals(dto.getHealthGoal())) {
                        return false;
                    }
                    if (keyword != null) {
                        String name = dto.getName() != null ? dto.getName().toLowerCase() : "";
                        String desc = dto.getDescription() != null ? dto.getDescription().toLowerCase() : "";
                        if (!name.contains(keyword) && !desc.contains(keyword)) {
                            return false;
                        }
                    }
                    if (filter != null) {
                        if (filter.getMinPrice() != null && dto.getPrice() != null && dto.getPrice().compareTo(filter.getMinPrice()) < 0) {
                            return false;
                        }
                        if (filter.getMaxPrice() != null && dto.getPrice() != null && dto.getPrice().compareTo(filter.getMaxPrice()) > 0) {
                            return false;
                        }
                        if (filter.getMaxDurationDays() != null && dto.getDurationDays() != null && dto.getDurationDays() > filter.getMaxDurationDays()) {
                            return false;
                        }
                    }
                    return true;
                })
                .sorted((a, b) -> {
                    if (a.getPrice() == null) return 1;
                    if (b.getPrice() == null) return -1;
                    return a.getPrice().compareTo(b.getPrice());
                })
                .collect(Collectors.toList());
    }

    @Override
    public RetreatPackageDTO createRetreatPackage(RetreatPackageDTO dto) {
        RetreatPackage entity = new RetreatPackage();
        entity.setPackageName(dto.getName());
        entity.setDescription(dto.getDescription());
        entity.setDuration(dto.getDurationDays() != null ? dto.getDurationDays() + " days" : null);
        entity.setBasePrice(dto.getPrice());
        entity.setIncludes(dto.getIncludes());
        return toPackageDTO(retreatPackageRepository.save(entity));
    }

    @Override
    public RetreatPackageDTO updateRetreatPackage(Integer id, RetreatPackageDTO dto) {
        RetreatPackage entity = retreatPackageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Retreat package not found with id: " + id));
        entity.setPackageName(dto.getName());
        entity.setDescription(dto.getDescription());
        entity.setDuration(dto.getDurationDays() != null ? dto.getDurationDays() + " days" : null);
        entity.setBasePrice(dto.getPrice());
        if (dto.getIncludes() != null) entity.setIncludes(dto.getIncludes());
        return toPackageDTO(retreatPackageRepository.save(entity));
    }

    @Override
    public void deleteRetreatPackage(Integer id) {
        if (!retreatPackageRepository.existsById(id))
            throw new RuntimeException("Retreat package not found with id: " + id);
        retreatPackageRepository.deleteById(id);
    }

    // ========== ROOM TYPES ==========
    @Override @Transactional(readOnly = true)
    public List<RoomTypeDTO> getAllRoomTypes() {
        return roomTypeRepository.findAll().stream().map(this::toRoomTypeDTO).collect(Collectors.toList());
    }

    @Override @Transactional(readOnly = true)
    public RoomTypeDTO getRoomTypeById(Integer id) {
        return toRoomTypeDTO(roomTypeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Room type not found with id: " + id)));
    }

    @Override
    public RoomTypeDTO createRoomType(RoomTypeDTO dto) {
        RoomType entity = new RoomType();
        entity.setTypeName(dto.getTypeName());
        entity.setBasePrice(dto.getBasePricePerNight());
        entity.setCapacity(dto.getMaxOccupancy());
        return toRoomTypeDTO(roomTypeRepository.save(entity));
    }

    @Override
    public RoomTypeDTO updateRoomType(Integer id, RoomTypeDTO dto) {
        RoomType entity = roomTypeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Room type not found with id: " + id));
        entity.setTypeName(dto.getTypeName());
        entity.setBasePrice(dto.getBasePricePerNight());
        entity.setCapacity(dto.getMaxOccupancy());
        return toRoomTypeDTO(roomTypeRepository.save(entity));
    }

    @Override
    public void deleteRoomType(Integer id) {
        if (!roomTypeRepository.existsById(id))
            throw new RuntimeException("Room type not found with id: " + id);
        roomTypeRepository.deleteById(id);
    }

    // ========== Mapper Helpers ==========
    private SpaServiceDTO toSpaDTO(SpaService e) {
        SpaServiceDTO dto = new SpaServiceDTO();
        dto.setServiceId(e.getServiceId());
        dto.setName(e.getName());
        dto.setDescription(e.getDescription());
        dto.setCategory(e.getCategory());
        dto.setDurationMinutes(e.getDurationMinutes());
        dto.setPrice(e.getPrice());
        dto.setStatus(e.getStatus());
        return dto;
    }

    private RetreatPackageDTO toPackageDTO(RetreatPackage e) {
        RetreatPackageDTO dto = new RetreatPackageDTO();
        dto.setPackageId(e.getPackageId());
        dto.setId(e.getPackageId());
        dto.setName(e.getPackageName());
        dto.setDescription(e.getDescription());
        
        Integer durationDays = e.getDurationDays();
        if (durationDays == null && e.getDuration() != null) {
            String clean = e.getDuration().replaceAll("[^\\d]", "");
            if (!clean.isEmpty()) {
                try {
                    durationDays = Integer.parseInt(clean);
                } catch (Exception ex) {}
            }
        }
        dto.setDurationDays(durationDays != null ? durationDays : 1);
        dto.setDuration(e.getDuration());
        dto.setPrice(e.getBasePrice());
        dto.setBasePrice(e.getBasePrice());
        
        String includes = e.getIncludes();
        if (includes == null && e.getHighlights() != null && !e.getHighlights().isEmpty()) {
            includes = String.join(", ", e.getHighlights());
        }
        dto.setIncludes(includes);
        dto.setStatus(e.getStatus() != null ? e.getStatus() : "ACTIVE");
        dto.setHighlights(e.getHighlights());
        dto.setGoal(e.getGoal());
        dto.setImageUrl(e.getImageUrl());
        
        String lowerName = e.getPackageName() != null ? e.getPackageName().toLowerCase() : "";
        if (lowerName.contains("detox")) {
            dto.setHealthGoal("DETOX");
        } else if (lowerName.contains("yoga") || lowerName.contains("mindfulness")) {
            dto.setHealthGoal("YOGA");
        } else if (lowerName.contains("slim") || lowerName.contains("weight")) {
            dto.setHealthGoal("WEIGHT_LOSS");
        } else if (lowerName.contains("stress") || lowerName.contains("thư giãn")) {
            dto.setHealthGoal("STRESS_RELIEF");
        } else {
            dto.setHealthGoal("GENERAL");
        }
        
        return dto;
    }

    private RoomTypeDTO toRoomTypeDTO(RoomType e) {
        RoomTypeDTO dto = new RoomTypeDTO();
        dto.setRoomTypeId(e.getRoomTypeId());
        dto.setTypeName(e.getTypeName());
        dto.setDescription(e.getDescription());
        dto.setBasePricePerNight(e.getBasePrice());
        dto.setMaxOccupancy(e.getCapacity());
        dto.setAreaSqm(e.getAreaSqm());
        return dto;
    }
}
