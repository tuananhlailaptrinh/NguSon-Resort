package fu.se.smms.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "food_menu")
public class FoodMenu {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "food_id")
    private Integer foodId;

    @Column(name = "dish_name", nullable = false)
    private String dishName;

    @Column(name = "description")
    private String description;

    @Column(name = "price", nullable = false)
    private BigDecimal price;

    @Column(name = "dietary_tags")
    private String dietaryTags;

    @Column(name = "is_today_menu", nullable = false)
    private Boolean isTodayMenu = true;

    @Column(name = "sold_out", nullable = false)
    private Boolean soldOut = false;

    @Column(name = "ingredients")
    private String ingredients;

    @Column(name = "enabled", nullable = false)
    private Boolean enabled = true;

    public FoodMenu() {}

    public FoodMenu(Integer foodId, String dishName, String description, BigDecimal price, String dietaryTags, Boolean isTodayMenu, Boolean soldOut, String ingredients, Boolean enabled) {
        this.foodId = foodId;
        this.dishName = dishName;
        this.description = description;
        this.price = price;
        this.dietaryTags = dietaryTags;
        this.isTodayMenu = isTodayMenu;
        this.soldOut = soldOut;
        this.ingredients = ingredients;
        this.enabled = enabled;
    }

    public static FoodMenuBuilder builder() { return new FoodMenuBuilder(); }

    public Integer getFoodId() { return foodId; }
    public void setFoodId(Integer foodId) { this.foodId = foodId; }
    public String getDishName() { return dishName; }
    public void setDishName(String dishName) { this.dishName = dishName; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public String getDietaryTags() { return dietaryTags; }
    public void setDietaryTags(String dietaryTags) { this.dietaryTags = dietaryTags; }
    public Boolean getIsTodayMenu() { return isTodayMenu; }
    public void setIsTodayMenu(Boolean isTodayMenu) { this.isTodayMenu = isTodayMenu; }
    public Boolean getSoldOut() { return soldOut; }
    public void setSoldOut(Boolean soldOut) { this.soldOut = soldOut; }
    public String getIngredients() { return ingredients; }
    public void setIngredients(String ingredients) { this.ingredients = ingredients; }
    public Boolean getEnabled() { return enabled; }
    public void setEnabled(Boolean enabled) { this.enabled = enabled; }

    public static class FoodMenuBuilder {
        private Integer foodId;
        private String dishName;
        private String description;
        private BigDecimal price;
        private String dietaryTags;
        private Boolean isTodayMenu;
        private Boolean soldOut;
        private String ingredients;
        private Boolean enabled;

        public FoodMenuBuilder foodId(Integer foodId) { this.foodId = foodId; return this; }
        public FoodMenuBuilder dishName(String dishName) { this.dishName = dishName; return this; }
        public FoodMenuBuilder description(String description) { this.description = description; return this; }
        public FoodMenuBuilder price(BigDecimal price) { this.price = price; return this; }
        public FoodMenuBuilder dietaryTags(String dietaryTags) { this.dietaryTags = dietaryTags; return this; }
        public FoodMenuBuilder isTodayMenu(Boolean isTodayMenu) { this.isTodayMenu = isTodayMenu; return this; }
        public FoodMenuBuilder soldOut(Boolean soldOut) { this.soldOut = soldOut; return this; }
        public FoodMenuBuilder ingredients(String ingredients) { this.ingredients = ingredients; return this; }
        public FoodMenuBuilder enabled(Boolean enabled) { this.enabled = enabled; return this; }
        public FoodMenu build() {
            return new FoodMenu(foodId, dishName, description, price, dietaryTags, isTodayMenu, soldOut, ingredients, enabled);
        }
    }
}
