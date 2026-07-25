package fu.se.smms.service.impl;

import fu.se.smms.dto.ArrivalDTO;
import fu.se.smms.entity.Room;
import fu.se.smms.entity.RoomBooking;
import fu.se.smms.entity.RoomBookingDetail;
import fu.se.smms.entity.User;
import fu.se.smms.entity.RoomType;
import fu.se.smms.exception.BusinessException;
import fu.se.smms.repository.RoomBookingRepository;
import fu.se.smms.repository.RoomRepository;
import fu.se.smms.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.HashSet;
import fu.se.smms.dto.CheckInRequestDTO;
import fu.se.smms.dto.GuestResidencyDTO;

/**
 * Implementation of check-in logic.
 * Covers RESORT-M2-TC-004 (Identity requirement) and RESORT-M2-TC-005 (Room state → OCCUPIED).
 *
 * Business Rules enforced:
 *   BR-12: Booking must be in CONFIRMED status to check in.
 *   BR-13: Identity document (CCCD / Passport) is mandatory for check-in (Residence Law 2020).
 *   BR-13b: All rooms linked to the booking must be set to OCCUPIED after successful check-in.
 */
@Service
public class CheckInServiceImpl {

    /** Status required before a booking can proceed to check-in (BR-12). */
    private static final String CHECKIN_STATUS_REQUIRED = "CONFIRMED";

    /** Status applied to the booking after successful check-in. */
    private static final String CHECKIN_STATUS_CHECKED_IN = "CHECKED_IN";

    /** Room state applied to all associated rooms after check-in (BR-13b). */
    private static final String ROOM_STATUS_OCCUPIED = "OCCUPIED";

    @Autowired
    private RoomBookingRepository roomBookingRepository;

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private fu.se.smms.repository.AccompanyingGuestRepository accompanyingGuestRepository;

    @Autowired
    private fu.se.smms.service.FileStorageService fileStorageService;

