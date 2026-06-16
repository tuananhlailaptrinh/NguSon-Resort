package fu.se.smms.service.impl;

import fu.se.smms.dto.AvailableSlotDTO;
import fu.se.smms.dto.WorkScheduleDTO;
import fu.se.smms.entity.*;
import fu.se.smms.repository.*;
import fu.se.smms.service.SchedulingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class SchedulingServiceImpl implements SchedulingService {

    @Autowired
    private SpaServiceRepository spaServiceRepository;

    @Autowired
    private WorkScheduleRepository workScheduleRepository;

    @Autowired
    private TreatmentRoomRepository treatmentRoomRepository;

    @Autowired
    private SpaBookingRepository spaBookingRepository;

    @Autowired
    private UserRepository userRepository;
    @Override
    public List<AvailableSlotDTO> findAvailableSlots(LocalDate date, Integer serviceId) {
        SpaService service = spaServiceRepository.findById(serviceId)
                .orElseThrow(() -> new RuntimeException("Spa service not found"));

        int duration = service.getDurationMinutes();

        List<WorkSchedule> schedules = workScheduleRepository.findByWorkDate(date);
        List<TreatmentRoom> rooms = treatmentRoomRepository.findAll();
        List<SpaBooking> bookings = spaBookingRepository.findAll();

        List<AvailableSlotDTO> result = new ArrayList<>();

        for (WorkSchedule schedule : schedules) {
            LocalTime current = schedule.getShiftStart();
            LocalTime endShift = schedule.getShiftEnd();

            while (!current.plusMinutes(duration).isAfter(endShift)) {
                LocalTime slotEnd = current.plusMinutes(duration);

                for (TreatmentRoom room : rooms) {
                    if (isTherapistFree(schedule.getStaff().getUserId(), date, current, slotEnd, bookings)
                            && isRoomFree(room.getTreatmentRoomId(), date, current, slotEnd, bookings)) {

                        AvailableSlotDTO dto = new AvailableSlotDTO();
                        dto.setTherapistId(schedule.getStaff().getUserId());
                        dto.setTherapistName(schedule.getStaff().getFullName());
                        dto.setRoomId(room.getTreatmentRoomId());
                        dto.setRoomName(room.getRoomName());
                        dto.setBookingDate(date);
                        dto.setStartTime(current);
                        dto.setEndTime(slotEnd);

                        result.add(dto);
                    }
                }

                current = current.plusMinutes(30);
            }
        }

        return result;
    }

    @Override
    @Transactional(readOnly = true)
    public List<WorkScheduleDTO> getMyWorkSchedules(String date, Authentication authentication) {
        LocalDate workDate = LocalDate.parse(date);

        User therapist = userRepository.findByRole("THERAPIST")
                .stream()
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Therapist not found"));

        List<WorkSchedule> schedules =
                workScheduleRepository.findByWorkDateAndStaffUserId(workDate, therapist.getUserId());

        List<WorkScheduleDTO> result = new ArrayList<>();

        for (WorkSchedule schedule : schedules) {
            if (schedule == null || schedule.getStaff() == null) continue;

            WorkScheduleDTO dto = new WorkScheduleDTO();
            dto.setScheduleId(schedule.getScheduleId());
            dto.setStaffId(schedule.getStaff().getUserId());
            dto.setStaffName(schedule.getStaff().getFullName());
            dto.setWorkDate(schedule.getWorkDate());
            dto.setShiftStart(schedule.getShiftStart());
            dto.setShiftEnd(schedule.getShiftEnd());
            dto.setStatus(schedule.getStatus());

            result.add(dto);
        }

        return result;
    }


    private boolean isTherapistFree(Integer therapistId, LocalDate date, LocalTime start, LocalTime end, List<SpaBooking> bookings) {
        for (SpaBooking booking : bookings) {
            if (booking.getTherapist() != null
                    && booking.getTherapist().getUserId().equals(therapistId)
                    && booking.getStartDatetime().toLocalDate().equals(date)
                    && isOverlap(start, end, booking.getStartDatetime().toLocalTime(), booking.getEndDatetime().toLocalTime())) {
                return false;
            }
        }
        return true;
    }

    private boolean isRoomFree(Integer roomId, LocalDate date, LocalTime start, LocalTime end, List<SpaBooking> bookings) {
        for (SpaBooking booking : bookings) {
            if (booking.getTreatmentRoom() != null
                    && booking.getTreatmentRoom().getTreatmentRoomId().equals(roomId)
                    && booking.getStartDatetime().toLocalDate().equals(date)
                    && isOverlap(start, end, booking.getStartDatetime().toLocalTime(), booking.getEndDatetime().toLocalTime())) {
                return false;
            }
        }
        return true;
    }

    private boolean isOverlap(LocalTime newStart, LocalTime newEnd, LocalTime existStart, LocalTime existEnd) {
        return newStart.isBefore(existEnd) && newEnd.isAfter(existStart);
    }
}