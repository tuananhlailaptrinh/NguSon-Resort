package fu.se.smms.service.impl;

import fu.se.smms.dto.MedicalProfileDTO;
import fu.se.smms.dto.ScheduleDTO;
import fu.se.smms.entity.MedicalProfile;
import fu.se.smms.entity.SpaBooking;
import fu.se.smms.entity.SpaBookingStatus;
import fu.se.smms.repository.MedicalProfileRepository;
import fu.se.smms.repository.SpaBookingRepository;
import fu.se.smms.service.TherapistService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class TherapistServiceImpl implements TherapistService {

    @Autowired
    private SpaBookingRepository spaBookingRepository;

    @Autowired
    private MedicalProfileRepository medicalProfileRepository;

    @Override
    public List<ScheduleDTO> getDailySchedule(Integer therapistId, LocalDate date) {
        List<SpaBooking> bookings = spaBookingRepository.findAll();
        List<ScheduleDTO> result = new ArrayList<>();

        for (SpaBooking booking : bookings) {
            if (booking.getTherapist() != null
                    && booking.getTherapist().getUserId().equals(therapistId)
                    && booking.getStartDatetime().toLocalDate().equals(date)) {

                ScheduleDTO dto = new ScheduleDTO();
                dto.setScheduleId(booking.getSpaBookingId());
                dto.setStaffId(booking.getTherapist().getUserId());
                dto.setStaffName(booking.getTherapist().getFullName());
                dto.setWorkDate(date);
                dto.setShiftStart(booking.getStartDatetime().toLocalTime());
                dto.setShiftEnd(booking.getEndDatetime().toLocalTime());
                dto.setStatus(booking.getStatus() != null ? booking.getStatus().name() : null);

                result.add(dto);
            }
        }

        return result;
    }

    @Override
    public MedicalProfileDTO getGuestMedicalProfile(Integer userId) {
        MedicalProfile profile = medicalProfileRepository.findByUser_UserId(userId)
                .orElseThrow(() -> new RuntimeException("Medical profile not found"));

        MedicalProfileDTO dto = new MedicalProfileDTO();
        dto.setUserId(profile.getUser().getUserId());
        dto.setUserFullName(profile.getUser().getFullName());
        dto.setPhysicalCondition(decrypt(profile.getPhysicalConditionEncrypted()));
        dto.setFoodAllergies(decrypt(profile.getFoodAllergiesEncrypted()));
        dto.setExplicitConsentSigned(profile.getExplicitConsentSigned());

        return dto;
    }

    private String decrypt(String encrypted) {
        if (encrypted == null || encrypted.isBlank()) return null;
        return encrypted;
    }

    @Override
    public void updateBookingStatus(Integer bookingId, String status) {
        SpaBooking booking = spaBookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        booking.setStatus(SpaBookingStatus.valueOf(status));
        spaBookingRepository.save(booking);
    }
}