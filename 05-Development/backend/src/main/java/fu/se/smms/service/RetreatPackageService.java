package fu.se.smms.service;

import fu.se.smms.dto.RetreatPackageDTO;
import java.util.List;

public interface RetreatPackageService {
    List<RetreatPackageDTO> getAllPackages();
    List<RetreatPackageDTO> getPackagesByGoal(String goal);
    RetreatPackageDTO getPackageById(Integer id);
    RetreatPackageDTO createPackage(RetreatPackageDTO dto);
}
