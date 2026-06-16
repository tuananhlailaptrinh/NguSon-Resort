import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { listSpaServices, autoMatchSpa, bookSpaSession } from "../api/spaApi";
import {
  User,
  Phone,
  Mail,
  Calendar,
  Users,
  AlertCircle,
  Compass,
  ArrowLeft,
  Check,
  ShieldCheck,
  CheckCircle2,
  Copy,
  Info,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { colors, radius, shadows } from "../styles/designSystem";

// Mock data list for Villas (matching room items from mockData.js or rooms page)
const villasList = [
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

// Mock data list for Wellness Services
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

export default function BookingPage() {
  const navigate = useNavigate();

  // Wizard Step State: 1 = Guest Info, 2 = Select Villa & Services, 3 = Review, 4 = Payment QR
  const [step, setStep] = useState(1);

  // Toggle Mode: 'villa' (Existing Lodging booking) or 'spa' (New Spa scheduling engine)
  const [bookingMode, setBookingMode] = useState("villa");

  // Spa scheduling form state
  const [spaBookingRequest, setSpaBookingRequest] = useState({
    userId: 5, // Default guest1 Trần Khách Hàng user_id in DB
    roomBookingId: 1, // Default room booking ID in DB
    spaId: 1, // Default: Hot Volcanic Stone Massage
    therapistId: 3, // Default: Bác Sĩ Hải
    treatmentRoomId: 1, // Default: Therapy Room A
    startDateTime: new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0] + "T14:00:00",
    isPackageIncluded: true,
    autoMatch: true,
  });

  const [autoMatchedData, setAutoMatchedData] = useState(null);
  const [spaSuccessResponse, setSpaSuccessResponse] = useState(null);
  const [spaError, setSpaError] = useState("");
  const [isBookingSpa, setIsBookingSpa] = useState(false);
  const [isAutoMatching, setIsAutoMatching] = useState(false);
  const [spaServicesList, setSpaServicesList] = useState([]);

  useEffect(() => {
    if (bookingMode === "spa") {
      listSpaServices()
        .then((res) => setSpaServicesList(res.data))
        .catch((err) => console.error("Load spa services:", err));
    }
  }, [bookingMode]);

  // Status Trackers
  const [bookingStatus, setBookingStatus] = useState("DRAFT"); // DRAFT -> PENDING_PAYMENT -> CONFIRMED
  const [paymentStatus, setPaymentStatus] = useState("UNPAID"); // UNPAID -> PENDING -> PAID

  // Step 1: Guest Information
  const [guestInfo, setGuestInfo] = useState({
    fullName: "",
    phone: "",
    email: "",
    checkInDate: new Date(Date.now() + 86400000).toISOString().split("T")[0], // Tomorrow
    checkOutDate: new Date(Date.now() + 172800000).toISOString().split("T")[0], // Day after tomorrow
    guestsCount: 2,
    healthNote: "",
    specialRequest: "",
  });

  const [formErrors, setFormErrors] = useState({});

  // Step 2: Selected Room & Services
  const [selectedVillaId, setSelectedVillaId] = useState(villasList[0].id);
  const [selectedServiceIds, setSelectedServiceIds] = useState([]);

  // Copy helper
  const [copiedField, setCopiedField] = useState(null);

  // Loading States
  const [isConfirming, setIsConfirming] = useState(false);
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);

  // Calculates nights between check-in and check-out
  const [nightsCount, setNightsCount] = useState(1);

  useEffect(() => {
    const checkIn = new Date(guestInfo.checkInDate);
    const checkOut = new Date(guestInfo.checkOutDate);
    if (checkOut > checkIn) {
      const diffTime = Math.abs(checkOut - checkIn);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      setNightsCount(diffDays);
    } else {
      setNightsCount(0);
    }
  }, [guestInfo.checkInDate, guestInfo.checkOutDate]);

  // Selected Villa Info
  const selectedVilla = villasList.find((v) => v.id === selectedVillaId);

  // Calculates Pricing Breakdown
  const villaTotal = selectedVilla ? selectedVilla.price * nightsCount : 0;
  
  let servicesTotal = 0;
  const selectedServices = servicesList.filter((s) => selectedServiceIds.includes(s.id));
  
  selectedServices.forEach((s) => {
    if (s.type === "per-guest") {
      servicesTotal += s.price * guestInfo.guestsCount;
    } else if (s.type === "per-guest-per-night") {
      servicesTotal += s.price * guestInfo.guestsCount * nightsCount;
    } else {
      // flat fee
      servicesTotal += s.price;
    }
  });

  const totalAmount = villaTotal + servicesTotal;
  const depositAmount = totalAmount * 0.3; // 30% deposit
  const remainingAmount = totalAmount * 0.7; // 70% paid at counter

  // Form input validation for Step 1
  const validateStep1 = () => {
    const errors = {};
    if (!guestInfo.fullName.trim()) errors.fullName = "Vui lòng nhập họ và tên.";
    if (!guestInfo.phone.trim()) {
      errors.phone = "Vui lòng nhập số điện thoại.";
    } else if (!/^[0-9+-\s]{9,12}$/.test(guestInfo.phone)) {
      errors.phone = "Số điện thoại không hợp lệ.";
    }
    if (!guestInfo.email.trim()) {
      errors.email = "Vui lòng nhập địa chỉ email.";
    } else if (!/\S+@\S+\.\S+/.test(guestInfo.email)) {
      errors.email = "Địa chỉ email không hợp lệ.";
    }

    const checkIn = new Date(guestInfo.checkInDate);
    const checkOut = new Date(guestInfo.checkOutDate);
    
    if (checkOut <= checkIn) {
      errors.checkOutDate = "Ngày trả phòng phải sau ngày nhận phòng.";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Navigations between steps
  const handleNextStep = () => {
    if (step === 1) {
      if (validateStep1()) setStep(2);
    } else if (step === 2) {
      setStep(3);
    }
  };

  const handlePrevStep = () => {
    if (step > 1 && step < 4) {
      setStep(step - 1);
    }
  };

  // Submit Draft and go to Payment
  const handleConfirmBooking = () => {
    setIsConfirming(true);
    setTimeout(() => {
      setIsConfirming(false);
      setBookingStatus("PENDING_PAYMENT");
      setPaymentStatus("PENDING");
      setStep(4);
    }, 1800);
  };

  // Verify deposit payment QR code
  const handleVerifyPayment = () => {
    setIsVerifyingPayment(true);
    setTimeout(() => {
      setIsVerifyingPayment(false);
      setBookingStatus("CONFIRMED");
      setPaymentStatus("PAID");
    }, 2000);
  };

  // UC12: Auto match therapist & room from backend
  const handleSpaAutoMatch = () => {
    setIsAutoMatching(true);
    setSpaError("");
    setAutoMatchedData(null);

    const { spaId, startDateTime } = spaBookingRequest;
    const normalizedStart = startDateTime.length === 16 ? startDateTime + ":00" : startDateTime;
    autoMatchSpa(spaId, normalizedStart)
      .then((res) => {
        setAutoMatchedData(res.data);
        setSpaBookingRequest((prev) => ({
          ...prev,
          therapistId: res.data.therapistId,
          treatmentRoomId: res.data.treatmentRoomId,
        }));
        setIsAutoMatching(false);
      })
      .catch((err) => {
        console.error("Auto match error:", err);
        const errMsg = err.response?.data?.message || err.response?.data || "Không tìm thấy kỹ thuật viên và phòng trống phù hợp.";
        setSpaError(errMsg);
        setIsAutoMatching(false);
      });
  };

  // UC11 & UC15: Submit Spa booking to backend with Concurrency Lock & Data Minimization
  const handleSpaBookSubmit = (e) => {
    e.preventDefault();
    setIsBookingSpa(true);
    setSpaError("");
    setSpaSuccessResponse(null);

    const payload = {
      userId: spaBookingRequest.userId,
      roomBookingId: spaBookingRequest.roomBookingId,
      spaId: spaBookingRequest.spaId,
      therapistId: spaBookingRequest.autoMatch ? null : spaBookingRequest.therapistId,
      treatmentRoomId: spaBookingRequest.autoMatch ? null : spaBookingRequest.treatmentRoomId,
      startDateTime: spaBookingRequest.startDateTime.length === 16
        ? spaBookingRequest.startDateTime + ":00"
        : spaBookingRequest.startDateTime,
      isPackageIncluded: spaBookingRequest.isPackageIncluded,
    };

    bookSpaSession(payload)
      .then((res) => {
        setSpaSuccessResponse(res.data);
        setIsBookingSpa(false);
      })
      .catch((err) => {
        console.error("Spa booking error:", err);
        const errMsg = err.response?.data?.message || err.response?.data || "Giao dịch đặt lịch thất bại.";
        setSpaError(errMsg);
        setIsBookingSpa(false);
      });
  };

  // Toggle selected service add-ons
  const handleToggleService = (srvId) => {
    setSelectedServiceIds((prev) =>
      prev.includes(srvId) ? prev.filter((id) => id !== srvId) : [...prev, srvId]
    );
  };

  // Helper formatting for currency
  const formatCurrency = (val) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(val);
  };

  // Copy bank field text helper
  const handleCopyText = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // Mock QR Code SVG
  const qrCodeSvg = (
    <svg className="w-full h-full text-sage-900" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="100" rx="4" fill="white" />
      <rect x="6" y="6" width="22" height="22" stroke="currentColor" strokeWidth="4" fill="none" />
      <rect x="11" y="11" width="12" height="12" fill="currentColor" />
      <rect x="72" y="6" width="22" height="22" stroke="currentColor" strokeWidth="4" fill="none" />
      <rect x="77" y="11" width="12" height="12" fill="currentColor" />
      <rect x="6" y="72" width="22" height="22" stroke="currentColor" strokeWidth="4" fill="none" />
      <rect x="11" y="77" width="12" height="12" fill="currentColor" />
      
      <rect x="34" y="6" width="8" height="8" fill="currentColor" />
      <rect x="48" y="6" width="12" height="4" fill="currentColor" />
      <rect x="34" y="18" width="16" height="4" fill="currentColor" />
      <rect x="54" y="14" width="8" height="12" fill="currentColor" />
      
      <rect x="6" y="34" width="8" height="4" fill="currentColor" />
      <rect x="20" y="34" width="18" height="4" fill="currentColor" />
      <rect x="44" y="30" width="12" height="12" fill="currentColor" />
      <rect x="60" y="34" width="6" height="18" fill="currentColor" />
      <rect x="72" y="34" width="22" height="4" fill="currentColor" />
      
      <rect x="6" y="44" width="12" height="12" fill="currentColor" />
      <rect x="22" y="44" width="4" height="20" fill="currentColor" />
      <rect x="30" y="48" width="10" height="4" fill="currentColor" />
      <rect x="72" y="44" width="10" height="20" fill="currentColor" />
      <rect x="86" y="44" width="8" height="8" fill="currentColor" />
      
      <rect x="6" y="60" width="4" height="8" fill="currentColor" />
      <rect x="14" y="60" width="14" height="4" fill="currentColor" />
      <rect x="34" y="60" width="14" height="14" fill="currentColor" />
      <rect x="52" y="60" width="12" height="4" fill="currentColor" />
      
      <rect x="34" y="78" width="18" height="4" fill="currentColor" />
      <rect x="56" y="70" width="12" height="18" fill="currentColor" />
      <rect x="72" y="72" width="22" height="4" fill="currentColor" />
      <rect x="86" y="86" width="8" height="8" fill="currentColor" />
    </svg>
  );

  return (
    <div className="bg-[#fafbfa] min-h-screen pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Mode Selector Tabs */}
        <div className="flex justify-center space-x-4 mb-8">
          <button
            onClick={() => setBookingMode("villa")}
            className={`px-6 py-2.5 text-xs font-bold uppercase tracking-wider transition-all duration-300 border cursor-pointer ${
              bookingMode === "villa"
                ? "bg-primary-900 text-white border-primary-900 shadow-md"
                : "bg-white text-sage-600 border-primary-100 hover:bg-primary-50/50"
            }`}
          >
            🏡 Đặt biệt thự nghỉ dưỡng
          </button>
          <button
            onClick={() => setBookingMode("spa")}
            className={`px-6 py-2.5 text-xs font-bold uppercase tracking-wider transition-all duration-300 border cursor-pointer ${
              bookingMode === "spa"
                ? "bg-primary-900 text-white border-primary-900 shadow-md"
                : "bg-white text-sage-600 border-primary-100 hover:bg-primary-50/50"
            }`}
          >
            🌿 Đặt & Hẹn lịch trị liệu Spa
          </button>
        </div>

        {bookingMode === "spa" ? (
          /* NEW SPA SCHEDULING INTERFACE */
          <div className="max-w-3xl mx-auto animate-fade-in text-left">
            <div className="text-center mb-8">
              <h1 className="font-serif text-3xl font-bold text-sage-950 mb-3 uppercase tracking-wide">
                🌿 Sắp Lịch Trị Liệu Spa & Trị Liệu
              </h1>
              <p className="text-xs sm:text-sm text-sage-600 max-w-lg mx-auto leading-relaxed">
                Tự động tối ưu hoá tài nguyên thời gian thực, tránh chéo lịch đặt giữa Chuyên gia và Phòng trị liệu.
              </p>
            </div>

            {spaSuccessResponse ? (
              /* SPA SUCCESS SCREEN */
              <div className="bg-white border border-primary-100 p-8 shadow-md rounded-none text-center relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary-400 via-primary-600 to-primary-400" />
                
                <div className="inline-flex p-4 bg-primary-50 text-primary-850 rounded-full mb-6">
                  <CheckCircle2 className="h-12 w-12" />
                </div>
                
                <h3 className="font-serif text-2xl font-bold text-sage-900 mb-2">Đăng Ký Trị Liệu Thành Công!</h3>
                <p className="text-xs text-sage-500 mb-8 max-w-md mx-auto leading-relaxed">
                  Lịch trị liệu của bạn đã được xác nhận. Tiến trình đồng bộ Google Calendar và hàng đợi gửi email nhắc nhở SendGrid đã được kích hoạt.
                </p>

                <div className="border border-primary-100 bg-primary-50/20 text-left p-6 sm:p-8 space-y-4 mb-8 text-xs sm:text-sm">
                  <div className="flex justify-between pb-3 border-b border-primary-100 font-bold uppercase text-[9px] text-sage-400">
                    <span>Phiếu hẹn trị liệu</span>
                    <span className="font-mono text-primary-800">MÃ LỊCH HẸN: SPA-{spaSuccessResponse.spaBookingId}</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-y-2.5">
                    <span className="text-sage-500 font-light">Tên khách hàng:</span>
                    <span className="font-semibold text-right">{spaSuccessResponse.guestName}</span>

                    <span className="text-sage-500 font-light">Dịch vụ trị liệu:</span>
                    <span className="font-semibold text-right text-primary-800">{spaSuccessResponse.serviceName}</span>

                    <span className="text-sage-500 font-light">Kỹ thuật viên phụ trách:</span>
                    <span className="font-semibold text-right">{spaSuccessResponse.therapistName}</span>

                    <span className="text-sage-500 font-light">Phòng trị liệu:</span>
                    <span className="font-semibold text-right font-mono">{spaSuccessResponse.roomName}</span>

                    <span className="text-sage-500 font-light">Khung giờ hẹn:</span>
                    <span className="font-semibold text-right font-mono">
                      {new Date(spaSuccessResponse.startDateTime).toLocaleString("vi-VN")} &rarr; {new Date(spaSuccessResponse.endDateTime).toLocaleTimeString("vi-VN")}
                    </span>

                    <span className="text-sage-500 font-light">Hình thức đặt lịch:</span>
                    <span className="font-semibold text-right">
                      {spaSuccessResponse.isPackageIncluded ? "Đã bao gồm trong gói (0 đ)" : `Đặt thêm ngoài gói (${formatCurrency(spaSuccessResponse.priceAtBooking)})`}
                    </span>
                  </div>
                </div>

                <div className="flex justify-center space-x-4">
                  <button
                    onClick={() => {
                      setSpaSuccessResponse(null);
                      setAutoMatchedData(null);
                      setSpaError("");
                    }}
                    className="px-8 py-3 bg-primary-850 text-white hover:bg-primary-900 text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Đăng ký ca khác
                  </button>
                  <Link
                    to="/"
                    className="px-8 py-3 border border-sage-800 text-sage-800 hover:bg-sage-50 text-xs font-bold uppercase tracking-wider"
                  >
                    Về trang chủ
                  </Link>
                </div>
              </div>
            ) : (
              /* SPA FORM */
              <form onSubmit={handleSpaBookSubmit} className="bg-white border border-primary-100 p-6 sm:p-8 shadow-xs space-y-6">
                
                {spaError && (
                  <div className="p-4 bg-red-50 text-red-700 text-xs border border-red-100 flex items-start space-x-2.5">
                    <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                    <span><strong>Lỗi đặt lịch:</strong> {spaError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs sm:text-sm">
                  
                  {/* Select Booking Type */}
                  <div className="sm:col-span-2">
                    <label className="block text-resort-label uppercase text-sage-900 mb-2">Hình thức áp phí</label>
                    <div className="flex gap-4">
                      <label className="flex items-center space-x-2.5 p-3.5 border border-primary-100 w-1/2 cursor-pointer hover:bg-primary-50/5">
                        <input
                          type="radio"
                          name="isPackageIncluded"
                          checked={spaBookingRequest.isPackageIncluded === true}
                          onChange={() => setSpaBookingRequest({ ...spaBookingRequest, isPackageIncluded: true })}
                        />
                        <div>
                          <span className="font-bold block text-xs">Theo gói trị liệu</span>
                          <span className="text-[9px] text-sage-400 font-light block mt-0.5">Trừ vào số buổi spa của gói biệt thự</span>
                        </div>
                      </label>
                      
                      <label className="flex items-center space-x-2.5 p-3.5 border border-primary-100 w-1/2 cursor-pointer hover:bg-primary-50/5">
                        <input
                          type="radio"
                          name="isPackageIncluded"
                          checked={spaBookingRequest.isPackageIncluded === false}
                          onChange={() => setSpaBookingRequest({ ...spaBookingRequest, isPackageIncluded: false })}
                        />
                        <div>
                          <span className="font-bold block text-xs">Đặt dịch vụ lẻ (Trả phí thêm)</span>
                          <span className="text-[9px] text-sage-400 font-light block mt-0.5">Tính vào hoá đơn folio lúc check-out</span>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Customer Selector / Room Booking Selector (Inputs for testing/custom values) */}
                  <div>
                    <label className="block text-resort-label uppercase text-sage-900 mb-2">Mã Khách Hàng (User ID)</label>
                    <input
                      type="number"
                      value={spaBookingRequest.userId}
                      onChange={(e) => setSpaBookingRequest({ ...spaBookingRequest, userId: Number(e.target.value) })}
                      className="w-full px-4 py-3 bg-sage-50/50 border border-primary-200/50 text-resort-input text-sage-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-resort-label uppercase text-sage-900 mb-2">Mã Đặt Phòng (Room Booking ID)</label>
                    <input
                      type="number"
                      value={spaBookingRequest.roomBookingId}
                      onChange={(e) => setSpaBookingRequest({ ...spaBookingRequest, roomBookingId: Number(e.target.value) })}
                      className="w-full px-4 py-3 bg-sage-50/50 border border-primary-200/50 text-resort-input text-sage-900 focus:outline-none"
                      disabled={!spaBookingRequest.isPackageIncluded}
                    />
                  </div>

                  {/* Select Spa Service */}
                  <div className="sm:col-span-2">
                    <label className="block text-resort-label uppercase text-sage-900 mb-2">Gói dịch vụ spa / trị liệu</label>
                    <select
                      value={spaBookingRequest.spaId}
                      onChange={(e) => setSpaBookingRequest({ ...spaBookingRequest, spaId: Number(e.target.value) })}
                      className="w-full px-4 py-3 bg-sage-50/50 border border-primary-200/50 text-resort-input text-sage-900 focus:outline-none appearance-none"
                    >
                      {(spaServicesList.length > 0 ? spaServicesList : [
                        { spaId: 1, serviceName: "Hot Volcanic Stone Massage", durationMinutes: 90, price: 1200000 },
                        { spaId: 2, serviceName: "Dao Red Leaf Herbal Bath", durationMinutes: 45, price: 600000 },
                        { spaId: 3, serviceName: "Spinal Adjustment Therapy", durationMinutes: 60, price: 1500000 },
                      ]).map((s) => (
                        <option key={s.spaId} value={s.spaId}>
                          {s.serviceName} ({s.durationMinutes} phút) - {formatCurrency(s.price)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Date & Time */}
                  <div className="sm:col-span-2">
                    <label className="block text-resort-label uppercase text-sage-900 mb-2">Ngày giờ hẹn</label>
                    <input
                      type="datetime-local"
                      value={spaBookingRequest.startDateTime}
                      onChange={(e) => setSpaBookingRequest({ ...spaBookingRequest, startDateTime: e.target.value })}
                      className="w-full px-4 py-3 bg-sage-50/50 border border-primary-200/50 text-resort-input text-sage-900 focus:outline-none"
                    />
                  </div>

                  {/* Smart Scheduling Choice */}
                  <div className="sm:col-span-2">
                    <label className="block text-resort-label uppercase text-sage-900 mb-2">Chỉ định tài nguyên</label>
                    <div className="flex gap-4">
                      <label className="flex items-center space-x-2.5 p-3.5 border border-primary-100 w-1/2 cursor-pointer hover:bg-primary-50/5">
                        <input
                          type="radio"
                          name="autoMatch"
                          checked={spaBookingRequest.autoMatch === true}
                          onChange={() => setSpaBookingRequest({ ...spaBookingRequest, autoMatch: true })}
                        />
                        <div>
                          <span className="font-bold block text-xs">Tự ghép lịch thông minh (Real-time)</span>
                          <span className="text-[9px] text-sage-400 font-light block mt-0.5">Hệ thống chọn Kỹ thuật viên & Phòng trống phù hợp</span>
                        </div>
                      </label>
                      
                      <label className="flex items-center space-x-2.5 p-3.5 border border-primary-100 w-1/2 cursor-pointer hover:bg-primary-50/5">
                        <input
                          type="radio"
                          name="autoMatch"
                          checked={spaBookingRequest.autoMatch === false}
                          onChange={() => setSpaBookingRequest({ ...spaBookingRequest, autoMatch: false })}
                        />
                        <div>
                          <span className="font-bold block text-xs">Tự chọn Kỹ thuật viên & Phòng</span>
                          <span className="text-[9px] text-sage-400 font-light block mt-0.5">Chỉ định cụ thể chuyên gia trị liệu</span>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Auto-match recommendation trigger / display */}
                  {spaBookingRequest.autoMatch ? (
                    <div className="sm:col-span-2 bg-primary-50/10 border border-primary-100 p-5 space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-primary-850 font-bold uppercase tracking-wider">Trạng thái ghép cặp</span>
                        
                        <button
                          type="button"
                          disabled={isAutoMatching}
                          onClick={handleSpaAutoMatch}
                          className="px-4 py-2 bg-primary-900 text-white text-[10px] font-bold uppercase hover:bg-primary-850 cursor-pointer disabled:opacity-50"
                        >
                          {isAutoMatching ? "Đang truy vấn..." : "Quét lịch trống"}
                        </button>
                      </div>

                      {autoMatchedData ? (
                        <div className="grid grid-cols-2 gap-4 text-xs bg-white p-4 border border-primary-100/50">
                          <div>
                            <span className="text-sage-400 block text-[9px] uppercase tracking-wider mb-1">Chuyên gia trống</span>
                            <span className="font-semibold text-sage-900">💆 {autoMatchedData.therapistName}</span>
                          </div>
                          <div>
                            <span className="text-sage-400 block text-[9px] uppercase tracking-wider mb-1">Phòng trị liệu trống</span>
                            <span className="font-semibold text-sage-900 font-mono">🚪 {autoMatchedData.roomName}</span>
                          </div>
                        </div>
                      ) : (
                        <p className="text-[10px] text-sage-500 italic">Nhấn quét lịch trống để kiểm tra mức độ khả dụng trước khi ghi nhận đặt.</p>
                      )}
                    </div>
                  ) : (
                    /* Manual selections */
                    <>
                      <div>
                        <label className="block text-resort-label uppercase text-sage-900 mb-2">Kỹ thuật viên</label>
                        <select
                          value={spaBookingRequest.therapistId}
                          onChange={(e) => setSpaBookingRequest({ ...spaBookingRequest, therapistId: Number(e.target.value) })}
                          className="w-full px-4 py-3 bg-sage-50/50 border border-primary-200/50 text-resort-input text-sage-900 focus:outline-none appearance-none"
                        >
                          <option value="3">Bác Sĩ Hải - Trị Liệu</option>
                          <option value="4">Phạm Bếp Trưởng (Testing)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-resort-label uppercase text-sage-900 mb-2">Phòng trị liệu</label>
                        <select
                          value={spaBookingRequest.treatmentRoomId}
                          onChange={(e) => setSpaBookingRequest({ ...spaBookingRequest, treatmentRoomId: Number(e.target.value) })}
                          className="w-full px-4 py-3 bg-sage-50/50 border border-primary-200/50 text-resort-input text-sage-900 focus:outline-none appearance-none"
                        >
                          <option value="1">Therapy Room A</option>
                          <option value="2">Therapy Room B</option>
                          <option value="3">Red Dao Bath Room 1</option>
                        </select>
                      </div>
                    </>
                  )}
                </div>

                <div className="pt-6 border-t border-primary-50 flex justify-between items-center">
                  <span className="text-[10px] text-sage-400 font-light flex items-center">
                    <ShieldCheck className="h-4.5 w-4.5 text-primary-650 mr-1.5" />
                    Bảo mật thông tin sức khoẻ Decree 13/2023/NĐ-CP
                  </span>
                  
                  <button
                    type="submit"
                    disabled={isBookingSpa}
                    className="px-8 py-3.5 bg-primary-800 hover:bg-primary-900 text-white text-resort-button tracking-widest uppercase rounded-none transition-all flex items-center cursor-pointer disabled:opacity-70"
                  >
                    {isBookingSpa ? "Đang xác thực đặt..." : "Xác nhận lịch trị liệu"}
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : (
          /* ORIGINAL VILLA BOOKING FLOW */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left 8 Columns: Dynamic Step Form Panel */}
            <div className={`lg:col-span-8 bg-white border border-primary-100 p-6 sm:p-8 shadow-xs ${radius.card}`}>
              
              {/* Step 1 Page Content Panel */}
              {step === 1 && (
                <div className="space-y-6 text-left animate-fade-in">
                  <div className="border-b border-primary-50 pb-3 mb-6">
                    <h2 className="text-resort-section text-sage-950 mb-1">
                      Bước 1: Thông Tin Khách Hàng
                    </h2>
                    <p className="text-resort-desc mt-1">
                      Vui lòng nhập các thông tin liên lạc chính xác để tạo hồ sơ khách lưu trú ban đầu.
                    </p>
                  </div>
 
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs sm:text-sm">
                    
                    {/* Full Name */}
                    <div>
                      <label className="block text-resort-label uppercase text-sage-900 mb-2">
                        Họ và tên <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Nguyễn Văn A"
                          value={guestInfo.fullName}
                          onChange={(e) => {
                            setGuestInfo({ ...guestInfo, fullName: e.target.value });
                            setFormErrors({ ...formErrors, fullName: "" });
                          }}
                          className={`w-full pl-10 pr-4 py-3 bg-sage-50/50 border text-resort-input text-sage-900 rounded-none focus:outline-none focus:ring-1 focus:ring-primary-400 ${
                            formErrors.fullName ? "border-red-400" : "border-primary-200/50"
                          }`}
                        />
                        <User className="h-4.5 w-4.5 text-sage-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      </div>
                      {formErrors.fullName && <span className="text-[10px] text-red-500 font-normal mt-1 block">{formErrors.fullName}</span>}
                    </div>
 
                    {/* Phone Number */}
                    <div>
                      <label className="block text-resort-label uppercase text-sage-900 mb-2">
                        Số điện thoại <span className="text-red-500">*</span>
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
                          className={`w-full pl-10 pr-4 py-3 bg-sage-50/50 border text-resort-input text-sage-900 rounded-none focus:outline-none focus:ring-1 focus:ring-primary-400 ${
                            formErrors.phone ? "border-red-400" : "border-primary-200/50"
                          }`}
                        />
                        <Phone className="h-4.5 w-4.5 text-sage-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      </div>
                      {formErrors.phone && <span className="text-[10px] text-red-500 font-normal mt-1 block">{formErrors.phone}</span>}
                    </div>
 
                    {/* Email Address */}
                    <div>
                      <label className="block text-resort-label uppercase text-sage-900 mb-2">
                        Địa chỉ Email <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          placeholder="khachhang@gmail.com"
                          value={guestInfo.email}
                          onChange={(e) => {
                            setGuestInfo({ ...guestInfo, email: e.target.value });
                            setFormErrors({ ...formErrors, email: "" });
                          }}
                          className={`w-full pl-10 pr-4 py-3 bg-sage-50/50 border text-resort-input text-sage-900 rounded-none focus:outline-none focus:ring-1 focus:ring-primary-400 ${
                            formErrors.email ? "border-red-400" : "border-primary-200/50"
                          }`}
                        />
                        <Mail className="h-4.5 w-4.5 text-sage-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      </div>
                      {formErrors.email && <span className="text-[10px] text-red-500 font-normal mt-1 block">{formErrors.email}</span>}
                    </div>
 
                    {/* Guests count */}
                    <div>
                      <label className="block text-resort-label uppercase text-sage-900 mb-2">
                        Số lượng khách hàng
                      </label>
                      <div className="relative">
                        <select
                          value={guestInfo.guestsCount}
                          onChange={(e) => setGuestInfo({ ...guestInfo, guestsCount: Number(e.target.value) })}
                          className="w-full pl-10 pr-4 py-3 bg-sage-50/50 border border-primary-200/50 text-resort-input text-sage-900 rounded-none focus:outline-none focus:ring-1 focus:ring-primary-400 appearance-none"
                        >
                          <option value="1">1 Khách nghỉ</option>
                          <option value="2">2 Khách nghỉ</option>
                          <option value="3">3 Khách nghỉ</option>
                          <option value="4">4 Khách nghỉ</option>
                          <option value="5">5 Khách nghỉ</option>
                          <option value="6">Đoàn nghỉ đông (6+)</option>
                        </select>
                        <Users className="h-4.5 w-4.5 text-sage-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>
 
                    {/* Check In Date */}
                    <div>
                      <label className="block text-resort-label uppercase text-sage-900 mb-2">
                        Ngày nhận phòng dự kiến <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="date"
                          value={guestInfo.checkInDate}
                          onChange={(e) => {
                            setGuestInfo({ ...guestInfo, checkInDate: e.target.value });
                            setFormErrors({ ...formErrors, checkInDate: "" });
                          }}
                          className="w-full pl-10 pr-4 py-3 bg-sage-50/50 border border-primary-200/50 text-resort-input text-sage-900 rounded-none focus:outline-none focus:ring-1 focus:ring-primary-400"
                        />
                        <Calendar className="h-4.5 w-4.5 text-sage-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>
 
                    {/* Check Out Date */}
                    <div>
                      <label className="block text-resort-label uppercase text-sage-900 mb-2">
                        Ngày trả phòng dự kiến <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="date"
                          value={guestInfo.checkOutDate}
                          onChange={(e) => {
                            setGuestInfo({ ...guestInfo, checkOutDate: e.target.value });
                            setFormErrors({ ...formErrors, checkOutDate: "" });
                          }}
                          className={`w-full pl-10 pr-4 py-3 bg-sage-50/50 border text-resort-input text-sage-900 rounded-none focus:outline-none focus:ring-1 focus:ring-primary-400 ${
                            formErrors.checkOutDate ? "border-red-400" : "border-primary-200/50"
                          }`}
                        />
                        <Calendar className="h-4.5 w-4.5 text-sage-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      </div>
                      {formErrors.checkOutDate && <span className="text-[10px] text-red-500 font-normal mt-1 block">{formErrors.checkOutDate}</span>}
                    </div>
 
                    {/* Health Note / Allergies */}
                    <div className="sm:col-span-2">
                      <label className="block text-resort-label uppercase text-sage-900 mb-2">
                        Lưu ý sức khỏe / dị ứng thức ăn (nếu có)
                      </label>
                      <div className="relative">
                        <textarea
                          placeholder="VD: Dị ứng tôm cua ghẹ, bị đau lưng cột sống, cần hạn chế vận động mạnh..."
                          rows="2.5"
                          value={guestInfo.healthNote}
                          onChange={(e) => setGuestInfo({ ...guestInfo, healthNote: e.target.value })}
                          className="w-full px-4 py-3 bg-sage-50/50 border border-primary-200/50 text-resort-input text-sage-900 rounded-none focus:outline-none focus:ring-1 focus:ring-primary-400"
                        />
                      </div>
                    </div>
 
                    {/* Special requests */}
                    <div className="sm:col-span-2">
                      <label className="block text-resort-label uppercase text-sage-900 mb-2">
                        Yêu cầu đặc biệt khác
                      </label>
                      <div className="relative">
                        <textarea
                          placeholder="VD: Muốn phòng ở khu yên tĩnh, cần bố trí thêm 1 nôi em bé..."
                          rows="2"
                          value={guestInfo.specialRequest}
                          onChange={(e) => setGuestInfo({ ...guestInfo, specialRequest: e.target.value })}
                          className="w-full px-4 py-3 bg-sage-50/50 border border-primary-200/50 text-resort-input text-sage-900 rounded-none focus:outline-none focus:ring-1 focus:ring-primary-400"
                        />
                      </div>
                    </div>
                  </div>
 
                  <div className="pt-6 border-t border-primary-50 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="px-8 py-3.5 bg-primary-800 hover:bg-primary-900 text-white text-resort-button tracking-widest uppercase rounded-none transition-all duration-300 flex items-center cursor-pointer"
                    >
                      Chọn Villa & Dịch vụ <ChevronRight className="h-4 w-4 ml-1.5" />
                    </button>
                  </div>
                </div>
              )}
 
              {/* Step 2 Page Content Panel */}
              {step === 2 && (
                <div className="space-y-8 text-left animate-fade-in">
                  <div className="border-b border-primary-50 pb-3 mb-6">
                    <h2 className="text-resort-section text-sage-950 mb-1">
                      Bước 2: Chọn Không Gian & Trải Nghiệm
                    </h2>
                    <p className="text-resort-desc">
                      Lựa chọn 1 biệt thự nghỉ dưỡng và tích hợp thêm các dịch vụ trị liệu cao cấp đi kèm.
                    </p>
                  </div>
 
                  {/* Villa Selection Row */}
                  <div className="space-y-4">
                    <h3 className="font-serif text-lg font-bold text-sage-900 border-l-2 border-primary-700 pl-3">
                      Hạng Phòng & Biệt Thự Nghỉ Dưỡng
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {villasList.map((villa) => {
                        const isSelected = selectedVillaId === villa.id;
                        return (
                          <div
                            key={villa.id}
                            onClick={() => setSelectedVillaId(villa.id)}
                            className={`border transition-all duration-300 cursor-pointer overflow-hidden flex flex-col justify-between ${
                              isSelected
                                ? "border-primary-800 ring-2 ring-primary-800/10 bg-primary-50/10"
                                : "border-primary-100 hover:border-primary-300 bg-white"
                            }`}
                          >
                            <div className="relative h-44 overflow-hidden">
                              <img
                                src={villa.image}
                                alt={villa.title}
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute top-3 right-3 bg-white/95 px-3 py-1 font-mono text-xs font-bold text-primary-950 border border-primary-200">
                                {formatCurrency(villa.price)}/đêm
                              </div>
                            </div>
                            
                            <div className="p-5 flex-grow space-y-2.5">
                              <div className="flex justify-between items-center">
                                <span className="text-[9px] font-bold text-primary-700 uppercase tracking-wider bg-primary-100/50 px-2 py-0.5">
                                  {villa.view}
                                </span>
                                <span className="text-[10px] text-sage-400 font-mono font-medium">
                                  {villa.size} | {villa.capacity}
                                </span>
                              </div>
                              <h4 className="font-serif text-base font-bold text-sage-950">
                                {villa.title}
                              </h4>
                              <p className="text-xs text-sage-600 font-light leading-relaxed">
                                {villa.description}
                              </p>
                            </div>
                            
                            <div className="px-5 pb-5 pt-1 flex justify-end">
                              <span
                                className={`text-[10px] font-bold uppercase tracking-wider px-4 py-1.5 ${
                                  isSelected
                                    ? "bg-primary-800 text-white"
                                    : "bg-white border border-primary-200 text-sage-600 hover:bg-primary-50"
                                }`}
                              >
                                {isSelected ? "✓ Đang chọn" : "Chọn phòng"}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
 
                  {/* Addon Services Selection Row */}
                  <div className="space-y-4 pt-6 border-t border-primary-50">
                    <h3 className="font-serif text-lg font-bold text-sage-900 border-l-2 border-primary-700 pl-3">
                      Dịch Vụ Chăm Sóc Sức Khỏe & Tiện Ích
                    </h3>
                    
                    <div className="space-y-3">
                      {servicesList.map((service) => {
                        const isSelected = selectedServiceIds.includes(service.id);
                        return (
                          <div
                            key={service.id}
                            onClick={() => handleToggleService(service.id)}
                            className={`border p-4 sm:p-5 flex items-center justify-between gap-4 cursor-pointer transition-all duration-300 ${
                              isSelected
                                ? "border-primary-800 bg-primary-50/20"
                                : "border-primary-100 bg-white hover:border-primary-200"
                            }`}
                          >
                            <div className="flex items-start space-x-3 text-left">
                              <div
                                className={`h-5 w-5 mt-0.5 border flex items-center justify-center flex-shrink-0 ${
                                  isSelected ? "bg-primary-800 border-primary-800 text-white" : "border-primary-300"
                                }`}
                              >
                                {isSelected && <Check className="h-3.5 w-3.5" />}
                              </div>
                              <div>
                                <h4 className="font-serif text-sm sm:text-base font-bold text-sage-950">
                                  {service.title}
                                </h4>
                                <p className="text-xs text-sage-500 font-light mt-0.5">
                                  {service.description}
                                </p>
                              </div>
                            </div>
 
                            <div className="text-right flex-shrink-0">
                              <span className="font-serif text-xs sm:text-sm font-bold text-primary-950 block">
                                {formatCurrency(service.price)}
                              </span>
                              <span className="text-[9px] text-sage-400 block font-medium">
                                {service.type === "per-guest"
                                  ? "/khách"
                                  : service.type === "per-guest-per-night"
                                  ? "/khách/đêm"
                                  : "/lượt"}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
 
                  {/* Navigation actions */}
                  <div className="pt-6 border-t border-primary-50 flex justify-between gap-4">
                    <button
                      type="button"
                      onClick={handlePrevStep}
                      className="px-8 py-3.5 border border-sage-800 text-sage-800 text-resort-button tracking-wider hover:bg-sage-50 transition-all uppercase rounded-none flex items-center"
                    >
                      <ArrowLeft className="h-4 w-4 mr-1.5" /> Quay lại
                    </button>
                    
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="px-8 py-3.5 bg-primary-800 hover:bg-primary-900 text-white text-resort-button tracking-wider hover:bg-primary-950 transition-all uppercase rounded-none flex items-center cursor-pointer"
                    >
                      Kiểm tra đơn đặt <ChevronRight className="h-4 w-4 ml-1.5" />
                    </button>
                  </div>
                </div>
              )}
 
              {/* Step 3 Page Content Panel */}
              {step === 3 && (
                <div className="space-y-6 text-left animate-fade-in">
                  <div className="border-b border-primary-50 pb-3 mb-6">
                    <h2 className="text-resort-section text-sage-950 mb-1">
                      Bước 3: Xác Nhận Đơn Đặt Lịch
                    </h2>
                    <p className="text-resort-desc">
                      Xác nhận lại toàn bộ thông tin chi tiết trước khi hệ thống tạo mã đặt phòng tạm thời.
                    </p>
                  </div>
 
                  <div className="space-y-6 text-xs sm:text-sm">
                    {/* Part 1: Guest Information Info Card */}
                    <div className="bg-primary-50/15 border border-primary-100 p-6 space-y-4">
                      <h3 className="text-[10px] font-bold text-primary-800 uppercase tracking-widest border-b border-primary-100 pb-2">
                        Thông tin khách lưu trú
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <span className="text-sage-400 block text-[9px] uppercase tracking-wider mb-0.5">Họ và tên</span>
                          <span className="font-semibold text-sage-900">{guestInfo.fullName}</span>
                        </div>
                        <div>
                          <span className="text-sage-400 block text-[9px] uppercase tracking-wider mb-0.5">Số điện thoại</span>
                          <span className="font-semibold text-sage-900">{guestInfo.phone}</span>
                        </div>
                        <div>
                          <span className="text-sage-400 block text-[9px] uppercase tracking-wider mb-0.5">Địa chỉ Email</span>
                          <span className="font-semibold text-sage-900">{guestInfo.email}</span>
                        </div>
                        <div>
                          <span className="text-sage-400 block text-[9px] uppercase tracking-wider mb-0.5">Số người đi cùng</span>
                          <span className="font-semibold text-sage-900">{guestInfo.guestsCount} Khách hàng</span>
                        </div>
                        <div>
                          <span className="text-sage-400 block text-[9px] uppercase tracking-wider mb-0.5">Khoảng thời gian nghỉ</span>
                          <span className="font-semibold text-sage-900">
                            {guestInfo.checkInDate} → {guestInfo.checkOutDate} ({nightsCount} Đêm)
                          </span>
                        </div>
                      </div>
 
                      {(guestInfo.healthNote || guestInfo.specialRequest) && (
                        <div className="pt-2 border-t border-primary-100/50 space-y-2">
                          {guestInfo.healthNote && (
                            <div>
                              <span className="text-red-650 block text-[9px] uppercase tracking-wider mb-0.5">Lưu ý sức khỏe / dị ứng</span>
                              <span className="text-sage-700 italic font-medium">{guestInfo.healthNote}</span>
                            </div>
                          )}
                          {guestInfo.specialRequest && (
                            <div>
                              <span className="text-sage-400 block text-[9px] uppercase tracking-wider mb-0.5">Yêu cầu đặc biệt</span>
                              <span className="text-sage-700 italic font-medium">{guestInfo.specialRequest}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
 
                    {/* Part 2: Selected services lists */}
                    <div className="bg-white border border-primary-100 p-6 space-y-4">
                      <h3 className="text-[10px] font-bold text-primary-800 uppercase tracking-widest border-b border-primary-100 pb-2">
                        Chi tiết dịch vụ đã chọn
                      </h3>
                      
                      <div className="space-y-3.5">
                        {/* Villa details */}
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <span className="font-serif text-sm font-bold text-sage-950 block">
                              🏡 {selectedVilla?.title}
                            </span>
                            <span className="text-[10px] text-sage-400 font-light block mt-0.5">
                              Đơn giá: {formatCurrency(selectedVilla?.price)}/đêm × {nightsCount} Đêm
                            </span>
                          </div>
                          <span className="font-semibold text-sage-900">{formatCurrency(villaTotal)}</span>
                        </div>
 
                        {/* Service items */}
                        {selectedServices.map((s) => {
                          let itemTotal = 0;
                          let descriptionText = "";
                          if (s.type === "per-guest") {
                            itemTotal = s.price * guestInfo.guestsCount;
                            descriptionText = `${formatCurrency(s.price)}/khách × ${guestInfo.guestsCount} Khách`;
                          } else if (s.type === "per-guest-per-night") {
                            itemTotal = s.price * guestInfo.guestsCount * nightsCount;
                            descriptionText = `${formatCurrency(s.price)}/khách/đêm × ${guestInfo.guestsCount} Khách × ${nightsCount} Đêm`;
                          } else {
                            itemTotal = s.price;
                            descriptionText = "Chi phí một lượt";
                          }
                          return (
                            <div key={s.id} className="flex justify-between items-start gap-4 pt-3 border-t border-primary-100/50">
                              <div>
                                <span className="font-serif text-sm font-bold text-sage-950 block">
                                  🌿 {s.title}
                                </span>
                                <span className="text-[10px] text-sage-400 font-light block mt-0.5">
                                  {descriptionText}
                                </span>
                              </div>
                              <span className="font-semibold text-sage-900">{formatCurrency(itemTotal)}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
 
                  {/* Navigation actions */}
                  <div className="pt-6 border-t border-primary-50 flex justify-between gap-4">
                    <button
                      type="button"
                      disabled={isConfirming}
                      onClick={handlePrevStep}
                      className="px-6 py-3.5 border border-sage-800 text-sage-800 text-resort-button tracking-widest uppercase rounded-none hover:bg-sage-50 transition-all flex items-center disabled:opacity-50"
                    >
                      <ArrowLeft className="h-4 w-4 mr-1.5" /> Quay lại
                    </button>
                    
                    <button
                      type="button"
                      disabled={isConfirming}
                      onClick={handleConfirmBooking}
                      className="px-8 py-3.5 bg-primary-800 hover:bg-primary-900 text-white text-resort-button tracking-widest uppercase rounded-none transition-all duration-300 flex items-center cursor-pointer disabled:opacity-70"
                    >
                      {isConfirming ? (
                        <>
                          <Loader2 className="animate-spin mr-2 h-4 w-4" /> Đang tạo đơn đặt...
                        </>
                      ) : (
                        <>
                          Xác nhận & Thanh toán cọc <ChevronRight className="h-4 w-4 ml-1.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
 
              {/* Step 4 Page Content Panel */}
              {step === 4 && (
                <div className="space-y-6 text-left animate-fade-in">
                  <div className="border-b border-primary-50 pb-3 mb-6">
                    <h2 className="text-resort-section text-sage-950 mb-1">
                      Bước 4: Thanh Toán Đặt Cọc
                    </h2>
                    <p className="text-resort-desc">
                      Vui lòng thanh toán khoản cọc 30% qua ngân hàng để kích hoạt trạng thái xác nhận đặt phòng tự động.
                    </p>
                  </div>
 
                  <div className="flex flex-col md:flex-row items-center gap-8 bg-primary-50/15 border border-primary-100 p-6">
                    
                    {/* Left: QR Frame */}
                    <div className="w-44 h-44 bg-white p-3 border border-primary-100 flex-shrink-0 flex items-center justify-center shadow-xs">
                      {qrCodeSvg}
                    </div>
 
                    {/* Right: Bank Transfer Values details */}
                    <div className="w-full space-y-3.5 text-xs sm:text-sm font-medium">
                      <div>
                        <span className="text-[10px] text-sage-400 uppercase tracking-wider block leading-none mb-1">
                          Ngân hàng thụ hưởng
                        </span>
                        <span className="text-sage-900 font-bold">MB BANK (NGÂN HÀNG QUÂN ĐỘI)</span>
                      </div>
 
                      <div>
                        <span className="text-[10px] text-sage-400 uppercase tracking-wider block leading-none mb-1">
                          Số tài khoản
                        </span>
                        <div className="flex items-center space-x-2">
                          <span className="text-primary-900 font-mono font-bold tracking-wider">
                            190520269999
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyText("190520269999", "stk")}
                            className="text-sage-400 hover:text-primary-850 transition-colors p-1"
                          >
                            {copiedField === "stk" ? (
                              <Check className="h-4 w-4 text-green-700" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>
 
                      <div>
                        <span className="text-[10px] text-sage-400 uppercase tracking-wider block leading-none mb-1">
                          Chủ tài khoản
                        </span>
                        <span className="text-sage-900 uppercase font-bold">CONG TY CO PHAN NGU SON RETREAT</span>
                      </div>
 
                      <div>
                        <span className="text-[10px] text-sage-400 uppercase tracking-wider block leading-none mb-1">
                          Số tiền đặt cọc (30%)
                        </span>
                        <div className="flex items-center space-x-2">
                          <span className="text-primary-900 font-bold text-base font-serif">
                            {formatCurrency(depositAmount)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyText(depositAmount.toString(), "amount")}
                            className="text-sage-400 hover:text-primary-850 transition-colors p-1"
                          >
                            {copiedField === "amount" ? (
                              <Check className="h-4 w-4 text-green-700" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>
 
                      <div>
                        <span className="text-[10px] text-sage-400 uppercase tracking-wider block leading-none mb-1">
                          Nội dung chuyển khoản
                        </span>
                        <div className="flex items-center space-x-2 bg-yellow-50 border border-yellow-250 px-3 py-1.5 self-start">
                          <span className="text-sage-900 font-mono font-bold tracking-wide">
                            NS {guestInfo.phone} {guestInfo.checkInDate.replace(/-/g, "")}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyText(`NS ${guestInfo.phone} ${guestInfo.checkInDate.replace(/-/g, "")}`, "memo")}
                            className="text-sage-455 hover:text-primary-855 transition-colors p-1"
                          >
                            {copiedField === "memo" ? (
                              <Check className="h-4 w-4 text-green-700" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
 
                  <div className="p-4 bg-primary-50/50 border border-primary-100/50 flex items-start space-x-2 text-[10px] text-sage-600 leading-relaxed font-light">
                    <Info className="h-4 w-4 text-primary-600 mt-0.5 flex-shrink-0" />
                    <span>
                      Sau khi chuyển khoản cọc thành công, hệ thống robot đối soát của Ngũ Sơn sẽ ghi nhận và kích hoạt mã Booking trong 1 phút. Nhấn nút xác thực bên dưới để thử nghiệm giả lập thanh toán.
                    </span>
                  </div>
 
                  {/* Submit actions */}
                  <div className="pt-6 border-t border-primary-50 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <span className="text-xs text-sage-500 font-light flex items-center">
                      <ShieldCheck className="h-4.5 w-4.5 text-primary-600 mr-1.5" />
                      Hệ thống thanh toán bảo mật tự động
                    </span>
                    
                    <button
                      type="button"
                      disabled={isVerifyingPayment}
                      onClick={handleVerifyPayment}
                      className="w-full sm:w-auto px-8 py-3.5 bg-primary-800 hover:bg-primary-900 text-white text-resort-button tracking-widest uppercase rounded-none transition-all duration-300 flex items-center justify-center cursor-pointer disabled:opacity-70"
                    >
                      {isVerifyingPayment ? (
                        <>
                          <Loader2 className="animate-spin mr-2 h-4 w-4" /> Đang kiểm tra đối soát...
                        </>
                      ) : (
                        "Tôi đã chuyển khoản thành công"
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
 
            {/* Right 4 Columns: Dynamic Booking Bill Summary Stick Widget */}
            <div className="lg:col-span-4 space-y-6">
              <div className={`bg-white border border-primary-100 p-6 shadow-xs text-left sticky top-28 ${radius.card}`}>
                <h3 className="font-serif text-lg font-bold text-sage-950 border-b border-primary-100 pb-3 mb-4">
                  Chi Tiết Thanh Toán
                </h3>
                
                {/* Villa total display */}
                <div className="space-y-3.5 text-xs sm:text-sm">
                  <div className="flex justify-between font-medium">
                    <span className="text-sage-800">Biệt thự ({nightsCount} đêm):</span>
                    <span className="text-sage-950 font-mono">{formatCurrency(villaTotal)}</span>
                  </div>
 
                  {/* Addon list */}
                  {selectedServices.length > 0 && (
                    <div className="pt-2 border-t border-primary-50 space-y-2">
                      <span className="text-[10px] text-sage-400 uppercase tracking-wider block font-bold">Dịch vụ đi kèm</span>
                      {selectedServices.map((s) => {
                        let itemCost = 0;
                        if (s.type === "per-guest") itemCost = s.price * guestInfo.guestsCount;
                        else if (s.type === "per-guest-per-night") itemCost = s.price * guestInfo.guestsCount * nightsCount;
                        else itemCost = s.price;
                        return (
                          <div key={s.id} className="flex justify-between text-sage-600 text-xs">
                            <span className="truncate pr-4">• {s.title.split("&")[0].trim()}</span>
                            <span className="font-mono">{formatCurrency(itemCost)}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
 
                  {/* Billing status flags */}
                  <div className="pt-4 border-t border-primary-100 space-y-2.5">
                    <div className="flex justify-between font-serif text-base text-sage-950">
                      <span>Tổng chi phí:</span>
                      <span className="font-bold">{formatCurrency(totalAmount)}</span>
                    </div>
 
                    <div className="flex justify-between text-xs font-semibold text-green-700 bg-green-50/50 p-2">
                      <span>Cọc trước (30%):</span>
                      <span className="font-mono">{formatCurrency(depositAmount)}</span>
                    </div>
 
                    <div className="flex justify-between text-xs text-sage-500 p-2 border border-dashed border-primary-100">
                      <span>Trả tại quầy (70%):</span>
                      <span className="font-mono">{formatCurrency(remainingAmount)}</span>
                    </div>
                  </div>
 
                  {/* Technical statuses details */}
                  <div className="pt-4 border-t border-primary-50 space-y-2 text-[10px] font-mono font-medium text-sage-400 bg-primary-50/30 p-3">
                    <div className="flex justify-between">
                      <span>BOOKING STATUS:</span>
                      <span className={`font-bold ${bookingStatus === "CONFIRMED" ? "text-green-700" : bookingStatus === "PENDING_PAYMENT" ? "text-amber-700" : "text-sage-500"}`}>
                        {bookingStatus}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>PAYMENT STATUS:</span>
                      <span className={`font-bold ${paymentStatus === "PAID" ? "text-green-700" : paymentStatus === "PENDING" ? "text-amber-700" : "text-sage-500"}`}>
                        {paymentStatus}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
