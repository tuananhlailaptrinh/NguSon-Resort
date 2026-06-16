package fu.se.smms.service.impl;

import fu.se.smms.dto.AutoMatchResponseDTO;
import fu.se.smms.dto.SpaBookingRequestDTO;
import fu.se.smms.dto.SpaBookingResponseDTO;
import fu.se.smms.dto.TherapistAppointmentDTO;
import fu.se.smms.dto.TherapistScheduleResponseDTO;
import fu.se.smms.entity.*;
import fu.se.smms.repository.*;
import fu.se.smms.service.FolioService;
import fu.se.smms.service.NotificationService;
import fu.se.smms.service.SpaBookingService;
import fu.se.smms.util.EncryptionUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class SpaBookingServiceImpl implements SpaBookingService {

    private final SpaBookingRepository spaBookingRepository;
    private final UserRepository userRepository;
    private final SpaServiceRepository spaServiceRepository;
    private final TreatmentRoomRepository treatmentRoomRepository;
    private final RoomBookingRepository roomBookingRepository;
    private final MedicalProfileRepository medicalProfileRepository;
    private final PackageSpaLimitRepository packageSpaLimitRepository;
    private final WorkScheduleRepository workScheduleRepository;
    private final NotificationService notificationService;
    private final FolioService folioService;

    @Override
    @Transactional
    public SpaBookingResponseDTO bookSpaSession(SpaBookingRequestDTO request, String userEmail) {
        log.info("Executing spa session booking for customer. Requested by user: {}", userEmail);

        // 1. Identify actor roles & determine target customer user
        User operator = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Logged-in user not found."));

        User customer;
        if ("CUSTOMER".equalsIgnoreCase(operator.getRole())) {
            customer = operator;
        } else {
            if (request.getUserId() == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "UserId must be specified when booked by receptionist/manager.");
            }
            customer = userRepository.findById(request.getUserId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Target customer user not found."));
        }

        // 2. BR-07: Health Profile completeness check
        MedicalProfile profile = medicalProfileRepository.findByUser_UserId(customer.getUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, 
                        "BR-07: Guest has not completed their physical health profile."));
        if (profile.getExplicitConsentSigned() == null || !profile.getExplicitConsentSigned()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, 
                    "BR-07: Explicit personal health data consent (Decree 13/2023/NĐ-CP) has not been signed.");
        }

        // 3. Retrieve spa service details & compute session duration bounds
        SpaService spaService = spaServiceRepository.findById(request.getSpaId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Spa service not found."));

        LocalDateTime start = request.getStartDateTime();
        if (start.isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Booking time must be in the future.");
        }
        LocalDateTime end = start.plusMinutes(spaService.getDurationMinutes());

        // 4. BR-30: Timeline bounds checking against active room reservations
        RoomBooking roomBooking = null;
        if (request.getRoomBookingId() != null) {
            roomBooking = roomBookingRepository.findById(request.getRoomBookingId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Specified Room Booking not found."));
        } else {
            // Locate any check-in room booking covering the request date
            List<RoomBooking> bookings = roomBookingRepository.findByUser_UserId(customer.getUserId());
            for (RoomBooking rb : bookings) {
                LocalDateTime checkInLimit = rb.getCheckInDate().atStartOfDay();
                LocalDateTime checkOutLimit = rb.getCheckOutDate().atTime(23, 59, 59);
                if (!start.isBefore(checkInLimit) && !end.isAfter(checkOutLimit) && 
                        ("CONFIRMED".equalsIgnoreCase(rb.getStatus()) || "CHECKED_IN".equalsIgnoreCase(rb.getStatus()))) {
                    roomBooking = rb;
                    break;
                }
            }
        }

        if (roomBooking == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, 
                    "BR-30: Spa appointment date must fall within an active lodging check-in timeline.");
        }

        // Validate bounds explicitly
        LocalDateTime checkInLimit = roomBooking.getCheckInDate().atStartOfDay();
        LocalDateTime checkOutLimit = roomBooking.getCheckOutDate().atTime(23, 59, 59);
        if (start.isBefore(checkInLimit) || end.isAfter(checkOutLimit)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, 
                    "BR-30: Appointment time overlaps lodging check-out boundary. Check-in: " + 
                    roomBooking.getCheckInDate() + ", Check-out: " + roomBooking.getCheckOutDate());
        }

        // 5. Package limits validation if package-deducted
        boolean isPackage = Boolean.TRUE.equals(request.getIsPackageIncluded());
        if (isPackage) {
            if (roomBooking.getRetreatPackage() == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The lodging reservation does not bundle a retreat package.");
            }
            RetreatPackage pkg = roomBooking.getRetreatPackage();
            PackageSpaLimit limit = packageSpaLimitRepository.findByPackageRef_PackageIdAndSpaService_SpaId(pkg.getPackageId(), spaService.getSpaId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, 
                            "This spa service is not included in the " + pkg.getPackageName() + " package."));

            long alreadyBooked = spaBookingRepository.countPackageBookings(customer.getUserId(), roomBooking.getBookingId(), spaService.getSpaId());
            if (alreadyBooked >= limit.getQuantityIncluded()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, 
                        "Package limits exhausted for " + spaService.getServiceName() + ". Limit: " + limit.getQuantityIncluded());
            }
        }

        // 6. Assign resources & apply concurrency prevention locks
        User assignedTherapist;
        TreatmentRoom assignedRoom;

        if (request.getTherapistId() != null && request.getTreatmentRoomId() != null) {
            assignedTherapist = userRepository.findById(request.getTherapistId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Requested therapist not found."));
            if (!"THERAPIST".equalsIgnoreCase(assignedTherapist.getRole())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "User assigned is not a qualified Therapist.");
            }

            assignedRoom = treatmentRoomRepository.findById(request.getTreatmentRoomId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Requested treatment room not found."));

            // Concurrency Lock Check for Therapist
            List<SpaBooking> therapistConflicts = spaBookingRepository.findConflictingTherapistBookings(assignedTherapist.getUserId(), start, end);
            if (!therapistConflicts.isEmpty()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "BR-08: Therapist has a conflicting appointment.");
            }

            // Concurrency Lock Check for Treatment Room
            List<SpaBooking> roomConflicts = spaBookingRepository.findConflictingRoomBookings(assignedRoom.getTreatmentRoomId(), start, end);
            if (!roomConflicts.isEmpty()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "BR-09: Treatment room is occupied during this period.");
            }
        } else {
            // Smart Auto-Matching (UC12)
            AutoMatchResponseDTO recommendation = getAutoMatchRecommendation(spaService.getSpaId(), start);
            assignedTherapist = userRepository.findById(recommendation.getTherapistId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Matched therapist error."));
            assignedRoom = treatmentRoomRepository.findById(recommendation.getTreatmentRoomId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Matched room error."));
        }

        // Re-verify pessimistic locks before persist (prevents race after auto-match)
        assertNoResourceConflict(assignedTherapist.getUserId(), assignedRoom.getTreatmentRoomId(), start, end);

        // 7. Persist booking
        SpaBooking booking = new SpaBooking();
        booking.setUser(customer);
        booking.setRoomBooking(roomBooking);
        booking.setSpaService(spaService);
        booking.setTherapist(assignedTherapist);
        booking.setTreatmentRoom(assignedRoom);
        booking.setStartDateTime(start);
        booking.setEndDateTime(end);
        booking.setStatus(SpaBookingStatus.CONFIRMED);
        booking.setPriceAtBooking(spaService.getPrice());
        booking.setIsPackageIncluded(isPackage);

        SpaBooking savedBooking = spaBookingRepository.save(booking);

        // 8. UC15: Post extra spa charges to guest folio when not package-included
        if (!isPackage) {
            folioService.postSpaChargeToFolio(roomBooking, spaService.getPrice());
        }

        // 9. Trigger background integrations asynchronously (Google Calendar + SendGrid queue)
        notificationService.syncToGoogleCalendar(savedBooking);

        return mapToResponseDTO(savedBooking);
    }

    @Override
    @Transactional
    public SpaBookingResponseDTO bookExtraSpaService(SpaBookingRequestDTO request, String userEmail) {
        request.setIsPackageIncluded(false);
        if (request.getRoomBookingId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Room booking ID is required for extra spa service charges.");
        }
        return bookSpaSession(request, userEmail);
    }

    @Override
    @Transactional(readOnly = true)
    public AutoMatchResponseDTO getAutoMatchRecommendation(Long spaId, LocalDateTime startDateTime) {
        SpaService service = spaServiceRepository.findById(spaId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Spa service not found."));
        LocalDateTime end = startDateTime.plusMinutes(service.getDurationMinutes());

        // Find therapists scheduled to work on this day
        List<WorkSchedule> schedules = workScheduleRepository.findByWorkDate(startDateTime.toLocalDate());
        List<User> activeTherapists = schedules.stream()
                .filter(ws -> "ACTIVE".equalsIgnoreCase(ws.getStatus()))
                .map(WorkSchedule::getStaff)
                .filter(u -> "THERAPIST".equalsIgnoreCase(u.getRole()))
                .distinct()
                .collect(Collectors.toList());

        if (activeTherapists.isEmpty()) {
            // Fallback: search all active therapists in case work_schedule seed is empty for future dates
            activeTherapists = userRepository.findByRole("THERAPIST").stream()
                    .filter(u -> "ACTIVE".equalsIgnoreCase(u.getStatus()))
                    .collect(Collectors.toList());
        }

        List<TreatmentRoom> rooms = treatmentRoomRepository.findByStatus("AVAILABLE");
        if (rooms.isEmpty()) {
            rooms = treatmentRoomRepository.findAll();
        }

        for (User therapist : activeTherapists) {
            // Verify if therapist has conflict (using lock query)
            List<SpaBooking> conflicts = spaBookingRepository.findConflictingTherapistBookings(therapist.getUserId(), startDateTime, end);
            if (conflicts.isEmpty()) {
                // Find a free room
                for (TreatmentRoom room : rooms) {
                    if (!"MAINTENANCE".equalsIgnoreCase(room.getStatus())) {
                        List<SpaBooking> roomConflicts = spaBookingRepository.findConflictingRoomBookings(room.getTreatmentRoomId(), startDateTime, end);
                        if (roomConflicts.isEmpty()) {
                            return AutoMatchResponseDTO.builder()
                                    .therapistId(therapist.getUserId())
                                    .therapistName(therapist.getFullName())
                                    .treatmentRoomId(room.getTreatmentRoomId())
                                    .roomName(room.getRoomName())
                                    .build();
                        }
                    }
                }
            }
        }

        throw new ResponseStatusException(HttpStatus.CONFLICT, "No available therapist and room slots for the requested timeframe.");
    }

    @Override
    @Transactional(readOnly = true)
    public List<TherapistScheduleResponseDTO> getTherapistSchedule(String therapistEmail) {
        User therapist = userRepository.findByEmail(therapistEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Therapist not found."));

        List<Object[]> rawList = spaBookingRepository.findTherapistAppointmentsRaw(therapist.getUserId());
        List<TherapistScheduleResponseDTO> list = new ArrayList<>();

        for (Object[] row : rawList) {
            Long bookingId = ((Number) row[0]).longValue();
            Long userId = ((Number) row[1]).longValue();
            String guestName = (String) row[2];
            String serviceName = (String) row[4];
            LocalDateTime start = toLocalDateTime(row[9]);
            LocalDateTime end = toLocalDateTime(row[10]);
            String status = row[11].toString();

            // Fetch guest email and phone for details
            User guest = userRepository.findById(userId).orElse(null);
            String phone = (guest != null) ? guest.getPhone() : "";

            // Data Minimization: Load profile, decrypt physical notes, hide food allergies
            String physicalNote = "No physical notes recorded.";
            if (guest != null) {
                Optional<MedicalProfile> profileOpt = medicalProfileRepository.findByUser_UserId(guest.getUserId());
                if (profileOpt.isPresent()) {
                    MedicalProfile mp = profileOpt.get();
                    if (mp.getPhysicalConditionEncrypted() != null) {
                        physicalNote = EncryptionUtil.decrypt(mp.getPhysicalConditionEncrypted());
                    }
                }
            }

            list.add(TherapistScheduleResponseDTO.builder()
                    .spaBookingId(bookingId)
                    .guestId(userId)
                    .guestName(guestName)
                    .guestPhone(phone)
                    .serviceName(serviceName)
                    .startDateTime(start)
                    .endDateTime(end)
                    .status(status)
                    .physicalCondition(physicalNote) // Minimization compliant
                    .build());
        }

        return list;
    }

    @Override
    @Transactional(readOnly = true)
    public List<TherapistAppointmentDTO> getTherapistAppointments(Long therapistId) {
        List<Object[]> rawList = spaBookingRepository.findTherapistAppointmentsRaw(therapistId);
        List<TherapistAppointmentDTO> list = new ArrayList<>();

        for (Object[] row : rawList) {
            list.add(new TherapistAppointmentDTO(
                    ((Number) row[0]).longValue(),
                    ((Number) row[1]).longValue(),
                    (String) row[2],
                    ((Number) row[3]).longValue(),
                    (String) row[4],
                    row[5] != null ? ((Number) row[5]).longValue() : null,
                    (String) row[6],
                    row[7] != null ? ((Number) row[7]).longValue() : null,
                    (String) row[8],
                    toLocalDateTime(row[9]),
                    toLocalDateTime(row[10]),
                    row[11] != null ? row[11].toString() : null,
                    toBigDecimal(row[12]),
                    toBoolean(row[13])
            ));
        }

        return list;
    }

    @Override
    @Transactional
    public SpaBooking updateStatus(Long spaBookingId, String status) {
        SpaBooking booking = spaBookingRepository.findById(spaBookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Spa booking not found."));

        try {
            booking.setStatus(SpaBookingStatus.valueOf(status.toUpperCase()));
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status type: " + status);
        }

        return spaBookingRepository.save(booking);
    }

    @Override
    @Transactional
    public SpaBookingResponseDTO updateBookingStatus(Long spaBookingId, String status, String userEmail) {
        SpaBooking booking = spaBookingRepository.findById(spaBookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Spa booking not found."));

        User actor = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Authorized user not found."));

        // Only allow therapists to update the status of their assigned sessions, or receptionist/managers
        if ("THERAPIST".equalsIgnoreCase(actor.getRole()) && !booking.getTherapist().getUserId().equals(actor.getUserId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Therapists can only edit their own scheduled appointments.");
        }

        try {
            SpaBookingStatus newStatus = SpaBookingStatus.valueOf(status.toUpperCase());
            booking.setStatus(newStatus);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status type: " + status);
        }

        SpaBooking saved = spaBookingRepository.save(booking);
        return mapToResponseDTO(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SpaBookingResponseDTO> getCustomerBookings(String customerEmail) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found."));

        return spaBookingRepository.findByUser_UserIdOrderByStartDateTimeDesc(customer.getUserId())
                .stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<SpaBookingResponseDTO> getAllBookings() {
        return spaBookingRepository.findAll()
                .stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    private void assertNoResourceConflict(Long therapistId, Long roomId, LocalDateTime start, LocalDateTime end) {
        if (!spaBookingRepository.findConflictingTherapistBookings(therapistId, start, end).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "BR-08: Therapist has a conflicting appointment.");
        }
        if (!spaBookingRepository.findConflictingRoomBookings(roomId, start, end).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "BR-09: Treatment room is occupied during this period.");
        }
    }

    private SpaBookingResponseDTO mapToResponseDTO(SpaBooking booking) {
        return SpaBookingResponseDTO.builder()
                .spaBookingId(booking.getSpaBookingId())
                .userId(booking.getUser().getUserId())
                .guestName(booking.getUser().getFullName())
                .spaId(booking.getSpaService().getSpaId())
                .serviceName(booking.getSpaService().getServiceName())
                .therapistId(booking.getTherapist() != null ? booking.getTherapist().getUserId() : null)
                .therapistName(booking.getTherapist() != null ? booking.getTherapist().getFullName() : "Unassigned")
                .treatmentRoomId(booking.getTreatmentRoom() != null ? booking.getTreatmentRoom().getTreatmentRoomId() : null)
                .roomName(booking.getTreatmentRoom() != null ? booking.getTreatmentRoom().getRoomName() : "Unassigned")
                .startDateTime(booking.getStartDateTime())
                .endDateTime(booking.getEndDateTime())
                .status(booking.getStatus().name())
                .priceAtBooking(booking.getPriceAtBooking())
                .isPackageIncluded(booking.getIsPackageIncluded())
                .build();
    }

    private LocalDateTime toLocalDateTime(Object value) {
        if (value == null) return null;
        if (value instanceof LocalDateTime localDateTime) return localDateTime;
        if (value instanceof Timestamp timestamp) return timestamp.toLocalDateTime();
        throw new IllegalArgumentException("Unsupported datetime value: " + value.getClass().getName());
    }

    private BigDecimal toBigDecimal(Object value) {
        if (value == null) return null;
        if (value instanceof BigDecimal bigDecimal) return bigDecimal;
        if (value instanceof Number number) return BigDecimal.valueOf(number.doubleValue());
        throw new IllegalArgumentException("Unsupported decimal value: " + value.getClass().getName());
    }

    private Boolean toBoolean(Object value) {
        if (value == null) return null;
        if (value instanceof Boolean bool) return bool;
        if (value instanceof Number number) return number.intValue() != 0;
        return Boolean.parseBoolean(value.toString());
    }
}
