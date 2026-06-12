package fu.se.smms.repository;

import fu.se.smms.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Integer> {
    
    /** Fetch all payments for an invoice sorted by creation time */
    List<Payment> findByInvoice_InvoiceIdOrderByCreatedAtAsc(Integer invoiceId);

    /** Revenue analytics: sum of paid amounts grouped by payment method */
    @Query(value = """
            SELECT payment_method, SUM(amount) as total
            FROM dbo.payment
            WHERE status = 'PAID'
            GROUP BY payment_method
            """, nativeQuery = true)
    List<Object[]> sumRevenueByPaymentMethod();

    /** Count transactions by status for dashboard */
    @Query(value = """
            SELECT status, COUNT(*) as count
            FROM dbo.payment
            GROUP BY status
            """, nativeQuery = true)
    List<Object[]> countByStatus();
}
