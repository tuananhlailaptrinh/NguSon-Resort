package fu.se.smms.service;

import fu.se.smms.entity.RoomBooking;

import java.math.BigDecimal;

public interface FolioService {
    void postSpaChargeToFolio(RoomBooking roomBooking, BigDecimal amount);
}
