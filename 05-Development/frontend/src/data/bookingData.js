export const MOCK_VILLAS_LIST = [
  {
    id: "wood-bungalow",
    title: "Bungalow Gỗ Hướng Suối",
    description: "Nằm ẩn mình dưới tán cây cổ thụ bên khe suối nhỏ. Thiết kế mở vách kính đón sương mai, bồn Hinoki thơm ngát.",
    price: 3200000,
    size: "65 m²",
    capacity: "2 Người lớn",
    view: "Hướng Suối",
    image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "zen-villa",
    title: "Biệt Thự Đồi Trà Thiền Định",
    description: "Tọa lạc trên đỉnh đồi lộng gió view 360 độ ra thung lũng Ngũ Sơn. Tích hợp phòng tập yoga riêng biệt và hồ bơi khoáng nóng.",
    price: 5800000,
    size: "120 m²",
    capacity: "4 Người lớn",
    view: "Thung Lũng & Đồi Trà",
    image: "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "lotus-family-villa",
    title: "Biệt Thự Gia Đình Sen Trắng",
    description: "Nằm biệt lập bên đồi thông yên tĩnh với vườn sen bao quanh. Thiết kế 3 phòng ngủ tiện nghi, phòng khách và bếp đầy đủ.",
    price: 7500000,
    size: "180 m²",
    capacity: "6 - 8 Người lớn",
    view: "Đồi Thông & Hồ Sen",
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "pebble-bungalow",
    title: "Bungalow Đá Cuội Bên Rừng",
    description: "Vách đá cuội tự nhiên mộc mạc và sang trọng sườn đồi thông. Sở hữu bồn tắm lộ thiên và mái kính ngắm sao đêm tuyệt đẹp.",
    price: 3800000,
    size: "75 m²",
    capacity: "2 Người lớn",
    view: "Rừng Thông",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
  },
];

export const SERVICES_LIST = [
  {
    id: "srv-spa",
    title: "Spa & Trị Liệu Thảo Dược Cổ Truyền",
    description: "Ngâm lá thuốc Dao Đỏ đun trong nồi đồng, massage đá nóng và xông hơi thảo mộc.",
    price: 800000,
    type: "per-guest",
  },
  {
    id: "srv-yoga",
    title: "Hatha Yoga Phục Hồi & Thiền Chuông Xoay",
    description: "Buổi thiền hành sớm mai kết hợp lớp yoga trị liệu trị liệu mỏi cổ vai gáy.",
    price: 500000,
    type: "per-guest",
  },
  {
    id: "srv-physio",
    title: "Vật Lý Trị Liệu Xương Khớp Cột Sống",
    description: "Chương trình nắn chỉnh cột sống chuyên sâu thực hiện bởi bác sĩ y khoa.",
    price: 1200000,
    type: "per-guest",
  },
  {
    id: "srv-meals",
    title: "Gói Ẩm Thực Thực Dưỡng Organic (3 bữa/ngày)",
    description: "Chế độ ăn hữu cơ thuần tự nhiên giúp đào thải độc tố cơ thể hiệu quả.",
    price: 1000000,
    type: "per-guest-per-night",
  },
  {
    id: "srv-pickup",
    title: "Xe Điện Đón Tiễn Sân Bay Đà Nẵng",
    description: "Xe sang đón tiễn hai chiều đảm bảo sự thoải mái tối đa cho hành trình.",
    price: 600000,
    type: "flat",
  },
];

export const PACKAGE_MENU_ITEMS = [
  {
    foodId: 1,
    dishName: "Organic Avocado Quinoa Salad",
    description: "Salad diêm mạch hữu cơ với bơ sáp cắt lát, hạt bí ngô và sốt chanh mật ong.",
    price: 180000,
    dietaryTags: "Vegan, Gluten-Free",
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80",
    isPackageIncluded: true,
  },
  {
    foodId: 2,
    dishName: "Ginseng Chicken Soup",
    description: "Canh gà hầm sâm và táo đỏ bổ trung ích khí, hỗ trợ phục hồi sức khỏe.",
    price: 320000,
    dietaryTags: "Keto, Healthy",
    image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=600&q=80",
    isPackageIncluded: false,
  },
  {
    foodId: 3,
    dishName: "Green Detox Juice",
    description: "Nước ép giải độc gan từ cần tây hữu cơ, táo xanh, cải xoăn và gừng.",
    price: 95000,
    dietaryTags: "Vegan, Detox",
    image: "https://images.unsplash.com/photo-1610970881699-44a5587caa90?auto=format&fit=crop&w=600&q=80",
    isPackageIncluded: true,
  },
  {
    foodId: 4,
    dishName: "Nấm nướng lá lốt cốt dừa",
    description: "Nấm đùi gà cuộn lá lốt nướng than hoa, đậu phộng rang giòn.",
    price: 320000,
    dietaryTags: "Vegan, Peanut",
    image: "https://images.unsplash.com/photo-1599021456807-25db0f974333?auto=format&fit=crop&w=600&q=80",
    isPackageIncluded: false,
  },
  {
    foodId: 5,
    dishName: "Tôm rim tỏi ớt (Món mặn)",
    description: "Tôm sú biển tươi rim tỏi ớt thơm lừng, giàu protein.",
    price: 390000,
    dietaryTags: "Healthy, Seafood",
    image: "https://images.unsplash.com/photo-1559737607-3578909a3636?auto=format&fit=crop&w=600&q=80",
    isPackageIncluded: false,
  },
];

export const MOCK_PACKAGES_LIST = [
  { packageId: 8, name: "Gói Tái Tạo Năng Lượng Nhanh", durationDays: 2, description: "Kỳ nghỉ ngắn 2 ngày 1 đêm giúp phục hồi thể chất nhanh chóng cho người bận rộn." },
  { packageId: 2, name: "Gói Trị Liệu Ngắn Ngày", durationDays: 3, description: "Phù hợp cho kỳ nghỉ cuối tuần tái tạo năng lượng." },
  { packageId: 1, name: "Gói Trị Liệu Chuyên Sâu", durationDays: 5, description: "Liệu trình phục hồi sức khỏe toàn diện trong 5 ngày." },
  { packageId: 3, name: "Gói Detox Thanh Lọc Cơ Thể", durationDays: 4, description: "Tập trung đào thải độc tố và cân bằng hệ tiêu hóa." },
  { packageId: 4, name: "Gói Yoga & Thiền Định Phục Hồi", durationDays: 3, description: "Tìm lại sự tĩnh lặng trong tâm hồn qua các buổi thiền chuông và yoga." },
  { packageId: 5, name: "Gói Trị Liệu Cột Sống Chuyên Sâu", durationDays: 5, description: "Chương trình đặc trị các vấn đề về xương khớp và cột sống." },
  { packageId: 6, name: "Gói Nghỉ Dưỡng Trường Thọ (Senior)", durationDays: 7, description: "Thiết kế riêng cho người cao tuổi với nhịp độ nhẹ nhàng, chăm sóc tận tâm." },
];

export const MEAL_PERIODS_DATA = [
  { key: "Breakfast", label: "Bữa Sáng", time: "06:30 - 09:30" },
  { key: "Lunch", label: "Bữa Trưa", time: "11:30 - 14:00" },
  { key: "Dinner", label: "Bữa Tối", time: "18:00 - 21:00" },
];