    /**
     * Perform guest check-in with document photos upload (Multipart).
     */
    @Transactional
    public void performCheckInWithImages(
            CheckInRequestDTO request,
            org.springframework.web.multipart.MultipartFile primaryFrontImage,
            org.springframework.web.multipart.MultipartFile primaryBackImage,
            org.springframework.web.multipart.MultipartHttpServletRequest httpServletRequest) {

        Integer bookingId = request.getBookingId();
        if (bookingId == null) {
            throw new BusinessException(
                    "CHECKIN-MISSING-ID", HttpStatus.BAD_REQUEST,
                    "Vui lòng chọn đặt phòng cần thực hiện check-in.");
        }

        // 1. Lookup booking
        RoomBooking booking = roomBookingRepository.findById(bookingId)
                .orElseThrow(() -> new BusinessException(
                        "CHECKIN-001", HttpStatus.NOT_FOUND,
                        "Không tìm thấy đặt phòng với ID: " + bookingId));

        // 2. BR-12: Booking must be CONFIRMED
        if (!CHECKIN_STATUS_REQUIRED.equals(booking.getStatus())) {
            throw new BusinessException(
                    "CHECKIN-003", HttpStatus.CONFLICT,
                    "Chỉ có thể làm thủ tục nhận phòng cho đặt phòng ở trạng thái CONFIRMED. " +
                    "Trạng thái hiện tại: " + booking.getStatus());
        }

        // 2b. Only allow check-in on or after check-in date
        java.time.LocalDate today = java.time.LocalDate.now();
        java.time.LocalDate checkInDate = booking.getCheckInDate() != null ? booking.getCheckInDate().toLocalDate() : today;
        if (today.isBefore(checkInDate)) {
            throw new BusinessException(
                    "CHECKIN-004", HttpStatus.BAD_REQUEST,
                    "Chưa đến ngày nhận phòng (Check-in). Ngày nhận phòng đăng ký: " +
                    checkInDate.format(java.time.format.DateTimeFormatter.ofPattern("dd/MM/yyyy")));
        }

        String identityDocument = request.getIdentityDocument();
        String docType = request.getDocumentType() != null ? request.getDocumentType().toUpperCase() : "CCCD";
        java.util.List<fu.se.smms.dto.AccompanyingGuestDTO> accompanyingGuests = request.getAccompanyingGuests();

        booking.setDocumentType(docType);

        // Upload primary guest images
        String pFrontUrl = request.getIdentityFrontImageUrl();
        if (primaryFrontImage != null && !primaryFrontImage.isEmpty()) {
            pFrontUrl = fileStorageService.storeFile(primaryFrontImage);
        }
        String pBackUrl = request.getIdentityBackImageUrl();
        if (primaryBackImage != null && !primaryBackImage.isEmpty()) {
            pBackUrl = fileStorageService.storeFile(primaryBackImage);
        }

        // Validate mandatory document photos for primary guest
        if (pFrontUrl == null || pFrontUrl.isBlank()) {
            throw new BusinessException("CHECKIN-002A", HttpStatus.BAD_REQUEST,
                    "Vui lòng cung cấp ảnh mặt trước " + ("PASSPORT".equals(docType) ? "Hộ chiếu" : "Căn cước công dân") + " của khách chính.");
        }
        if ("CCCD".equals(docType) && (pBackUrl == null || pBackUrl.isBlank())) {
            throw new BusinessException("CHECKIN-002B", HttpStatus.BAD_REQUEST,
                    "Vui lòng cung cấp ảnh mặt sau Căn cước công dân của khách chính.");
        }

        booking.setIdentityFrontImageUrl(pFrontUrl);
        booking.setIdentityBackImageUrl("CCCD".equals(docType) ? pBackUrl : null);

        // 3. BR-13: Identity document is required for primary guest (Residence Law 2020)
        if (identityDocument == null || identityDocument.isBlank()) {
            throw new BusinessException(
                    "CHECKIN-002", HttpStatus.BAD_REQUEST,
                    "Thiếu thông tin căn cước / Hộ chiếu của khách chính.");
        }
        validateDocument(identityDocument, docType);
        if (accompanyingGuests != null) {
            for (fu.se.smms.dto.AccompanyingGuestDTO dto : accompanyingGuests) {
                if (dto.getIdentityDocument() != null && !dto.getIdentityDocument().isBlank()) {
                    validateDocument(dto.getIdentityDocument(), dto.getDocumentType());
                }
            }
        }

        // Check duplicate document numbers within the check-in request (form)
        Set<String> requestDocs = new HashSet<>();
        if (identityDocument != null && !identityDocument.isBlank()) {
            requestDocs.add(identityDocument.trim());
        }
        if (accompanyingGuests != null) {
            for (fu.se.smms.dto.AccompanyingGuestDTO dto : accompanyingGuests) {
                String doc = dto.getIdentityDocument() != null ? dto.getIdentityDocument().trim() : "";
                if (!doc.isEmpty()) {
                    if (!requestDocs.add(doc)) {
                        throw new BusinessException("CHECKIN-007", HttpStatus.BAD_REQUEST,
                                "Phát hiện trùng lặp Số CCCD / Hộ chiếu '" + doc + "' trong danh sách khách check-in.");
                    }
                }
            }
        }

        // Clear existing accompanying guests for this booking
        if (bookingId != null) {
            accompanyingGuestRepository.deleteByBookingId(bookingId);
        }

        // Save main guest as an AccompanyingGuest entry
        User guest = booking.getUser();
        fu.se.smms.entity.AccompanyingGuest mainGuestObj = new fu.se.smms.entity.AccompanyingGuest();
        mainGuestObj.setBookingId(bookingId);
        mainGuestObj.setFullName(guest != null ? guest.getFullName() : "Khách chính");
        mainGuestObj.setIdentityDocument(identityDocument != null ? identityDocument.trim() : null);
        mainGuestObj.setRelationship("Người đăng ký");
        mainGuestObj.setIsChild(false);
        mainGuestObj.setDocumentType(docType);
        mainGuestObj.setIdentityFrontImageUrl(pFrontUrl);
        mainGuestObj.setIdentityBackImageUrl("CCCD".equals(docType) ? pBackUrl : null);
        accompanyingGuestRepository.save(mainGuestObj);

        // Process accompanying guests
        accompanyingGuests = request.getAccompanyingGuests();
        if (accompanyingGuests != null && !accompanyingGuests.isEmpty()) {
            for (int i = 0; i < accompanyingGuests.size(); i++) {
                fu.se.smms.dto.AccompanyingGuestDTO dto = accompanyingGuests.get(i);
                if (dto.getFullName() == null || dto.getFullName().isBlank()) continue;

                fu.se.smms.entity.AccompanyingGuest guestObj = new fu.se.smms.entity.AccompanyingGuest();
                guestObj.setBookingId(bookingId);
                guestObj.setFullName(dto.getFullName().trim());
                guestObj.setRelationship(dto.getRelationship() != null ? dto.getRelationship().trim() : "Khách đi cùng");
                boolean isChild = Boolean.TRUE.equals(dto.getIsChild());
                guestObj.setIsChild(isChild);

                if (!isChild) {
                    String accDocType = dto.getDocumentType() != null ? dto.getDocumentType().toUpperCase() : "CCCD";
                    guestObj.setDocumentType(accDocType);

                    // Extract files if available
                    String frontUrl = dto.getFrontImageUrl();
                    String backUrl = dto.getBackImageUrl();

                    if (httpServletRequest != null) {
                        org.springframework.web.multipart.MultipartFile accFrontFile = httpServletRequest.getFile("acc_" + i + "_frontImage");
                        org.springframework.web.multipart.MultipartFile accBackFile = httpServletRequest.getFile("acc_" + i + "_backImage");
                        if (accFrontFile != null && !accFrontFile.isEmpty()) {
                            frontUrl = fileStorageService.storeFile(accFrontFile);
                        }
                        if (accBackFile != null && !accBackFile.isEmpty()) {
                            backUrl = fileStorageService.storeFile(accBackFile);
                        }
                    }

                    if (frontUrl == null || frontUrl.isBlank()) {
                        throw new BusinessException("CHECKIN-006A", HttpStatus.BAD_REQUEST,
                                "Vui lòng cung cấp ảnh mặt trước giấy tờ cho người đi cùng: " + dto.getFullName());
                    }
                    if ("CCCD".equals(accDocType) && (backUrl == null || backUrl.isBlank())) {
                        throw new BusinessException("CHECKIN-006B", HttpStatus.BAD_REQUEST,
                                "Vui lòng cung cấp ảnh mặt sau CCCD cho người đi cùng: " + dto.getFullName());
                    }

                    guestObj.setIdentityFrontImageUrl(frontUrl);
                    guestObj.setIdentityBackImageUrl("CCCD".equals(accDocType) ? backUrl : null);
                    guestObj.setIdentityDocument(dto.getIdentityDocument() != null ? dto.getIdentityDocument().trim() : null);
                }

                accompanyingGuestRepository.save(guestObj);
            }
        }

        // Update booking status to CHECKED_IN
        booking.setStatus("CHECKED_IN");
        roomBookingRepository.save(booking);

        // Update all rooms linked to booking to OCCUPIED
        List<Room> rooms = roomRepository.findRoomsByBookingId(bookingId);
        for (Room room : rooms) {
            room.setStatus("OCCUPIED");
            roomRepository.save(room);
        }
    }

