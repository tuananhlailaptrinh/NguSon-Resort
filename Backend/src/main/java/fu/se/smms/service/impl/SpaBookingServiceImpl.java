package fu.se.smms.service.impl;

import fu.se.smms.dto.AvailableSlotDTO;
import fu.se.smms.dto.ExtraSpaBookingRequestDTO;
import fu.se.smms.dto.SpaBookingRequestDTO;
import fu.se.smms.dto.SpaBookingResponseDTO;
import fu.se.smms.dto.TherapistAppointmentDTO;
import fu.se.smms.entity.*;
import fu.se.smms.repository.RoomBookingRepository;
import fu.se.smms.repository.SpaBookingRepository;
import fu.se.smms.repository.SpaServiceRepository;
import fu.se.smms.repository.TreatmentRoomRepository;
import fu.se.smms.repository.UserRepository;
import fu.se.smms.service.SchedulingService;
import fu.se.smms.service.SpaBookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class SpaBookingServiceImpl implements SpaBookingService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SpaServiceRepository spaServiceRepository;

    @Autowired
    private SpaBookingRepository spaBookingRepository;

    @Autowired
    private RoomBookingRepository roomBookingRepository;

    @Autowired
    private TreatmentRoomRepository treatmentRoomRepository;

    @Autowired
    private SchedulingService schedulingService;

    @Override
    public SpaBookingResponseDTO bookSpa(SpaBookingRequestDTO request) {
        User guest = userRepository.findById(request.getGuestId())
                .orElseThrow(() -> new RuntimeException("Guest not found"));

        SpaService spaService = spaServiceRepository.findById(request.getServiceId())
                .orElseThrow(() -> new RuntimeException("Spa service not found"));

        List<AvailableSlotDTO> slots = schedulingService.findAvailableSlots(
                request.getBookingDate(), request.getServiceId());

        AvailableSlotDTO chosenSlot = slots.stream()
                .filter(s -> s.getStartTime().equals(request.getStartTime()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("No available slot found"));

        TreatmentRoom room = treatmentRoomRepository.findById(chosenSlot.getRoomId())
                .orElseThrow(() -> new RuntimeException("Treatment room not found"));

        User therapist = userRepository.findById(chosenSlot.getTherapistId())
                .orElseThrow(() -> new RuntimeException("Therapist not found"));

        SpaBooking booking = new SpaBooking();
        booking.setUser(guest);
        booking.setSpaService(spaService);
        booking.setTherapist(therapist);
        booking.setTreatmentRoom(room);
        booking.setStartDateTime(request.getBookingDate().atTime(chosenSlot.getStartTime()));
        booking.setEndDateTime(request.getBookingDate().atTime(chosenSlot.getEndTime()));
        booking.setStatus(SpaBookingStatus.CONFIRMED);
        booking.setPriceAtBooking(spaService.getPrice());
        booking.setIsPackageIncluded(false);

        SpaBooking saved = spaBookingRepository.save(booking);
        return toResponse(saved);
    }

    @Override
    public SpaBookingResponseDTO bookExtraSpa(ExtraSpaBookingRequestDTO request) {
        User guest = userRepository.findById(request.getGuestId())
                .orElseThrow(() -> new RuntimeException("Guest not found"));

        SpaService spaService = spaServiceRepository.findById(request.getServiceId())
                .orElseThrow(() -> new RuntimeException("Spa service not found"));

        RoomBooking roomBooking = roomBookingRepository.findById(request.getRoomBookingId())
                .orElseThrow(() -> new RuntimeException("Room booking not found"));

        List<AvailableSlotDTO> slots = schedulingService.findAvailableSlots(
                request.getBookingDate(), request.getServiceId());

        AvailableSlotDTO chosenSlot = slots.stream()
                .filter(s -> s.getStartTime().equals(request.getStartTime()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("No available slot found"));

        TreatmentRoom room = treatmentRoomRepository.findById(chosenSlot.getRoomId())
                .orElseThrow(() -> new RuntimeException("Treatment room not found"));

        User therapist = userRepository.findById(chosenSlot.getTherapistId())
                .orElseThrow(() -> new RuntimeException("Therapist not found"));

        SpaBooking booking = new SpaBooking();  booking.setUser(guest);
        booking.setRoomBooking(roomBooking);
        booking.setSpaService(spaService);
        booking.setTherapist(therapist);
        booking.setTreatmentRoom(room);
        booking.setStartDateTime(request.getBookingDate().atTime(chosenSlot.getStartTime()));
        booking.setEndDateTime(request.getBookingDate().atTime(chosenSlot.getEndTime()));
        booking.setStatus(SpaBookingStatus.CONFIRMED);
        booking.setPriceAtBooking(spaService.getPrice());
        booking.setIsPackageIncluded(true);

        SpaBooking saved = spaBookingRepository.save(booking);
        return toResponse(saved);
    }

    private SpaBookingResponseDTO toResponse(SpaBooking booking) {
        SpaBookingResponseDTO dto = new SpaBookingResponseDTO();
        dto.setBookingId(booking.getSpaBookingId());
        dto.setGuestId(booking.getUser().getUserId());
        dto.setGuestName(booking.getUser().getFullName());
        dto.setServiceId(booking.getSpaService().getSpaId());
        dto.setServiceName(booking.getSpaService().getServiceName());
        dto.setTherapistId(booking.getTherapist() != null ? booking.getTherapist().getUserId() : null);
        dto.setTherapistName(booking.getTherapist() != null ? booking.getTherapist().getFullName() : null);
        dto.setRoomId(booking.getTreatmentRoom() != null ? booking.getTreatmentRoom().getTreatmentRoomId() : null);
        dto.setRoomName(booking.getTreatmentRoom() != null ? booking.getTreatmentRoom().getRoomName() : null);
        dto.setBookingDate(booking.getStartDateTime().toLocalDate());
        dto.setStartTime(booking.getStartDateTime().toLocalTime());
        dto.setEndTime(booking.getEndDateTime().toLocalTime());
        dto.setStatus(booking.getStatus() != null ? booking.getStatus().name() : null);
        return dto;
    }

    @Override
    public List<TherapistAppointmentDTO> getTherapistAppointments(Long therapistId) {
        List<Object[]> rows = spaBookingRepository.findTherapistAppointmentsRaw(therapistId);
        return rows.stream().map(row -> new TherapistAppointmentDTO(
                toLong(row[0]),
                toLong(row[1]),
                toString(row[2]),
                toLong(row[3]),
                toString(row[4]),
                toLong(row[5]),
                toString(row[6]),
                toLong(row[7]),
                toString(row[8]),
                toLocalDateTime(row[9]),
                toLocalDateTime(row[10]),
                toString(row[11]),
                toBigDecimal(row[12]),
                toBoolean(row[13])
        )).toList();
    }

    @Override
    public SpaBooking updateStatus(Long bookingId, String status) {
        SpaBooking booking = spaBookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        try {
            booking.setStatus(SpaBookingStatus.valueOf(status));
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid status: " + status);
        }

        return spaBookingRepository.save(booking);
    }
    private Long toLong(Object value) {
        return value == null ? null : ((Number) value).longValue();
    }

    private String toString(Object value) {
        return value == null ? null : value.toString();
    }

    private Boolean toBoolean(Object value) {
        return value == null ? null : (Boolean) value;
    }

    private BigDecimal toBigDecimal(Object value) {
        return value == null ? null : (BigDecimal) value;
    }

    private LocalDateTime toLocalDateTime(Object value) {
        if (value == null) return null;
        if (value instanceof Timestamp ts) return ts.toLocalDateTime();
        if (value instanceof LocalDateTime ldt) return ldt;
        return null;
    }
}