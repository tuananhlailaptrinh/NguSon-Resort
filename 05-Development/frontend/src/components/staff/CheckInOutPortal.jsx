import React, { useState, useEffect } from "react";
import {
  User,
  Phone,
  Mail,
  Calendar,
  Users,
  ShieldCheck,
  CheckCircle2,
  Compass,
  Clock,
  Sparkles,
  Plus,
  Minus,
  Info,
  CalendarCheck,
  Loader2,
} from "lucide-react";
import axiosClient from "../../services/axiosClient";

const villasList = [
  {
    id: "mountain-crest-suite",
    dbRoomTypeId: 1,
    title: "Mountain Crest Suite",
    dbTypeName: "Standard Room 1 King Bed",
    description: "Hạng phòng tiêu chuẩn ấm cúng giữa sườn núi yên tĩnh. Thiết kế mộc mạc, ban công rộng ngắm sương mù thung lũng.",
    price: 1800000,
    size: "65 m²",
    capacity: "2 Người lớn",
    view: "Hướng Thung Lũng",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuB0aIPa3LmDNEguvLGV_XxtPiZUYB20kWHMY0Vwb0bMTOazp5TIZsd4Jkb_7yKWTz4GiVrq0fErmV1gX7MfKINVt8WvRikjVS7faEOcDIAEmJ1xONgQSjxiMapaNrRXRfchRMlYRst_F3ITqO4plSSuZ5PkqvOBymV6-9hxEalknOwBlQ6gOHBwobUl01yy-O9pPBz0HijtFu7y9qxNT15ndb_bw9pq-7HFMThj2J2TIpeQ11mM_pVQBJ0fU_pxf43LZmvjswucvg",
  },
  {
    id: "ocean-serenity-villa",
    dbRoomTypeId: 2,
    title: "Ocean Serenity Villa",
    dbTypeName: "Vip Villa 1-Bedroom Pool",
    description: "Biệt thự VIP có hồ bơi riêng nhìn ra biển. Vách kính đón hoàng hôn rực rỡ, tích hợp bồn tắm đá lộ thiên.",
    price: 4500000,
    size: "120 m²",
    capacity: "2 - 4 Người lớn",
    view: "Hướng Biển",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAoeWiz1-kGcqt0fw79vsYnIcRbl3CHNnMymbw9h2qgT-yoRv8_Yx4QKbtnK14fZHdDTN4iZcytvwL7t6NweM5iuvLwc5mTNohl5M6R1BPJkMUbVFihVy9LI4K_yxxRhug2zeLDZ0gxVed-P5ySqtXCe9tXqhVTJHhC_t5pusvK4-hynj0I6NbrEOPPULXJuPgp4sWBNOSoDtpv-z_2JR9-HxZedyHWaSJQD4Ke4HqkAZldzkgtOTxm66QyERY-6BLDXI5N9jCzyg",
  },
  {
    id: "presidential-suite",
    dbRoomTypeId: 3,
    title: "Presidential Luxury Suite",
    dbTypeName: "Presidential Suite 2-Bedroom",
    description: "Không gian nghỉ dưỡng thượng lưu bậc nhất. Sở hữu 2 phòng ngủ sang trọng, phòng khách lớn và sân hiên tắm nắng.",
    price: 12000000,
    size: "180 m²",
    capacity: "4 - 6 Người lớn",
    view: "Toàn Cảnh Resort",
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80",
  },
];