    /**
     * Perform guest check-in (Legacy JSON endpoint).
     */
    @Transactional
    public void performCheckIn(CheckInRequestDTO request) {
        performCheckInWithImages(request, null, null, null);
    }

    private void validateDocument(String doc, String docType) {
        if (doc == null || doc.isBlank()) {
            return;
        }
        String cleanDoc = doc.trim();
        if ("PASSPORT".equalsIgnoreCase(docType)) {
            if (!cleanDoc.matches("^[A-Z0-9]{1,9}$")) {
                throw new BusinessException("CHECKIN-008", HttpStatus.BAD_REQUEST,
                        "Số Hộ chiếu không hợp lệ: '" + cleanDoc + "'. Hộ chiếu chỉ được chứa ký tự viết hoa và chữ số, tối đa 9 ký tự.");
            }
        } else {
            // Default to CCCD validation
            if (!cleanDoc.matches("^0\\d{11}$")) {
                throw new BusinessException("CHECKIN-009", HttpStatus.BAD_REQUEST,
                        "Số Căn cước công dân không hợp lệ: '" + cleanDoc + "'. CCCD phải có đúng 12 chữ số và bắt đầu bằng số 0.");
            }
        }
    }

    /**
     * UC08: Get arrivals dashboard data — all active bookings (CONFIRMED, PENDING_DEPOSIT, CHECKED_IN).
     * Lễ tân can see the list of guests expected to check-in.
     *
     * @return List of ArrivalDTO objects.
     */
    @Transactional(readOnly = true)
    public List<ArrivalDTO> getArrivals() {
        List<RoomBooking> bookings = roomBookingRepository.findAllActiveBookings();
        List<ArrivalDTO> arrivals = new ArrayList<>();

        for (RoomBooking booking : bookings) {
            ArrivalDTO dto = new ArrivalDTO();
            dto.setBookingId(booking.getBookingId());
            dto.setCheckInDate(booking.getCheckInDate());
            dto.setCheckOutDate(booking.getCheckOutDate());
            dto.setDepositPaid(booking.getTotalDeposit());
            dto.setStatus(booking.getStatus());
            dto.setSpecialRequests(booking.getSpecialRequests());
            dto.setGuestsCount(booking.getGuestsCount());
            dto.setChildrenCount(booking.getChildrenCount());

            // Guest info
            User guest = booking.getUser();
            if (guest != null) {
                dto.setGuestName(guest.getFullName());
                dto.setGuestEmail(guest.getEmail());
                dto.setGuestPhone(guest.getPhone());
            }

            // Package info
            if (booking.getRetreatPackage() != null) {
                dto.setPackageName(booking.getRetreatPackage().getName());
            }

            // Room info (from all details)
            List<RoomBookingDetail> details = booking.getDetails();
            if (details != null && !details.isEmpty()) {
                String roomNumbers = details.stream()
                        .map(RoomBookingDetail::getRoom)
                        .filter(java.util.Objects::nonNull)
                        .map(Room::getRoomNumber)
                        .collect(java.util.stream.Collectors.joining(", "));
                dto.setRoomNumber(roomNumbers);

                String roomTypes = details.stream()
                        .map(RoomBookingDetail::getRoom)
                        .filter(java.util.Objects::nonNull)
                        .map(Room::getRoomType)
                        .filter(java.util.Objects::nonNull)
                        .map(RoomType::getTypeName)
                        .distinct()
                        .collect(java.util.stream.Collectors.joining(", "));
                dto.setRoomTypeName(roomTypes);
            }

            arrivals.add(dto);
        }

        return arrivals;
    }

