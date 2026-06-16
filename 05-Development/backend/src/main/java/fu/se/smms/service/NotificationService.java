package fu.se.smms.service;

import fu.se.smms.entity.SpaBooking;

public interface NotificationService {
    void syncToGoogleCalendar(SpaBooking booking);
    void sendSpaReminderEmail(SpaBooking booking);
}