const servicesList = [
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

export default function CheckInOutPortal() {
  const [guestInfo, setGuestInfo] = useState({
    fullName: "",
    phone: "",
    email: "",
    idPassport: "",
    guestsCount: 2,
    healthNote: "",
    allergyNote: "",
  });

  const [dates, setDates] = useState({
    checkInDate: new Date().toISOString().split("T")[0],
    checkOutDate: new Date(Date.now() + 86400000).toISOString().split("T")[0],
  });

  const [selectedVillaId, setSelectedVillaId] = useState(villasList[0].id);
  const [selectedServiceIds, setSelectedServiceIds] = useState([]);
  const [serviceGuestCounts, setServiceGuestCounts] = useState({
    "srv-spa": 1,
    "srv-yoga": 1,
    "srv-physio": 1,
    "srv-meals": 1,
    "srv-pickup": 1,
  });

  const [allRooms, setAllRooms] = useState([]);
  const [assignedRoomId, setAssignedRoomId] = useState("");
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [nightsCount, setNightsCount] = useState(1);
  const [successData, setSuccessData] = useState(null);

  const fetchRooms = async () => {
    try {
      const res = await axiosClient.get("/rooms");
      setAllRooms(res.data || []);
    } catch (err) {
      console.error("Lỗi khi tải danh sách phòng:", err);
    }
  };

  // Fetch rooms list from Backend on mount
  useEffect(() => {
    fetchRooms();
  }, []);

  // Calculate nights
  useEffect(() => {
    const checkIn = new Date(dates.checkInDate);
    const checkOut = new Date(dates.checkOutDate);
    if (checkOut > checkIn) {
      const diff = Math.abs(checkOut - checkIn);
      const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
      setNightsCount(days);
    } else {
      setNightsCount(0);
    }
  }, [dates.checkInDate, dates.checkOutDate]);

  // Find active room type config
  const selectedVilla = villasList.find((v) => v.id === selectedVillaId);

  // Filter available rooms of selected type
  const availableRoomsForType = allRooms.filter(
    (room) =>
      room.status === "AVAILABLE" &&
      room.roomTypeName === selectedVilla?.dbTypeName
  );

  // Set default assigned room whenever filtered rooms list changes
  useEffect(() => {
    if (availableRoomsForType.length > 0) {
      setAssignedRoomId(availableRoomsForType[0].roomId.toString());
    } else {
      setAssignedRoomId("");
    }
  }, [selectedVillaId, allRooms]);

  // Calculation formulas
  const roomCost = selectedVilla ? selectedVilla.price * nightsCount : 0;
  
  let servicesCost = 0;
  const selectedServices = servicesList.filter((s) => selectedServiceIds.includes(s.id));
  selectedServices.forEach((s) => {
    const qty = serviceGuestCounts[s.id] || 1;
    if (s.type === "per-guest") {
      servicesCost += s.price * qty;
    } else if (s.type === "per-guest-per-night") {
      servicesCost += s.price * qty * nightsCount;
    } else {
      servicesCost += s.price;
    }
  });

  const subtotal = roomCost + servicesCost;
  const vat = subtotal * 0.10;
  const total = subtotal + vat;

  const handleToggleService = (srvId) => {
    setSelectedServiceIds((prev) =>
      prev.includes(srvId) ? prev.filter((id) => id !== srvId) : [...prev, srvId]
    );
  };

  const handleUpdateServiceQty = (srvId, amount) => {
    setServiceGuestCounts((prev) => ({
      ...prev,
      [srvId]: Math.max(1, (prev[srvId] || 1) + amount),
    }));
  };

  const validateForm = () => {
    const errors = {};
    if (!guestInfo.fullName.trim()) errors.fullName = "Họ tên không được để trống.";
    if (!guestInfo.phone.trim()) {
      errors.phone = "Số điện thoại không được để trống.";
    } else if (!/^[0-9+-\s]{9,12}$/.test(guestInfo.phone)) {
      errors.phone = "Số điện thoại không đúng định dạng.";
    }
    if (!guestInfo.email.trim()) {
      errors.email = "Email không được để trống.";
    } else if (!/\S+@\S+\.\S+/.test(guestInfo.email)) {
      errors.email = "Email không hợp lệ.";
    }
    if (!guestInfo.idPassport.trim()) {
      errors.idPassport = "Mã CCCD hoặc Hộ chiếu là bắt buộc.";
    }
    if (nightsCount <= 0) {
      errors.dates = "Ngày nhận phòng phải ở trước ngày trả phòng.";
    }
    if (!assignedRoomId) {
      errors.room = "Yêu cầu gán phòng vật lý trước khi Check-in.";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleConfirmAndCheckIn = async () => {
    if (!validateForm()) return;
    setIsSubmitting(true);

    try {
      // 1. Create Booking
      const bookingPayload = {
        fullName: guestInfo.fullName,
        phone: guestInfo.phone,
        email: guestInfo.email,
        packageId: null,
        roomTypeId: selectedVilla.dbRoomTypeId,
        checkInDate: dates.checkInDate + "T14:00:00",
        checkOutDate: dates.checkOutDate + "T12:00:00",
        services: selectedServices.map((s) => ({
          serviceId: s.id,
          quantity: serviceGuestCounts[s.id] || 1,
        })),
      };

      const bookingRes = await axiosClient.post("/bookings", bookingPayload);
      const savedBooking = bookingRes.data;

      // 2. Create Invoice
      const invoiceRes = await axiosClient.post(`/invoices/create?bookingId=${savedBooking.bookingId}`);
      const savedInvoice = invoiceRes.data;

      // 3. Confirm Cash Payment
      const paymentRes = await axiosClient.post(`/invoices/${savedInvoice.invoiceId}/cash-payment`);
      const paidInvoice = paymentRes.data;

      // 4. Perform Check-in
      const checkInPayload = {
        roomIds: [parseInt(assignedRoomId)],
        declarations: [
          {
            guestFullName: guestInfo.fullName,
            guestIdPassport: guestInfo.idPassport,
          },
        ],
      };

      const checkInRes = await axiosClient.post(`/bookings/${savedBooking.bookingId}/check-in`, checkInPayload);
      const finalBooking = checkInRes.data;

      // Find room details
      const assignedRoomObj = allRooms.find((r) => r.roomId === parseInt(assignedRoomId));

      setSuccessData({
        bookingId: savedBooking.bookingId,
        invoiceId: savedInvoice.invoiceId,
        roomNumber: assignedRoomObj ? assignedRoomObj.roomNumber : assignedRoomId,
        total: paidInvoice.finalAmount,
        guestName: guestInfo.fullName,
        dates: `${dates.checkInDate} → ${dates.checkOutDate}`,
        nights: nightsCount,
        roomType: selectedVilla.title,
      });

      // Refetch available rooms immediately on success
      await fetchRooms();

    } catch (err) {
      console.error("Lỗi trong quy trình Check-in:", err);
      alert("Đã xảy ra lỗi hệ thống: " + (err.response?.data?.message || err.message));
      // Sync rooms list on failure
      await fetchRooms();
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(val);
  };

  if (successData) {
    return (
      <div className="bg-white border border-primary-100 max-w-xl mx-auto p-8 text-center shadow-md animate-fade-in relative overflow-hidden rounded-none">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-400 via-primary-600 to-primary-400" />
        
        <div className="inline-flex p-3 bg-primary-50 text-primary-800 rounded-full mb-6">
          <CheckCircle2 className="h-12 w-12" />
        </div>

        <h3 className="font-serif text-2xl font-normal text-sage-900 mb-2">
          Thủ Tục Check-in Thành Công!
        </h3>
        <p className="text-sage-600 text-xs max-w-md mx-auto mb-8 font-light">
          Giao dịch đã được ghi nhận. Đã hoàn tất thủ tục khai báo tạm trú và bàn giao phòng vật lý cho khách lưu trú.
        </p>

        {/* Folio Receipt breakdown */}
        <div className="border border-primary-100 bg-primary-50/20 text-left p-6 space-y-4 mb-8 text-xs">
          <div className="flex justify-between pb-3 border-b border-primary-100">
            <span className="font-bold uppercase tracking-wider text-sage-400 text-[10px]">
              Folio Receipt (Thanh toán tại quầy)
            </span>
            <span className="font-mono text-primary-800 font-bold">
              ID: BK-{successData.bookingId}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-y-2">
            <span className="text-sage-500 font-light">Họ và tên khách:</span>
            <span className="font-semibold text-right">{successData.guestName}</span>

            <span className="text-sage-500 font-light">Lịch lưu trú:</span>
            <span className="font-semibold text-right">{successData.dates} ({successData.nights} Đêm)</span>

            <span className="text-sage-500 font-light">Hạng biệt thự:</span>
            <span className="font-semibold text-right text-primary-800">{successData.roomType}</span>

            <span className="text-sage-500 font-light">Phòng vật lý gán:</span>
            <span className="font-semibold text-right text-green-700">Phòng {successData.roomNumber}</span>

            <span className="text-sage-500 font-light">Mã hóa đơn:</span>
            <span className="font-semibold text-right font-mono">INV-{successData.invoiceId}</span>
          </div>

          <div className="pt-4 border-t border-primary-100 flex justify-between text-sm font-bold font-serif text-primary-950">
            <span>Tổng tiền đã thanh toán (Tiền mặt):</span>
            <span>{formatCurrency(successData.total)}</span>
          </div>
        </div>

        <div className="flex justify-center gap-3">
          <button
            onClick={() => {
              setSuccessData(null);
              setGuestInfo({
                fullName: "",
                phone: "",
                email: "",
                idPassport: "",
                guestsCount: 2,
                healthNote: "",
                allergyNote: "",
              });
              setSelectedServiceIds([]);
              fetchRooms();
            }}
            className="px-6 py-2.5 bg-primary-800 hover:bg-primary-900 text-white text-xs font-semibold uppercase tracking-wider"
          >
            Lập phiếu mới
          </button>
          <button
            onClick={() => window.print()}
            className="px-6 py-2.5 border border-sage-800 text-sage-800 text-xs font-semibold uppercase tracking-wider hover:bg-sage-50"
          >
            In Folio Receipt
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in text-left">
      
      {/* Left 8 columns: Input details */}
      <div className="lg:col-span-8 space-y-8">
        
        {/* Section 1: Guest registration details */}
        <section className="bg-white border border-primary-100 p-6 sm:p-8">
          <div className="flex items-center gap-2.5 mb-6 border-b border-primary-50 pb-3">
            <span className="material-symbols-outlined text-primary-700">person_add</span>
            <h3 className="font-serif text-base font-normal text-[#000812] uppercase tracking-wider">Thông Tin Khách Hàng</h3>
          </div>

          {formErrors.dates && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <Info className="h-4 w-4" /> {formErrors.dates}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
            {/* Full Name */}
            <div>
              <label className="block text-[#43474c] uppercase font-semibold text-[10px] tracking-wider mb-1.5">
                Họ và Tên <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Họ và Tên khách hàng"
                  value={guestInfo.fullName}
                  onChange={(e) => {
                    setGuestInfo({ ...guestInfo, fullName: e.target.value });
                    setFormErrors({ ...formErrors, fullName: "" });
                  }}
                  className={`w-full pl-9 pr-3 py-2 bg-stone-50/50 border text-xs focus:outline-none focus:ring-1 focus:ring-primary-400 ${
                    formErrors.fullName ? "border-red-400" : "border-primary-100"
                  }`}
                />
                <User className="h-4 w-4 text-sage-400 absolute left-3 top-2.5" />
              </div>
              {formErrors.fullName && <span className="text-[9px] text-red-500 mt-1 block">{formErrors.fullName}</span>}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-[#43474c] uppercase font-semibold text-[10px] tracking-wider mb-1.5">
                Số Điện Thoại <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="tel"
                  placeholder="0901234567"
                  value={guestInfo.phone}
                  onChange={(e) => {
                    setGuestInfo({ ...guestInfo, phone: e.target.value });
                    setFormErrors({ ...formErrors, phone: "" });
                  }}
                  className={`w-full pl-9 pr-3 py-2 bg-stone-50/50 border text-xs focus:outline-none focus:ring-1 focus:ring-primary-400 ${
                    formErrors.phone ? "border-red-400" : "border-primary-100"
                  }`}
                />
                <Phone className="h-4 w-4 text-sage-400 absolute left-3 top-2.5" />
              </div>
              {formErrors.phone && <span className="text-[9px] text-red-500 mt-1 block">{formErrors.phone}</span>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-[#43474c] uppercase font-semibold text-[10px] tracking-wider mb-1.5">
                Địa Chỉ Email <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="email"
                  placeholder="email@example.com"
                  value={guestInfo.email}
                  onChange={(e) => {
                    setGuestInfo({ ...guestInfo, email: e.target.value });
                    setFormErrors({ ...formErrors, email: "" });
                  }}
                  className={`w-full pl-9 pr-3 py-2 bg-stone-50/50 border text-xs focus:outline-none focus:ring-1 focus:ring-primary-400 ${
                    formErrors.email ? "border-red-400" : "border-primary-100"
                  }`}
                />
                <Mail className="h-4 w-4 text-sage-400 absolute left-3 top-2.5" />
              </div>
              {formErrors.email && <span className="text-[9px] text-red-500 mt-1 block">{formErrors.email}</span>}
            </div>

            {/* CCCD / Passport */}
            <div>
              <label className="block text-[#43474c] uppercase font-semibold text-[10px] tracking-wider mb-1.5">
                Số CCCD / Hộ Chiếu <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Số CCCD / Hộ Chiếu"
                  value={guestInfo.idPassport}
                  onChange={(e) => {
                    setGuestInfo({ ...guestInfo, idPassport: e.target.value });
                    setFormErrors({ ...formErrors, idPassport: "" });
                  }}
                  className={`w-full pl-9 pr-3 py-2 bg-stone-50/50 border text-xs focus:outline-none focus:ring-1 focus:ring-primary-400 ${
                    formErrors.idPassport ? "border-red-400" : "border-primary-100"
                  }`}
                />
                <ShieldCheck className="h-4 w-4 text-sage-400 absolute left-3 top-2.5" />
              </div>
              {formErrors.idPassport && <span className="text-[9px] text-red-500 mt-1 block">{formErrors.idPassport}</span>}
            </div>

            {/* Check-In Date */}
            <div>
              <label className="block text-[#43474c] uppercase font-semibold text-[10px] tracking-wider mb-1.5">
                Ngày Check-In <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={dates.checkInDate}
                  onChange={(e) => setDates({ ...dates, checkInDate: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 bg-stone-50/50 border border-primary-100 text-xs focus:outline-none focus:ring-1 focus:ring-primary-400"
                />
                <Calendar className="h-4 w-4 text-sage-400 absolute left-3 top-2.5" />
              </div>
            </div>

            {/* Check-Out Date */}
            <div>
              <label className="block text-[#43474c] uppercase font-semibold text-[10px] tracking-wider mb-1.5">
                Ngày Check-Out <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={dates.checkOutDate}
                  onChange={(e) => setDates({ ...dates, checkOutDate: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 bg-stone-50/50 border border-primary-100 text-xs focus:outline-none focus:ring-1 focus:ring-primary-400"
                />
                <Calendar className="h-4 w-4 text-sage-400 absolute left-3 top-2.5" />
              </div>
            </div>

            {/* Guest Count */}
            <div>
              <label className="block text-[#43474c] uppercase font-semibold text-[10px] tracking-wider mb-1.5">
                Số Khách Nghỉ
              </label>
              <div className="relative">
                <select
                  value={guestInfo.guestsCount}
                  onChange={(e) => setGuestInfo({ ...guestInfo, guestsCount: Number(e.target.value) })}
                  className="w-full pl-9 pr-3 py-2 bg-stone-50/50 border border-primary-100 text-xs focus:outline-none focus:ring-1 focus:ring-primary-400 appearance-none"
                >
                  <option value="1">1 Khách nghỉ</option>
                  <option value="2">2 Khách nghỉ</option>
                  <option value="3">3 Khách nghỉ</option>
                  <option value="4">4 Khách nghỉ</option>
                  <option value="5">5 Khách nghỉ</option>
                  <option value="6">Đoàn (6+ Khách)</option>
                </select>
                <Users className="h-4 w-4 text-sage-400 absolute left-3 top-2.5" />
              </div>
            </div>

            {/* Physical Room Assignment */}
            <div>
              <label className="block text-[#43474c] uppercase font-semibold text-[10px] tracking-wider mb-1.5">
                Gán Phòng Vật Lý Trống <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={assignedRoomId}
                  onChange={(e) => {
                    setAssignedRoomId(e.target.value);
                    setFormErrors({ ...formErrors, room: "" });
                  }}
                  className={`w-full pl-9 pr-3 py-2 bg-stone-50/50 border text-xs focus:outline-none focus:ring-1 focus:ring-primary-400 appearance-none ${
                    formErrors.room ? "border-red-400" : "border-primary-100"
                  }`}
                >
                  {availableRoomsForType.length > 0 ? (
                    availableRoomsForType.map((r) => (
                      <option key={r.roomId} value={r.roomId.toString()}>
                        Phòng {r.roomNumber} (Tầng {r.roomNumber.charAt(roomNumber => roomNumber.length - 3) || 1})
                      </option>
                    ))
                  ) : (
                    <option value="">-- Không có phòng trống thích hợp --</option>
                  )}
                </select>
                <CalendarCheck className="h-4 w-4 text-sage-400 absolute left-3 top-2.5" />
              </div>
              {formErrors.room && <span className="text-[9px] text-red-500 mt-1 block">{formErrors.room}</span>}
            </div>

            {/* Health note */}
            <div className="sm:col-span-2">
              <label className="block text-[#43474c] uppercase font-semibold text-[10px] tracking-wider mb-1.5">
                Tình trạng sức khỏe / Bệnh lý
              </label>
              <textarea
                placeholder="Ví dụ: Đau mỏi vai gáy, thoát vị đĩa đệm..."
                rows="2"
                value={guestInfo.healthNote}
                onChange={(e) => setGuestInfo({ ...guestInfo, healthNote: e.target.value })}
                className="w-full px-3 py-2 bg-stone-50/50 border border-primary-100 text-xs focus:outline-none focus:ring-1 focus:ring-primary-400 resize-none"
              />
            </div>

            {/* Allergy note */}
            <div className="sm:col-span-2">
              <label className="block text-[#43474c] uppercase font-semibold text-[10px] tracking-wider mb-1.5">
                Vật dụng / Món ăn gây ảnh hưởng xấu
              </label>
              <textarea
                placeholder="Ví dụ: Dị ứng đậu phộng, tôm cua, dị ứng lông động vật..."
                rows="2"
                value={guestInfo.allergyNote}
                onChange={(e) => setGuestInfo({ ...guestInfo, allergyNote: e.target.value })}
                className="w-full px-3 py-2 bg-stone-50/50 border border-primary-100 text-xs focus:outline-none focus:ring-1 focus:ring-primary-400 resize-none"
              />
            </div>
          </div>
        </section>

        {/* Section 2: Villa Room Types Selection Gallery */}
        <section className="space-y-4">
          <div className="border-b border-primary-50 pb-3 text-left">
            <h3 className="font-serif text-base font-normal text-[#000812] uppercase tracking-wider flex items-center gap-2">
              <span className="material-symbols-outlined text-primary-700">meeting_room</span>
              Chọn Hạng Phòng & Biệt Thự
            </h3>
            <p className="text-xs text-sage-500 font-light mt-1">Lựa chọn biệt thự thích hợp theo nhu cầu của khách hàng.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {villasList.map((villa) => {
              const isSelected = selectedVillaId === villa.id;
              return (
                <div
                  key={villa.id}
                  onClick={() => setSelectedVillaId(villa.id)}
                  className={`bg-white border text-left overflow-hidden flex flex-col justify-between cursor-pointer transition-all duration-300 ${
                    isSelected ? "border-primary-800 ring-1 ring-primary-800" : "border-primary-100 hover:border-primary-300"
                  }`}
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-stone-100 relative">
                    <img alt={villa.title} className="w-full h-full object-cover" src={villa.image} />
                    <div className="absolute top-2 right-2 bg-primary-850 text-white text-[9px] px-2 py-0.5 font-sans font-bold tracking-wider shadow">
                      {formatCurrency(villa.price)} / Đêm
                    </div>
                  </div>
                  <div className="p-4 flex-grow flex flex-col justify-between space-y-3">
                    <div>
                      <h4 className="font-serif text-sm font-semibold text-sage-950 mb-1">{villa.title}</h4>
                      <p className="text-[9px] font-sans font-bold text-primary-800 uppercase tracking-widest bg-primary-50 px-2 py-0.5 inline-block mb-2 rounded-none">
                        {villa.view}
                      </p>
                      <p className="text-[10px] text-sage-500 leading-normal line-clamp-3 font-light font-sans">{villa.description}</p>
                    </div>
                    <button
                      type="button"
                      className={`w-full py-1.5 text-[10px] font-semibold uppercase tracking-wider border transition-all rounded-none cursor-pointer ${
                        isSelected ? "bg-primary-950 text-white border-primary-950" : "bg-transparent text-primary-900 border-primary-900 hover:bg-primary-50"
                      }`}
                    >
                      {isSelected ? "✓ Đang Chọn" : "Chọn Hạng Này"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 3: Wellness and dining services list */}
        <section className="bg-white border border-primary-100 p-6 sm:p-8">
          <div className="flex items-center gap-2.5 mb-6 border-b border-primary-50 pb-3">
            <span className="material-symbols-outlined text-primary-700">spa</span>
            <h3 className="font-serif text-base font-normal text-[#000812] uppercase tracking-wider">
              Dịch Vụ & Tiện Ích Trị Liệu
            </h3>
          </div>

          <div className="space-y-4">
            {servicesList.map((service) => {
              const isSelected = selectedServiceIds.includes(service.id);
              const qty = serviceGuestCounts[service.id] || 1;
              return (
                <div
                  key={service.id}
                  className={`border p-4 transition-all duration-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                    isSelected ? "border-primary-700 bg-primary-50/5" : "border-primary-100 hover:border-primary-200"
                  }`}
                >
                  <div className="flex items-start gap-3 flex-grow max-w-lg">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleService(service.id)}
                      className="mt-1 h-4 w-4 text-primary-800 border-primary-300 focus:ring-primary-700 cursor-pointer"
                    />
                    <div>
                      <h4 className="font-serif text-xs sm:text-sm font-semibold text-sage-950">{service.title}</h4>
                      <p className="text-[10px] sm:text-xs text-sage-500 font-light mt-0.5">{service.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                    <div className="text-left sm:text-right flex-shrink-0">
                      <span className="font-serif font-bold text-xs sm:text-sm text-primary-900 block">
                        {formatCurrency(service.price)}
                      </span>
                      <span className="text-[9px] uppercase tracking-wider text-sage-400 font-semibold">
                        {service.type === "per-guest"
                          ? "/ Khách"
                          : service.type === "per-guest-per-night"
                          ? "/ Người / Ngày"
                          : "/ Lượt"}
                      </span>
                    </div>

                    {isSelected && (service.type === "per-guest" || service.type === "per-guest-per-night") && (
                      <div className="flex items-center border border-primary-200">
                        <button
                          type="button"
                          onClick={() => handleUpdateServiceQty(service.id, -1)}
                          className="px-2 py-1 bg-stone-50 hover:bg-stone-100 text-sage-600 border-r border-primary-200"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-3 text-xs font-semibold text-[#000812]">{qty}</span>
                        <button
                          type="button"
                          onClick={() => handleUpdateServiceQty(service.id, 1)}
                          className="px-2 py-1 bg-stone-50 hover:bg-stone-100 text-sage-600 border-l border-primary-200"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Right 4 columns: Booking Folio summary sidebar */}
      <div className="lg:col-span-4 lg:sticky lg:top-8">
        <div className="bg-[#0b1c30] text-white border border-[#000812] shadow-sm">
          <div className="bg-[#071322] p-5 border-b border-white/5">
            <h3 className="font-serif text-sm font-semibold text-white">Tóm Tắt Đặt Phòng</h3>
            <p className="text-[9px] text-[#75859d] font-semibold uppercase tracking-widest mt-1">Walk-in Folio Check-in</p>
          </div>

          <div className="p-6 space-y-5 text-xs text-[#b7c8e1] font-light">
            <div className="space-y-3 pb-4 border-b border-white/5">
              <div className="flex justify-between items-center">
                <span>Hạng phòng:</span>
                <span className="font-semibold text-white truncate max-w-[140px]" title={selectedVilla?.title}>
                  {selectedVilla?.title}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Số đêm nghỉ:</span>
                <span className="font-semibold text-white">{nightsCount} Đêm</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Số khách:</span>
                <span className="font-semibold text-white">{guestInfo.guestsCount} Người</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Số phòng gán:</span>
                <span className="font-semibold text-green-400">
                  {assignedRoomId
                    ? `Phòng ${allRooms.find((r) => r.roomId === parseInt(assignedRoomId))?.roomNumber}`
                    : "Chưa chọn"}
                </span>
              </div>
            </div>

            <div className="space-y-3 pb-4 border-b border-white/5">
              <div className="flex justify-between items-center">
                <span>Chi phí phòng:</span>
                <span className="font-semibold text-white">{formatCurrency(roomCost)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Chi phí dịch vụ:</span>
                <span className="font-semibold text-white">{formatCurrency(servicesCost)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Thuế VAT (10%):</span>
                <span className="font-semibold text-white">{formatCurrency(vat)}</span>
              </div>
            </div>

            <div className="pt-2 flex justify-between items-end">
              <span className="uppercase text-[9px] tracking-widest text-[#75859d] font-bold">Tổng Thanh Toán</span>
              <span className="font-serif text-lg font-bold text-white">{formatCurrency(total)}</span>
            </div>

            <button
              type="button"
              disabled={isSubmitting || availableRoomsForType.length === 0 || !assignedRoomId}
              onClick={handleConfirmAndCheckIn}
              className="w-full bg-primary-100 hover:bg-white text-primary-950 py-3 font-semibold uppercase tracking-widest transition-all shadow-md active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Đang xử lý...</span>
                </>
              ) : availableRoomsForType.length === 0 ? (
                <span>Không có phòng trống</span>
              ) : (
                <span>Xác Nhận & Check-in</span>
              )}
            </button>

            <p className="text-center text-[9px] text-[#75859d] italic">
              Bằng cách bấm xác nhận, khách hàng đồng ý với các nội quy nghỉ dưỡng của Ngũ Sơn Resort & Spa.
            </p>
          </div>
        </div>

        {/* Policy box */}
        <div className="mt-4 p-4 bg-stone-50 border border-primary-100 flex items-start gap-2.5">
          <Info className="h-4 w-4 text-[#775a19] flex-shrink-0 mt-0.5" />
          <div className="text-[10px] text-sage-600 leading-normal text-left">
            <strong className="block font-semibold text-sage-900 mb-0.5">Quy định nhận/trả phòng</strong>
            Giờ nhận phòng tiêu chuẩn: 14:00. Giờ trả phòng tiêu chuẩn: 12:00 trưa. Thanh toán tiền mặt được hoàn tất folio ngay tại quầy lễ tân.
          </div>
        </div>
      </div>
    </div>
  );
}
