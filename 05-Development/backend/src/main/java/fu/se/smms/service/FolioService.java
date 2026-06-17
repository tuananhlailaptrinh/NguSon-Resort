package fu.se.smms.service;

import fu.se.smms.entity.Booking;

import java.math.BigDecimal;

public interface FolioService {
    void postSpaChargeToFolio(Booking booking, BigDecimal amount);
}