    @Transactional(readOnly = true)
    public List<GuestResidencyDTO> getAllGuests() {
        List<fu.se.smms.entity.AccompanyingGuest> guests = accompanyingGuestRepository.findAll();
        List<GuestResidencyDTO> arrivals = new ArrayList<>();

        for (fu.se.smms.entity.AccompanyingGuest g : guests) {
            GuestResidencyDTO dto = new GuestResidencyDTO();
            dto.setGuestId(g.getGuestId());
            dto.setBookingId(g.getBookingId());
            dto.setFullName(g.getFullName());
            dto.setIdentityDocument(g.getIdentityDocument());
            dto.setRelationship(g.getRelationship());
            dto.setIsChild(g.getIsChild());
            dto.setDocumentType(g.getDocumentType());
            dto.setIdentityFrontImageUrl(g.getIdentityFrontImageUrl());
            dto.setIdentityBackImageUrl(g.getIdentityBackImageUrl());
            dto.setCreatedAt(g.getCreatedAt());

            // Fetch booking info
            if (g.getBookingId() != null) {
                roomBookingRepository.findById(g.getBookingId()).ifPresent(booking -> {
                    User rep = booking.getUser();
                    if (rep != null) {
                        dto.setRepresentativeName(rep.getFullName());
                        dto.setRepresentativePhone(rep.getPhone());
                        dto.setRepresentativeEmail(rep.getEmail());
                    }

                    // Fetch rooms linked to this booking
                    List<Room> rooms = roomRepository.findRoomsByBookingId(booking.getBookingId());
                    if (rooms != null && !rooms.isEmpty()) {
                        List<String> roomNumbers = new ArrayList<>();
                        for (Room r : rooms) {
                            roomNumbers.add(r.getRoomNumber());
                        }
                        dto.setRoomNumber(String.join(", ", roomNumbers));
                    }
                });
            }

            arrivals.add(dto);
        }

        return arrivals;
    }
}
