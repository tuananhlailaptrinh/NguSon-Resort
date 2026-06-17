package fu.se.smms.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "food_order")
public class FoodOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "order_id")
    private Integer orderId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id")
    private Booking booking;

    @Column(name = "order_time", nullable = false)
    private LocalDateTime orderTime;

    @Column(name = "status", nullable = false)
    private String status; // PENDING, PREPARING, READY, DELIVERED, CANCELLED

    @Column(name = "total_amount", nullable = false)
    private BigDecimal totalAmount;

    public FoodOrder() {}

    public FoodOrder(Integer orderId, User user, Booking booking, LocalDateTime orderTime, String status, BigDecimal totalAmount) {
        this.orderId = orderId;
        this.user = user;
        this.booking = booking;
        this.orderTime = orderTime;
        this.status = status;
        this.totalAmount = totalAmount;
    }

    public static FoodOrderBuilder builder() { return new FoodOrderBuilder(); }

    public Integer getOrderId() { return orderId; }
    public void setOrderId(Integer orderId) { this.orderId = orderId; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public Booking getBooking() { return booking; }
    public void setBooking(Booking booking) { this.booking = booking; }
    public LocalDateTime getOrderTime() { return orderTime; }
    public void setOrderTime(LocalDateTime orderTime) { this.orderTime = orderTime; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }

    public static class FoodOrderBuilder {
        private Integer orderId;
        private User user;
        private Booking booking;
        private LocalDateTime orderTime;
        private String status;
        private BigDecimal totalAmount;

        public FoodOrderBuilder orderId(Integer orderId) { this.orderId = orderId; return this; }
        public FoodOrderBuilder user(User user) { this.user = user; return this; }
        public FoodOrderBuilder booking(Booking booking) { this.booking = booking; return this; }
        public FoodOrderBuilder orderTime(LocalDateTime orderTime) { this.orderTime = orderTime; return this; }
        public FoodOrderBuilder status(String status) { this.status = status; return this; }
        public FoodOrderBuilder totalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; return this; }
        public FoodOrder build() {
            return new FoodOrder(orderId, user, booking, orderTime, status, totalAmount);
        }
    }
}
