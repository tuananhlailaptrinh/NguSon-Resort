package fu.se.smms.controller;

import fu.se.smms.dto.ExtraSpaBookingRequestDTO;
import fu.se.smms.dto.SpaBookingRequestDTO;
import fu.se.smms.dto.SpaBookingResponseDTO;
import fu.se.smms.service.SpaBookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/spa-bookings")
@CrossOrigin(origins = "*")
public class SpaBookingController {

    @Autowired
    private SpaBookingService spaBookingService;

    @PostMapping("/book")
    public SpaBookingResponseDTO bookSpa(@RequestBody SpaBookingRequestDTO request) {
        return spaBookingService.bookSpa(request);
    }

    @PostMapping("/book-extra")
    public SpaBookingResponseDTO bookExtraSpa(@RequestBody ExtraSpaBookingRequestDTO request) {
        return spaBookingService.bookExtraSpa(request);
    }
}