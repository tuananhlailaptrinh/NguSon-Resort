package fu.se.smms.service.impl;

import fu.se.smms.entity.Voucher;
import fu.se.smms.exception.BusinessException;
import fu.se.smms.repository.VoucherRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class VoucherServiceImplTest {

    @Mock
    private VoucherRepository voucherRepository;

    @InjectMocks
    private VoucherServiceImpl voucherService;

    private Voucher expiredVoucher;
    private Voucher validVoucher;

    @BeforeEach
    void setUp() {
        validVoucher = new Voucher();
        validVoucher.setVoucherId(1);
        validVoucher.setCode("VALID10");
        validVoucher.setStatus("ACTIVE");
        validVoucher.setDiscountType("PERCENTAGE");
        validVoucher.setDiscountValue(new BigDecimal("10"));
        validVoucher.setStartDate(LocalDateTime.now().minusDays(5));
        validVoucher.setExpiryDate(LocalDateTime.now().plusDays(5));
        validVoucher.setUsedCount(0);
        validVoucher.setUsageLimit(100);

        expiredVoucher = new Voucher();
        expiredVoucher.setVoucherId(2);
        expiredVoucher.setCode("EXPIRED10");
        expiredVoucher.setStatus("ACTIVE");
        expiredVoucher.setDiscountType("PERCENTAGE");
        expiredVoucher.setDiscountValue(new BigDecimal("10"));
        expiredVoucher.setStartDate(LocalDateTime.now().minusDays(10));
        expiredVoucher.setExpiryDate(LocalDateTime.now().minusDays(1)); // Has expired 1 day ago
        expiredVoucher.setUsedCount(0);
        expiredVoucher.setUsageLimit(100);
    }

    @Test
    @DisplayName("Kiểm thử: Voucher quá hạn KHÔNG THỂ sử dụng và ném ra ngoại lệ VOUCHER_EXPIRED")
    void validateAndGetVoucher_ExpiredVoucher_ThrowsBusinessException() {
        when(voucherRepository.findByCodeIgnoreCase("EXPIRED10")).thenReturn(Optional.of(expiredVoucher));

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            voucherService.validateAndGetVoucher("EXPIRED10", new BigDecimal("500000"));
        });

        assertEquals("VOUCHER_EXPIRED", exception.getCode());
        assertEquals("Mã giảm giá đã hết hạn sử dụng.", exception.getMessage());
    }

    @Test
    @DisplayName("Kiểm thử: Voucher còn hạn THÀNH CÔNG áp dụng")
    void validateAndGetVoucher_ValidVoucher_Success() {
        when(voucherRepository.findByCodeIgnoreCase("VALID10")).thenReturn(Optional.of(validVoucher));

        Voucher result = voucherService.validateAndGetVoucher("VALID10", new BigDecimal("500000"));

        assertNotNull(result);
        assertEquals("VALID10", result.getCode());
    }
}
