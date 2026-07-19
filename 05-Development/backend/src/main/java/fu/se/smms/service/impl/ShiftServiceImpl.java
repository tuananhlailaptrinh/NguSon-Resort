package fu.se.smms.service.impl;

import fu.se.smms.entity.Shift;
import fu.se.smms.entity.ShiftPreference;
import fu.se.smms.entity.SwapRequest;
import fu.se.smms.entity.User;
import fu.se.smms.repository.ShiftPreferenceRepository;
import fu.se.smms.repository.ShiftRepository;
import fu.se.smms.repository.SwapRequestRepository;
import fu.se.smms.repository.UserRepository;
import fu.se.smms.service.EmailService;
import fu.se.smms.service.ShiftService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ShiftServiceImpl implements ShiftService {

    private static final Logger log = LoggerFactory.getLogger(ShiftServiceImpl.class);

    private final ShiftRepository shiftRepository;
    private final ShiftPreferenceRepository shiftPreferenceRepository;
    private final SwapRequestRepository swapRequestRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    public ShiftServiceImpl(ShiftRepository shiftRepository,
                            ShiftPreferenceRepository shiftPreferenceRepository,
                            SwapRequestRepository swapRequestRepository,
                            UserRepository userRepository,
                            EmailService emailService) {
        this.shiftRepository = shiftRepository;
        this.shiftPreferenceRepository = shiftPreferenceRepository;
        this.swapRequestRepository = swapRequestRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    @Override
    public List<Shift> getAllShifts(String startDate, String endDate) {
        if (startDate != null && endDate != null) {
            return shiftRepository.findByWorkDateBetween(startDate, endDate);
        }
        return shiftRepository.findAll();
    }

    @Override
    @Transactional
    public List<Shift> generateWeeklyRoster(String startDate, String endDate) {
        log.info("[Roster] Starting auto-scheduling from {} to {}", startDate, endDate);
        LocalDate start = LocalDate.parse(startDate);
        LocalDate end = LocalDate.parse(endDate);

        List<User> employees = userRepository.findAll().stream()
                .filter(u -> "STAFF".equalsIgnoreCase(u.getRole()) || "THERAPIST".equalsIgnoreCase(u.getRole()))
                .filter(u -> "ACTIVE".equalsIgnoreCase(u.getStatus()))
                .collect(Collectors.toList());

        List<Shift> generatedShifts = new ArrayList<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");

        for (LocalDate date = start; !date.isAfter(end); date = date.plusDays(1)) {
            String dateStr = date.format(formatter);

            for (User emp : employees) {
                // Fetch preference
                Optional<ShiftPreference> prefOpt = shiftPreferenceRepository.findByEmployeeName(emp.getFullName());
                
                // Check unavailable dates
                if (prefOpt.isPresent()) {
                    String unavDates = prefOpt.get().getUnavailableDates();
                    if (unavDates != null && Arrays.stream(unavDates.split(","))
                            .map(String::trim)
                            .anyMatch(d -> d.equals(dateStr))) {
                        log.info("[Roster] Skipping {} on {} due to unavailable preference", emp.getFullName(), dateStr);
                        continue;
                    }
                }

                // Determine department and role
                String department = "Lễ tân";
                String role = "Nhân viên";
                String defaultShiftTime = "Ca Sáng (06:00 - 14:00)";

                if ("THERAPIST".equalsIgnoreCase(emp.getRole())) {
                    department = "Bộ phận Spa";
                    role = "Trưởng bộ phận Spa";
                    defaultShiftTime = "Ca Chiều (14:00 - 22:00)";
                } else {
                    if (emp.getFullName().contains("Thu") || emp.getEmail().contains("thu.le")) {
                        department = "Lễ tân";
                        role = "Lễ tân chính";
                        defaultShiftTime = "Ca Sáng (06:00 - 14:00)";
                    } else if (emp.getFullName().contains("Long") || emp.getEmail().contains("long.pham")) {
                        department = "Kỹ thuật";
                        role = "Kỹ thuật viên";
                        defaultShiftTime = "Ca Đêm (22:00 - 06:00)";
                    }
                }

                // Determine shift time matching preference if possible
                String shiftTime = defaultShiftTime;
                if (prefOpt.isPresent() && prefOpt.get().getPreferredShifts() != null && !prefOpt.get().getPreferredShifts().isEmpty()) {
                    String prefShifts = prefOpt.get().getPreferredShifts();
                    // Split and take first preference as scheduled shift
                    String[] prefs = prefShifts.split(",");
                    if (prefs.length > 0) {
                        String preferred = prefs[0].trim();
                        if (preferred.contains("Sáng")) {
                            shiftTime = "Ca Sáng (06:00 - 14:00)";
                        } else if (preferred.contains("Chiều")) {
                            shiftTime = "Ca Chiều (14:00 - 22:00)";
                        } else if (preferred.contains("Đêm")) {
                            shiftTime = "Ca Đêm (22:00 - 06:00)";
                        }
                    }
                }

                // Check if shift already exists for this user on this day
                Optional<Shift> existingShift = shiftRepository.findByNameAndWorkDateAndTime(emp.getFullName(), dateStr, shiftTime);
                if (existingShift.isPresent()) {
                    log.info("[Roster] Shift already exists for {} on {} at {}", emp.getFullName(), dateStr, shiftTime);
                    continue;
                }

                Shift newShift = new Shift();
                newShift.setName(emp.getFullName());
                newShift.setRole(role);
                newShift.setDepartment(department);
                newShift.setTime(shiftTime);
                newShift.setWorkDate(dateStr);
                newShift.setStatus("Scheduled"); // Initial scheduled status

                generatedShifts.add(shiftRepository.save(newShift));
            }
        }

        return generatedShifts;
    }

    @Override
    @Transactional
    public void publishRoster(String startDate, String endDate) {
        log.info("[Roster] Publishing schedule from {} to {}", startDate, endDate);
        List<Shift> shifts = shiftRepository.findByWorkDateBetween(startDate, endDate);

        for (Shift s : shifts) {
            if ("Scheduled".equals(s.getStatus())) {
                s.setStatus("Published");
                shiftRepository.save(s);
            }
        }

        // Notify employees
        Set<String> employeeNames = shifts.stream().map(Shift::getName).collect(Collectors.toSet());
        for (String name : employeeNames) {
            Optional<User> userOpt = userRepository.findAll().stream()
                    .filter(u -> u.getFullName().equalsIgnoreCase(name))
                    .findFirst();

            if (userOpt.isPresent()) {
                User emp = userOpt.get();
                List<Shift> empShifts = shifts.stream()
                        .filter(s -> s.getName().equalsIgnoreCase(name))
                        .sorted(java.util.Comparator.comparing(Shift::getWorkDate))
                        .collect(Collectors.toList());

                if (!empShifts.isEmpty()) {
                    emailService.sendWeeklyShiftRosterEmail(
                            emp.getEmail(),
                            emp.getFullName(),
                            startDate,
                            endDate,
                            empShifts
                    );
                }
            }
        }
    }

    @Override
    public ShiftPreference savePreference(String employeeName, String preferredShifts, String unavailableDates) {
        ShiftPreference pref = shiftPreferenceRepository.findByEmployeeName(employeeName)
                .orElse(null);

        if (pref == null) {
            pref = new ShiftPreference();
            pref.setEmployeeName(employeeName);
        }

        pref.setPreferredShifts(preferredShifts);
        pref.setUnavailableDates(unavailableDates);
        return shiftPreferenceRepository.save(pref);
    }

    @Override
    public Optional<ShiftPreference> getPreference(String employeeName) {
        return shiftPreferenceRepository.findByEmployeeName(employeeName);
    }

    @Override
    @Transactional
    public SwapRequest approveSwapRequest(Integer requestId) {
        return swapRequestRepository.findById(requestId)
                .map(req -> {
                    req.setStatus("Approved");
                    SwapRequest approved = swapRequestRepository.save(req);

                    // Perform database shift swap update
                    Optional<Shift> senderShiftOpt = shiftRepository.findByNameAndWorkDateAndTime(
                            req.getSender(), req.getDate(), req.getShift());

                    if (senderShiftOpt.isPresent()) {
                        Shift senderShift = senderShiftOpt.get();
                        
                        // Swap assigned employee name
                        senderShift.setName(req.getReceiver());
                        
                        // Get receiver details to adjust role and department if needed
                        Optional<User> receiverUserOpt = userRepository.findAll().stream()
                                .filter(u -> u.getFullName().equalsIgnoreCase(req.getReceiver()))
                                .findFirst();

                        if (receiverUserOpt.isPresent()) {
                            User receiver = receiverUserOpt.get();
                            senderShift.setDepartment("THERAPIST".equalsIgnoreCase(receiver.getRole()) ? "Bộ phận Spa" : "Lễ tân");
                            senderShift.setRole("THERAPIST".equalsIgnoreCase(receiver.getRole()) ? "Kỹ thuật viên" : "Nhân viên");
                        }
                        
                        shiftRepository.save(senderShift);
                        log.info("[Roster] Shift {} on {} successfully swapped from {} to {}", req.getShift(), req.getDate(), req.getSender(), req.getReceiver());
                    }

                    // Email notifications to both sender and receiver
                    Optional<User> senderUserOpt = userRepository.findAll().stream()
                            .filter(u -> u.getFullName().equalsIgnoreCase(req.getSender()))
                            .findFirst();
                    Optional<User> receiverUserOpt = userRepository.findAll().stream()
                            .filter(u -> u.getFullName().equalsIgnoreCase(req.getReceiver()))
                            .findFirst();

                    if (senderUserOpt.isPresent()) {
                        emailService.sendSwapNotificationEmail(
                                senderUserOpt.get().getEmail(),
                                req.getSender(),
                                req.getReceiver(),
                                req.getDate(),
                                req.getShift(),
                                "Approved"
                        );
                    }
                    if (receiverUserOpt.isPresent()) {
                        emailService.sendSwapNotificationEmail(
                                receiverUserOpt.get().getEmail(),
                                req.getSender(),
                                req.getReceiver(),
                                req.getDate(),
                                req.getShift(),
                                "Approved"
                        );
                    }

                    return approved;
                })
                .orElseThrow(() -> new RuntimeException("Swap Request not found with id " + requestId));
    }

    @Override
    @Transactional
    public SwapRequest rejectSwapRequest(Integer requestId) {
        return swapRequestRepository.findById(requestId)
                .map(req -> {
                    req.setStatus("Rejected");
                    SwapRequest rejected = swapRequestRepository.save(req);

                    // Notify sender of rejection
                    Optional<User> senderUserOpt = userRepository.findAll().stream()
                            .filter(u -> u.getFullName().equalsIgnoreCase(req.getSender()))
                            .findFirst();

                    if (senderUserOpt.isPresent()) {
                        emailService.sendSwapNotificationEmail(
                                senderUserOpt.get().getEmail(),
                                req.getSender(),
                                req.getReceiver(),
                                req.getDate(),
                                req.getShift(),
                                "Rejected"
                        );
                    }

                    return rejected;
                })
                .orElseThrow(() -> new RuntimeException("Swap Request not found with id " + requestId));
    }

    @Override
    @Transactional
    public Shift updateShiftStatus(Integer id, String status) {
        log.info("[Roster] Updating status of shift id {} to {}", id, status);
        Shift shift = shiftRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Shift not found with id: " + id));
        shift.setStatus(status);
        return shiftRepository.save(shift);
    }

    @Override
    @Transactional
    public Shift clockInByName(String name, String status, String role, String department) {
        log.info("[Roster] Clocking in/out by name: {} with status: {}, role: {}, department: {}", name, status, role, department);
        String todayStr = LocalDate.now().toString();
        List<Shift> todayShifts = shiftRepository.findByWorkDateBetween(todayStr, todayStr);
        Optional<Shift> existingOpt = todayShifts.stream()
                .filter(s -> s.getName().equalsIgnoreCase(name))
                .findFirst();
                
        if (existingOpt.isPresent()) {
            Shift shift = existingOpt.get();
            shift.setStatus(status);
            return shiftRepository.save(shift);
        } else {
            Shift newShift = new Shift();
            newShift.setName(name);
            newShift.setWorkDate(todayStr);
            newShift.setStatus(status);
            newShift.setRole(role != null && !role.isEmpty() ? role : "Nhân viên");
            newShift.setDepartment(department != null && !department.isEmpty() ? department : "Lễ tân");
            
            int hour = java.time.LocalTime.now().getHour();
            if (hour >= 6 && hour < 14) {
                newShift.setTime("Ca Sáng (06:00 - 14:00)");
            } else if (hour >= 14 && hour < 22) {
                newShift.setTime("Ca Chiều (14:00 - 22:00)");
            } else {
                newShift.setTime("Ca Đêm (22:00 - 06:00)");
            }
            return shiftRepository.save(newShift);
        }
    }

    @Override
    @Transactional
    public Shift createShift(Shift shift) {
        log.info("[Roster] Manually creating shift for employee: {} on date: {}", shift.getName(), shift.getWorkDate());
        if (shift.getStatus() == null || shift.getStatus().isEmpty()) {
            shift.setStatus("Scheduled");
        }
        return shiftRepository.save(shift);
    }
}
