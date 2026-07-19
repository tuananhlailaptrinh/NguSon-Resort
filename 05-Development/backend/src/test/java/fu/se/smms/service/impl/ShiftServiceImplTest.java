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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ShiftServiceImplTest {

    private ShiftRepository shiftRepository;
    private ShiftPreferenceRepository shiftPreferenceRepository;
    private SwapRequestRepository swapRequestRepository;
    private UserRepository userRepository;
    private EmailService emailService;
    private ShiftServiceImpl shiftService;

    @BeforeEach
    void setUp() {
        shiftRepository = mock(ShiftRepository.class);
        shiftPreferenceRepository = mock(ShiftPreferenceRepository.class);
        swapRequestRepository = mock(SwapRequestRepository.class);
        userRepository = mock(UserRepository.class);
        emailService = mock(EmailService.class);

        shiftService = new ShiftServiceImpl(
                shiftRepository,
                shiftPreferenceRepository,
                swapRequestRepository,
                userRepository,
                emailService
        );
    }

    @Test
    @DisplayName("RST-TC-001: Generate roster respects unavailable dates preference")
    void generateWeeklyRoster_respectsUnavailableDates() {
        // Arrange
        User staff = new User();
        staff.setUserId(1);
        staff.setFullName("Lê Thị Thu");
        staff.setRole("STAFF");
        staff.setEmail("thu.le@ngusonresort.com");
        staff.setStatus("ACTIVE");

        when(userRepository.findAll()).thenReturn(Collections.singletonList(staff));

        ShiftPreference pref = new ShiftPreference();
        pref.setEmployeeName("Lê Thị Thu");
        pref.setPreferredShifts("Ca Sáng");
        pref.setUnavailableDates("2026-07-21"); // Busy on Tuesday

        when(shiftPreferenceRepository.findByEmployeeName("Lê Thị Thu"))
                .thenReturn(Optional.of(pref));

        when(shiftRepository.save(any(Shift.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        List<Shift> roster = shiftService.generateWeeklyRoster("2026-07-20", "2026-07-22"); // Mon, Tue, Wed

        // Assert
        assertNotNull(roster);
        // Should only generate shifts for Monday (20) and Wednesday (22), skipping Tuesday (21)
        assertEquals(2, roster.size());
        assertTrue(roster.stream().noneMatch(s -> "2026-07-21".equals(s.getWorkDate())));
        assertTrue(roster.stream().allMatch(s -> "Lê Thị Thu".equals(s.getName())));
    }

    @Test
    @DisplayName("RST-TC-002: Publish roster changes statuses and sends email notifications")
    void publishRoster_updatesStatusAndSendsEmails() {
        // Arrange
        Shift s1 = new Shift();
        s1.setId(101);
        s1.setName("Lê Thị Thu");
        s1.setWorkDate("2026-07-20");
        s1.setTime("Ca Sáng (06:00 - 14:00)");
        s1.setRole("Lễ tân chính");
        s1.setDepartment("Lễ tân");
        s1.setStatus("Scheduled");

        when(shiftRepository.findByWorkDateBetween("2026-07-20", "2026-07-20"))
                .thenReturn(Collections.singletonList(s1));

        User user = new User();
        user.setFullName("Lê Thị Thu");
        user.setEmail("thu.le@ngusonresort.com");
        when(userRepository.findAll()).thenReturn(Collections.singletonList(user));

        // Act
        shiftService.publishRoster("2026-07-20", "2026-07-20");

        // Assert
        assertEquals("Published", s1.getStatus());
        verify(shiftRepository, atLeastOnce()).save(s1);
        verify(emailService, times(1)).sendWeeklyShiftRosterEmail(
                eq("thu.le@ngusonresort.com"),
                eq("Lê Thị Thu"),
                eq("2026-07-20"),
                eq("2026-07-20"),
                any()
        );
    }

    @Test
    @DisplayName("RST-TC-003: Approve swap request swaps employee name on shift and notifies")
    void approveSwapRequest_swapsAssignedNames() {
        // Arrange
        SwapRequest req = new SwapRequest();
        req.setId(50);
        req.setSender("Lê Thị Thu");
        req.setReceiver("Nguyễn Văn Huy");
        req.setShift("Ca Sáng (06:00 - 14:00)");
        req.setDate("2026-07-20");
        req.setStatus("Pending");

        when(swapRequestRepository.findById(50)).thenReturn(Optional.of(req));
        when(swapRequestRepository.save(any(SwapRequest.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Shift shift = new Shift();
        shift.setName("Lê Thị Thu");
        shift.setWorkDate("2026-07-20");
        shift.setTime("Ca Sáng (06:00 - 14:00)");
        shift.setDepartment("Lễ tân");
        shift.setRole("Nhân viên");

        when(shiftRepository.findByNameAndWorkDateAndTime("Lê Thị Thu", "2026-07-20", "Ca Sáng (06:00 - 14:00)"))
                .thenReturn(Optional.of(shift));

        User u1 = new User();
        u1.setFullName("Lê Thị Thu");
        u1.setEmail("thu.le@ngusonresort.com");

        User u2 = new User();
        u2.setFullName("Nguyễn Văn Huy");
        u2.setEmail("huy.nguyen@ngusonresort.com");
        u2.setRole("THERAPIST");

        when(userRepository.findAll()).thenReturn(Arrays.asList(u1, u2));

        // Act
        SwapRequest result = shiftService.approveSwapRequest(50);

        // Assert
        assertNotNull(result);
        assertEquals("Approved", result.getStatus());
        // The shift assigned employee should now be the receiver
        assertEquals("Nguyễn Văn Huy", shift.getName());
        verify(shiftRepository, times(1)).save(shift);

        // Verify notification emails were triggered to both parties
        verify(emailService, times(1)).sendSwapNotificationEmail(
                eq("thu.le@ngusonresort.com"),
                eq("Lê Thị Thu"),
                eq("Nguyễn Văn Huy"),
                eq("2026-07-20"),
                eq("Ca Sáng (06:00 - 14:00)"),
                eq("Approved")
        );
        verify(emailService, times(1)).sendSwapNotificationEmail(
                eq("huy.nguyen@ngusonresort.com"),
                eq("Lê Thị Thu"),
                eq("Nguyễn Văn Huy"),
                eq("2026-07-20"),
                eq("Ca Sáng (06:00 - 14:00)"),
                eq("Approved")
        );
    }
}
