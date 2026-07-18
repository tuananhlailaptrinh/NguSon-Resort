package fu.se.smms.controller;

import fu.se.smms.dto.ArrivalDTO;
import fu.se.smms.dto.CheckInRequestDTO;
import fu.se.smms.service.impl.CheckInServiceImpl;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.multipart.MultipartHttpServletRequest;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;

/**
 * REST Controller for UC08: Check-In & Arrivals Dashboard.
 *
 * Endpoints:
 *   POST /v1/check-in          — Perform guest check-in (Receptionist) with document images or JSON
 *   GET  /v1/check-in/arrivals — Get arrivals dashboard data (Receptionist)
 *
 * Authorization: Authenticated users (RECEPTIONIST, ADMIN).
 * Spring Security @EnableMethodSecurity is active — role checking via SecurityConfig.
 */
@RestController
@RequestMapping("/v1/check-in")
public class CheckInController {

    @Autowired
    private CheckInServiceImpl checkInService;

    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * UC08: Perform guest check-in.
     * Unified handler accepting both Multipart/form-data (with document images) and JSON payload.
     */
    @PostMapping
    public ResponseEntity<Map<String, String>> performCheckIn(
            HttpServletRequest request,
            @RequestParam(value = "data", required = false) String dataJson,
            @RequestPart(value = "primaryFrontImage", required = false) MultipartFile primaryFrontImage,
            @RequestPart(value = "primaryBackImage", required = false) MultipartFile primaryBackImage) {

        CheckInRequestDTO dto = null;
        MultipartHttpServletRequest multipartRequest = null;

        if (request instanceof MultipartHttpServletRequest) {
            multipartRequest = (MultipartHttpServletRequest) request;
            if (dataJson != null && !dataJson.isBlank()) {
                try {
                    dto = objectMapper.readValue(dataJson, CheckInRequestDTO.class);
                } catch (Exception e) {
                    throw new fu.se.smms.exception.BusinessException(
                            "CHECKIN-INVALID-JSON", org.springframework.http.HttpStatus.BAD_REQUEST,
                            "Dữ liệu JSON CheckInRequestDTO không hợp lệ: " + e.getMessage());
                }
            }
        } else {
            try {
                dto = objectMapper.readValue(request.getInputStream(), CheckInRequestDTO.class);
            } catch (Exception e) {
                throw new fu.se.smms.exception.BusinessException(
                        "CHECKIN-INVALID-JSON", org.springframework.http.HttpStatus.BAD_REQUEST,
                        "Dữ liệu JSON không hợp lệ: " + e.getMessage());
            }
        }

        if (dto == null) {
            throw new fu.se.smms.exception.BusinessException(
                    "CHECKIN-MISSING-DATA", org.springframework.http.HttpStatus.BAD_REQUEST,
                    "Vui lòng cung cấp dữ liệu đặt phòng cần check-in.");
        }

        if (multipartRequest != null) {
            checkInService.performCheckInWithImages(dto, primaryFrontImage, primaryBackImage, multipartRequest);
        } else {
            checkInService.performCheckIn(dto);
        }

        return ResponseEntity.ok(Map.of(
                "message", "Check-in thành công! Phòng đã được cập nhật trạng thái OCCUPIED.",
                "bookingId", String.valueOf(dto.getBookingId())));
    }

    /**
     * UC08: Arrivals Dashboard — Get all active bookings for receptionist view.
     * Returns CONFIRMED, PENDING_DEPOSIT, and CHECKED_IN bookings with guest and room info.
     *
     * @return List of ArrivalDTO objects.
     */
    @GetMapping("/arrivals")
    public ResponseEntity<List<ArrivalDTO>> getArrivals() {
        List<ArrivalDTO> arrivals = checkInService.getArrivals();
        return ResponseEntity.ok(arrivals);
    }

    @GetMapping("/guests")
    public ResponseEntity<List<fu.se.smms.dto.GuestResidencyDTO>> getGuests() {
        List<fu.se.smms.dto.GuestResidencyDTO> guests = checkInService.getAllGuests();
        return ResponseEntity.ok(guests);
    }
}
