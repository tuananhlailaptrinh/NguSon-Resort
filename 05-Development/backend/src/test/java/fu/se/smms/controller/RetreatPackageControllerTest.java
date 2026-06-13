package fu.se.smms.controller;

import fu.se.smms.dto.RetreatPackageDTO;
import fu.se.smms.service.RetreatPackageService;
import fu.se.smms.config.SecurityConfig;
import fu.se.smms.config.JwtFilter;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(
        controllers = RetreatPackageController.class,
        excludeAutoConfiguration = SecurityAutoConfiguration.class,
        excludeFilters = {
                @ComponentScan.Filter(type = FilterType.ASSIGNABLE_TYPE, classes = SecurityConfig.class),
                @ComponentScan.Filter(type = FilterType.ASSIGNABLE_TYPE, classes = JwtFilter.class)
        }
)
public class RetreatPackageControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private RetreatPackageService retreatPackageService;

    @Test
    public void testGetPackages_NoGoal() throws Exception {
        RetreatPackageDTO dto1 = RetreatPackageDTO.builder()
                .id(1)
                .name("Test Package 1")
                .basePrice(BigDecimal.valueOf(1000))
                .build();
        RetreatPackageDTO dto2 = RetreatPackageDTO.builder()
                .id(2)
                .name("Test Package 2")
                .basePrice(BigDecimal.valueOf(2000))
                .build();
        List<RetreatPackageDTO> list = Arrays.asList(dto1, dto2);

        when(retreatPackageService.getAllPackages()).thenReturn(list);

        mockMvc.perform(get("/packages")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].name").value("Test Package 1"))
                .andExpect(jsonPath("$[1].name").value("Test Package 2"));
    }
}
