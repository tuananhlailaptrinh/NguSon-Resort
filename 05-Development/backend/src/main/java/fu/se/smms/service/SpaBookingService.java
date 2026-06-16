package fu.se.smms.service;

import fu.se.smms.dto.AutoMatchResponseDTO;
import fu.se.smms.dto.SpaBookingRequestDTO;
import fu.se.smms.dto.SpaBookingResponseDTO;
import fu.se.smms.dto.TherapistAppointmentDTO;
import fu.se.smms.dto.TherapistScheduleResponseDTO;
import fu.se.smms.entity.SpaBooking;

import java.time.LocalDateTime;
import java.util.List;

public interface SpaBookingService {
    SpaBookingResponseDTO bookSpaSession(SpaBookingRequestDTO request, String userEmail);
    SpaBookingResponseDTO bookExtraSpaService(SpaBookingRequestDTO request, String userEmail);
    AutoMatchResponseDTO getAutoMatchRecommendation(Integer spaId, LocalDateTime startDateTime);
    List<TherapistScheduleResponseDTO> getTherapistSchedule(String therapistEmail);
    List<TherapistAppointmentDTO> getTherapistAppointments(Integer therapistId);
    SpaBooking updateStatus(Integer spaBookingId, String status);
    SpaBookingResponseDTO updateBookingStatus(Integer spaBookingId, String status, String userEmail);
    List<SpaBookingResponseDTO> getCustomerBookings(String customerEmail);
    List<SpaBookingResponseDTO> getAllBookings();
}
