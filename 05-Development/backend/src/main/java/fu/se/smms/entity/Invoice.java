package fu.se.smms.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "invoice")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Invoice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "invoice_id")
    private Integer invoiceId;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @OneToOne
    @JoinColumn(name = "room_booking_id", nullable = false, unique = true)
    private RoomBooking roomBooking;

    @Column(name = "room_subtotal", nullable = false)
    private BigDecimal roomSubtotal;

    @Column(name = "spa_subtotal", nullable = false)
    private BigDecimal spaSubtotal;

    @Column(name = "food_subtotal", nullable = false)
    private BigDecimal foodSubtotal;

    @Column(name = "tax_and_fees", nullable = false)
    private BigDecimal taxAndFees;

    @Column(name = "final_amount", nullable = false)
    private BigDecimal finalAmount;

    @Column(name = "deposit_amount", nullable = false)
    private BigDecimal depositAmount;

    @Column(name = "amount_due", nullable = false)
    private BigDecimal amountDue;

    @Column(name = "status", nullable = false)
    private String status;

    @Column(name = "vnpay_tran_id")
    private String vnpayTranId;

    @Column(name = "payment_time")
    private LocalDateTime paymentTime;
}
