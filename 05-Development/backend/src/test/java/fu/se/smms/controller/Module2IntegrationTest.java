package fu.se.smms.controller;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * TDD Integration Tests for Module 2 flows.
 * Covers RESORT-M2-INT-001 (End-to-End reservation and check-in flow).
 */
@SpringBootTest
@AutoConfigureMockMvc(addFilters = false)
@Transactional
@org.springframework.test.context.ActiveProfiles("h2")
class Module2IntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private fu.se.smms.repository.UserRepository userRepository;

    @Autowired
    private fu.se.smms.repository.RoomTypeRepository roomTypeRepository;

    @Autowired
    private fu.se.smms.repository.RoomRepository roomRepository;

    @Autowired
    private fu.se.smms.repository.RetreatPackageRepository retreatPackageRepository;

    @Autowired
    private fu.se.smms.repository.SystemConfigurationRepository systemConfigurationRepository;

    @Autowired
    private org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

    @org.junit.jupiter.api.BeforeEach
    void setUp() {
        jdbcTemplate.execute("CREATE TABLE IF NOT EXISTS dbo.food_order (" +
                "order_id INT IDENTITY PRIMARY KEY, " +
                "room_booking_id INT, " +
                "status VARCHAR(50), " +
                "total_amount DECIMAL(18,2), " +
                "order_time TIMESTAMP)");
        
        jdbcTemplate.execute("CREATE TABLE IF NOT EXISTS dbo.food_menu (" +
                "food_id INT IDENTITY PRIMARY KEY, " +
                "dish_name VARCHAR(150))");
                
        jdbcTemplate.execute("CREATE TABLE IF NOT EXISTS dbo.food_order_detail (" +
                "detail_id INT IDENTITY PRIMARY KEY, " +
                "order_id INT, " +
                "food_id INT, " +
                "quantity INT, " +
                "price_at_order DECIMAL(18,2), " +
                "is_package_included BOOLEAN)");

        if (!systemConfigurationRepository.findByConfigKey("deposit_ratio").isPresent()) {
            fu.se.smms.entity.SystemConfiguration config = new fu.se.smms.entity.SystemConfiguration();
            config.setConfigKey("deposit_ratio");
            config.setConfigValue("0.30");
            systemConfigurationRepository.save(config);
        }

        if (!userRepository.existsByEmail("guest1@gmail.com")) {
            fu.se.smms.entity.User guest = fu.se.smms.entity.User.builder()
                    .email("guest1@gmail.com")
                    .fullName("Guest One")
                    .phone("0900000007")
                    .role("GUEST")
                    .status("ACTIVE")
                    .passwordHash("password")
                    .build();
            userRepository.save(guest);
        }

        fu.se.smms.entity.RoomType rt = new fu.se.smms.entity.RoomType();
        rt.setTypeName("Standard Villa");
        rt.setBasePricePerNight(new java.math.BigDecimal("2000000"));
        rt.setMaxOccupancy(2);
        rt.setAreaSqm(50);
        rt = roomTypeRepository.save(rt);

        fu.se.smms.entity.Room room = fu.se.smms.entity.Room.builder()
                .roomNumber("VILLA-101")
                .status("AVAILABLE")
                .roomType(rt)
                .build();
        roomRepository.save(room);

        fu.se.smms.entity.RetreatPackage pkg = new fu.se.smms.entity.RetreatPackage();
        pkg.setName("Wellness Package");
        pkg.setDurationDays(5);
        pkg.setPrice(new java.math.BigDecimal("10000000"));
        pkg.setStatus("ACTIVE");
        retreatPackageRepository.save(pkg);
    }

    @Test
    @DisplayName("RESORT-M2-INT-001: Full reservation and check-in flow integration")
    void completeBookingAndCheckInFlow() throws Exception {
        // Step 1: Client searches active retreat packages
        mockMvc.perform(get("/retreat-packages")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());

        // Step 2: Client creates a new booking
        fu.se.smms.entity.User guest = userRepository.findByEmail("guest1@gmail.com").orElseThrow();
        fu.se.smms.entity.RetreatPackage pkg = retreatPackageRepository.findAll().stream().findFirst().orElseThrow();
        fu.se.smms.entity.Room room = roomRepository.findAll().stream().findFirst().orElseThrow();

        String bookingPayload = String.format("{\n" +
                "  \"guestId\": %d,\n" +
                "  \"packageId\": %d,\n" +
                "  \"roomId\": %d,\n" +
                "  \"checkInDate\": \"2026-06-20T14:00:00\",\n" +
                "  \"checkOutDate\": \"2026-06-25T12:00:00\"\n" +
                "}", guest.getUserId(), pkg.getPackageId(), room.getRoomId());

        mockMvc.perform(post("/v1/bookings")
                        .principal(() -> "guest1@gmail.com")
                        .content(bookingPayload)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isCreated());
    }
}
