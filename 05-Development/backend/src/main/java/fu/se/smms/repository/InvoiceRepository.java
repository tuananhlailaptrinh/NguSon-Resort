package fu.se.smms.repository;

import fu.se.smms.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Integer> {
    List<Invoice> findByBooking_User_UserId(Integer userId);
    List<Invoice> findByBooking_BookingId(Integer bookingId);
    Optional<Invoice> findFirstByBooking_BookingId(Integer bookingId);

    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT i FROM Invoice i WHERE i.booking.bookingId = :bookingId")
    Optional<Invoice> findByRoomBookingIdForUpdate(@Param("bookingId") Integer bookingId);

    // ─── Aggregation queries for recalculate() ──────────────────────────────

    @Query(value = """
            SELECT COALESCE(
                CASE
                    WHEN b.package_id IS NOT NULL THEN p.price
                    ELSE (
                        SELECT SUM(d.price_at_booking) * DATEDIFF(day, b.check_in_date, b.check_out_date)
                        FROM dbo.room_booking_detail d
                        WHERE d.booking_id = b.booking_id
                    )
                END,
                0
            )
            FROM dbo.booking b
            LEFT JOIN dbo.retreat_packages p ON p.package_id = b.package_id
            OUTER APPLY (
                SELECT SUM(d.price_at_booking) * DATEDIFF(day, b.check_in_date, b.check_out_date) AS room_subtotal
                FROM dbo.room_booking_detail d
                WHERE d.booking_id = b.id
            ) room_charge
            WHERE b.id = :bookingId
            """, nativeQuery = true)
    BigDecimal sumRoomSubtotal(@Param("bookingId") Integer bookingId);

    @Query(value = """
            SELECT COALESCE(SUM(price_at_booking), 0)
            FROM dbo.spa_booking
            WHERE booking_id = :bookingId
              AND is_package_included = 0
              AND status IN ('CONFIRMED', 'COMPLETED')
            """, nativeQuery = true)
    BigDecimal sumSpaSubtotal(@Param("bookingId") Integer bookingId);

    @Query(value = """
            SELECT COALESCE(SUM(d.quantity * d.price_at_order), 0)
            FROM dbo.food_order_detail d
            INNER JOIN dbo.food_order o ON o.order_id = d.order_id
            WHERE o.booking_id = :bookingId
              AND d.is_package_included = 0
              AND o.status IN ('READY', 'DELIVERED')
            """, nativeQuery = true)
    BigDecimal sumFoodSubtotal(@Param("bookingId") Integer bookingId);

    // ─── Checkout lock guard - BR-15: block checkout if pending orders exist ──

    /**
     * Returns count of spa_bookings that are NOT completed/cancelled/noshow for this booking.
     */
    @Query(value = """
            SELECT COUNT(*)
            FROM dbo.spa_booking
            WHERE booking_id = :bookingId
              AND status IN ('PENDING', 'CONFIRMED')
            """, nativeQuery = true)
    Long countPendingSpaSessions(@Param("bookingId") Integer bookingId);

    /**
     * Returns count of food_orders that are NOT in terminal states for this booking.
     */
    @Query(value = """
            SELECT COUNT(*)
            FROM dbo.food_order
            WHERE booking_id = :bookingId
              AND status IN ('PENDING', 'PREPARING')
            """, nativeQuery = true)
    Long countPendingFoodOrders(@Param("bookingId") Integer bookingId);

    // ─── UC24: Revenue Dashboard Queries (BR-27) ─────────────────────────────

    /**
     * Sum of room subtotals from PAID invoices in a given year (optionally filtered by month).
     */
    @Query(value = """
            SELECT COALESCE(SUM(ii.total_price), 0)
            FROM dbo.invoice_item ii
            INNER JOIN dbo.invoice i ON ii.invoice_id = i.id
            WHERE i.status = 'PAID'
              AND ii.item_type = 'ROOM'
              AND YEAR(i.updated_at) = :year
              AND (:month IS NULL OR MONTH(i.updated_at) = :month)
            """, nativeQuery = true)
    BigDecimal sumRoomRevenueByPeriod(@Param("year") Integer year, @Param("month") Integer month);

    @Query(value = """
            SELECT COALESCE(SUM(ii.total_price), 0)
            FROM dbo.invoice_item ii
            INNER JOIN dbo.invoice i ON ii.invoice_id = i.id
            WHERE i.status = 'PAID'
              AND ii.item_type = 'SPA'
              AND YEAR(i.updated_at) = :year
              AND (:month IS NULL OR MONTH(i.updated_at) = :month)
            """, nativeQuery = true)
    BigDecimal sumSpaRevenueByPeriod(@Param("year") Integer year, @Param("month") Integer month);

    @Query(value = """
            SELECT COALESCE(SUM(ii.total_price), 0)
            FROM dbo.invoice_item ii
            INNER JOIN dbo.invoice i ON ii.invoice_id = i.id
            WHERE i.status = 'PAID'
              AND ii.item_type = 'FOOD_BEVERAGE'
              AND YEAR(i.updated_at) = :year
              AND (:month IS NULL OR MONTH(i.updated_at) = :month)
            """, nativeQuery = true)
    BigDecimal sumFoodRevenueByPeriod(@Param("year") Integer year, @Param("month") Integer month);

    @Query(value = """
            SELECT COALESCE(SUM(ii.total_price), 0)
            FROM dbo.invoice_item ii
            INNER JOIN dbo.invoice i ON ii.invoice_id = i.id
            WHERE i.status = 'PAID'
              AND ii.item_type IN ('VAT', 'SERVICE_FEE')
              AND YEAR(i.updated_at) = :year
              AND (:month IS NULL OR MONTH(i.updated_at) = :month)
            """, nativeQuery = true)
    BigDecimal sumTaxRevenueByPeriod(@Param("year") Integer year, @Param("month") Integer month);

    /** Count PAID invoices in period */
    @Query(value = """
            SELECT COUNT(*)
            FROM dbo.invoice i
            WHERE i.status = 'PAID'
              AND YEAR(i.updated_at) = :year
              AND (:month IS NULL OR MONTH(i.updated_at) = :month)
            """, nativeQuery = true)
    Long countPaidInvoicesByPeriod(@Param("year") Integer year, @Param("month") Integer month);

    /** Count CHECKED_OUT/COMPLETED bookings in period */
    @Query(value = """
            SELECT COUNT(*)
            FROM dbo.booking b
            WHERE b.status IN ('COMPLETED', 'CHECKED_OUT')
              AND YEAR(b.check_out_date) = :year
              AND (:month IS NULL OR MONTH(b.check_out_date) = :month)
            """, nativeQuery = true)
    Long countCheckedOutBookingsByPeriod(@Param("year") Integer year, @Param("month") Integer month);

    /**
     * Monthly breakdown of revenue for chart rendering.
     */
    @Query(value = """
            SELECT
                MONTH(i.updated_at) AS month_num,
                SUM(CASE WHEN ii.item_type = 'ROOM' THEN ii.total_price ELSE 0 END) AS room_rev,
                SUM(CASE WHEN ii.item_type = 'SPA' THEN ii.total_price ELSE 0 END) AS spa_rev,
                SUM(CASE WHEN ii.item_type = 'FOOD_BEVERAGE' THEN ii.total_price ELSE 0 END) AS food_rev
            FROM dbo.invoice_item ii
            INNER JOIN dbo.invoice i ON ii.invoice_id = i.id
            WHERE i.status = 'PAID'
              AND YEAR(i.updated_at) = :year
            GROUP BY MONTH(i.updated_at)
            ORDER BY MONTH(i.updated_at)
            """, nativeQuery = true)
    List<Object[]> findMonthlyRevenueBreakdown(@Param("year") Integer year);

    // ─── UC25: Therapist Utilization ─────────────────────────────────────────

    /**
     * Therapist session summary for utilization report.
     */
    @Query(value = """
            SELECT
                c.id AS user_id,
                c.full_name,
                COUNT(sb.spa_booking_id) AS session_count,
                SUM(DATEDIFF(minute, sb.start_datetime, sb.end_datetime)) AS total_minutes
            FROM dbo.spa_booking sb
            INNER JOIN dbo.customer c ON c.id = sb.therapist_id
            WHERE sb.status = 'COMPLETED'
              AND YEAR(sb.end_datetime) = :year
              AND (:month IS NULL OR MONTH(sb.end_datetime) = :month)
            GROUP BY c.id, c.full_name
            ORDER BY total_minutes DESC
            """, nativeQuery = true)
    List<Object[]> findTherapistSessionSummary(@Param("year") Integer year, @Param("month") Integer month);

    /**
     * Scheduled working minutes per therapist from work_schedule.
     */
    @Query(value = """
            SELECT
                ws.staff_id,
                SUM(DATEDIFF(minute,
                    CAST(CAST(ws.work_date AS VARCHAR) + ' ' + CAST(ws.shift_start AS VARCHAR) AS DATETIME2),
                    CAST(CAST(ws.work_date AS VARCHAR) + ' ' + CAST(ws.shift_end AS VARCHAR)   AS DATETIME2)
                )) AS scheduled_minutes
            FROM dbo.work_schedule ws
            WHERE ws.status = 'ACTIVE'
              AND YEAR(ws.work_date) = :year
              AND (:month IS NULL OR MONTH(ws.work_date) = :month)
            GROUP BY ws.staff_id
            """, nativeQuery = true)
    List<Object[]> findTherapistScheduledMinutes(@Param("year") Integer year, @Param("month") Integer month);
}
