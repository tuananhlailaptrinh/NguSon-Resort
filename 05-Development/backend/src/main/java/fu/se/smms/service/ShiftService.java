package fu.se.smms.service;

import fu.se.smms.entity.Shift;
import fu.se.smms.entity.ShiftPreference;
import fu.se.smms.entity.SwapRequest;

import java.util.List;
import java.util.Optional;

public interface ShiftService {
    List<Shift> getAllShifts(String startDate, String endDate);
    List<Shift> generateWeeklyRoster(String startDate, String endDate);
    void publishRoster(String startDate, String endDate);
    ShiftPreference savePreference(String employeeName, String preferredShifts, String unavailableDates);
    Optional<ShiftPreference> getPreference(String employeeName);
    SwapRequest approveSwapRequest(Integer requestId);
    SwapRequest rejectSwapRequest(Integer requestId);
    Shift updateShiftStatus(Integer id, String status);
    Shift clockInByName(String name, String status, String role, String department);
    Shift createShift(Shift shift);
}
