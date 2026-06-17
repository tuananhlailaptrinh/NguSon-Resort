package fu.se.smms.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "food_order_detail")
public class FoodOrderDetail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "order_detail_id")
    private Integer orderDetailId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id")
    private FoodOrder foodOrder;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "food_id")
    private FoodMenu foodMenu;

    @Column(name = "quantity", nullable = false)
    private Integer quantity;

    @Column(name = "price_at_order", nullable = false)
    private BigDecimal priceAtOrder;

    @Column(name = "special_note")
    private String specialNote;

    @Column(name = "is_package_included", nullable = false)
    private Boolean isPackageIncluded = false;

    public FoodOrderDetail() {}

    public FoodOrderDetail(Integer orderDetailId, FoodOrder foodOrder, FoodMenu foodMenu, Integer quantity, BigDecimal priceAtOrder, String specialNote, Boolean isPackageIncluded) {
        this.orderDetailId = orderDetailId;
        this.foodOrder = foodOrder;
        this.foodMenu = foodMenu;
        this.quantity = quantity;
        this.priceAtOrder = priceAtOrder;
        this.specialNote = specialNote;
        this.isPackageIncluded = isPackageIncluded;
    }

    public static FoodOrderDetailBuilder builder() { return new FoodOrderDetailBuilder(); }

    public Integer getOrderDetailId() { return orderDetailId; }
    public void setOrderDetailId(Integer orderDetailId) { this.orderDetailId = orderDetailId; }
    public FoodOrder getFoodOrder() { return foodOrder; }
    public void setFoodOrder(FoodOrder foodOrder) { this.foodOrder = foodOrder; }
    public FoodMenu getFoodMenu() { return foodMenu; }
    public void setFoodMenu(FoodMenu foodMenu) { this.foodMenu = foodMenu; }
    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
    public BigDecimal getPriceAtOrder() { return priceAtOrder; }
    public void setPriceAtOrder(BigDecimal priceAtOrder) { this.priceAtOrder = priceAtOrder; }
    public String getSpecialNote() { return specialNote; }
    public void setSpecialNote(String specialNote) { this.specialNote = specialNote; }
    public Boolean getIsPackageIncluded() { return isPackageIncluded; }
    public void setIsPackageIncluded(Boolean isPackageIncluded) { this.isPackageIncluded = isPackageIncluded; }

    public static class FoodOrderDetailBuilder {
        private Integer orderDetailId;
        private FoodOrder foodOrder;
        private FoodMenu foodMenu;
        private Integer quantity;
        private BigDecimal priceAtOrder;
        private String specialNote;
        private Boolean isPackageIncluded;

        public FoodOrderDetailBuilder orderDetailId(Integer orderDetailId) { this.orderDetailId = orderDetailId; return this; }
        public FoodOrderDetailBuilder foodOrder(FoodOrder foodOrder) { this.foodOrder = foodOrder; return this; }
        public FoodOrderDetailBuilder foodMenu(FoodMenu foodMenu) { this.foodMenu = foodMenu; return this; }
        public FoodOrderDetailBuilder quantity(Integer quantity) { this.quantity = quantity; return this; }
        public FoodOrderDetailBuilder priceAtOrder(BigDecimal priceAtOrder) { this.priceAtOrder = priceAtOrder; return this; }
        public FoodOrderDetailBuilder specialNote(String specialNote) { this.specialNote = specialNote; return this; }
        public FoodOrderDetailBuilder isPackageIncluded(Boolean isPackageIncluded) { this.isPackageIncluded = isPackageIncluded; return this; }
        public FoodOrderDetail build() {
            return new FoodOrderDetail(orderDetailId, foodOrder, foodMenu, quantity, priceAtOrder, specialNote, isPackageIncluded);
        }
    }
}
