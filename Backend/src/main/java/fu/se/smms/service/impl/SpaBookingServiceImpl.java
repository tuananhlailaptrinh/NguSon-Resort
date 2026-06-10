package fu.se.smms.service.impl;

import fu.se.smms.dto.AvailableSlotDTO;
import fu.se.smms.dto.ExtraSpaBookingRequestDTO;
import fu.se.smms.dto.SpaBookingRequestDTO;
import fu.se.smms.dto.SpaBookingResponseDTO;
import fu.se.smms.entity.RoomBooking;
import fu.se.smms.entity.SpaBooking;
import fu.se.smms.entity.SpaService;
import fu.se.smms.entity.TreatmentRoom;
import fu.se.smms.entity.User;
import fu.se.smms.repository.RoomBookingRepository;
import fu.se.smms.repository.SpaBookingRepository;
import fu.se.smms.repository.SpaServiceRepository;
import fu.se.smms.repository.TreatmentRoomRepository;
import fu.se.smms.repository.UserRepository;
import fu.se.smms.service.SchedulingService;
import fu.se.smms.service.SpaBookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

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
        booking.setStatus("BOOKED");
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

        SpaBooking booking = new SpaBooking();
        booking.setUser(guest);
        booking.setRoomBooking(roomBooking);
        booking.setSpaService(spaService);
        booking.setTherapist(therapist);
        booking.setTreatmentRoom(room);
        booking.setStartDateTime(request.getBookingDate().atTime(chosenSlot.getStartTime()));
        booking.setEndDateTime(request.getBookingDate().atTime(chosenSlot.getEndTime()));
        booking.setStatus("BOOKED");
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
        dto.setTherapistId(booking.getTherapist() != null ? booking.getTherapist().getUserId
                () : null);
        dto.setTherapistName(booking.getTherapist() != null ? booking.getTherapist().getFullName() : null);
        dto.setRoomId(booking.getTreatmentRoom() != null ? booking.getTreatmentRoom().getTreatmentRoomId() : null);
        dto.setRoomName(booking.getTreatmentRoom() != null ? booking.getTreatmentRoom().getRoomName() : null);
        dto.setBookingDate(booking.getStartDateTime().toLocalDate());
        dto.setStartTime(booking.getStartDateTime().toLocalTime());
        dto.setEndTime(booking.getEndDateTime().toLocalTime());
        dto.setStatus(booking.getStatus());
        return dto;
    }
}