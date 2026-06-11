package fu.se.smms.service;

import fu.se.smms.dto.ExtraSpaBookingRequestDTO;
import fu.se.smms.dto.SpaBookingRequestDTO;
import fu.se.smms.dto.SpaBookingResponseDTO;
import fu.se.smms.dto.TherapistAppointmentDTO;
import fu.se.smms.entity.SpaBooking;

import java.util.List;

public interface SpaBookingService {
    SpaBookingResponseDTO bookSpa(SpaBookingRequestDTO request);

    SpaBookingResponseDTO bookExtraSpa(ExtraSpaBookingRequestDTO request);

    List<TherapistAppointmentDTO> getTherapistAppointments(Long therapistId);

    SpaBooking updateStatus(Long bookingId, String status);
}