package fu.se.smms.service;

import fu.se.smms.dto.ExtraSpaBookingRequestDTO;
import fu.se.smms.dto.SpaBookingRequestDTO;
import fu.se.smms.dto.SpaBookingResponseDTO;

public interface SpaBookingService {
    SpaBookingResponseDTO bookSpa(SpaBookingRequestDTO request);
    SpaBookingResponseDTO bookExtraSpa(ExtraSpaBookingRequestDTO request);
}