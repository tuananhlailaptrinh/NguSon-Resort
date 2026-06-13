import React, { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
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
  Clock,
  Utensils,
  Sparkles,
  CalendarCheck,
  Flower2,
} from "lucide-react";
import axiosClient from "../api/axiosClient";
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
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBP5Wo5SXwwoZ4QTYcRXtHrJUjpkzXoP5kRFdB5IDKQSQ_vW074qk3bRit4ol5wfw9_T6Rylm1u5wfw9_T6Rylm1u5uAGamsSfCyvZikGgHfh_Vh3rKua_JEJhL7_8kDuMUrJAX8WwhWDhGuKlRF1f4EqM44nMJKy6DpxbbOqgZ7S-FwGDm361zyySe7xCT6zHYlgrZaru6Ovf_ZctKBl6g4kHKdlJTajTszME-TnqPLg6uw7CN0TXFIwHpZ2FYS18sqZkeV8pTqbX2oEEc-RTdsQ4kbj",
  },
  {
    id: "srv-yoga",
    title: "Hatha Yoga Phục Hồi & Thiền Chuông Xoay",
    description: "Buổi thiền hành sớm mai kết hợp lớp yoga trị liệu trị liệu mỏi cổ vai gáy.",
    price: 500000,
    type: "per-guest",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCrxLCUnH-rRGF6o87Z4I3z0mbTt4G-vb_1smoZ_QGuvC9sssTmB9NjAS7Ru0hPJOTiKNEWd4z80-S4MWcKekOJXAJzzoBABBb6bDZpPp8-W0jTG0KoRuZ6iyyq4RcdgMlQKZsPvLbO78LQd9rfLx9Wbh6vR3UqRYaTDH67-2URFE4O9s1NcsAWYx6m__0zru0MY7XeO7MSU7BL-CO_-2g9i4VH8F9k1c2gZaA8qco-kIafPITSsQjftsdSHM2_VF3jMdQpJhS5GE6p",
  },
  {
    id: "srv-physio",
    title: "Vật Lý Trị Liệu Xương Khớp Cột Sống",
    description: "Chương trình nắn chỉnh cột sống chuyên sâu thực hiện bởi bác sĩ y khoa.",
    price: 1200000,
    type: "per-guest",
    image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "srv-meals",
    title: "Gói Ẩm Thực Thực Dưỡng Organic (3 bữa/ngày)",
    description: "Chế độ ăn hữu cơ thuần tự nhiên giúp đào thải độc tố cơ thể hiệu quả.",
    price: 1000000,
    type: "per-guest-per-night",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBPBuz3l1_tgh6QMKcOAHFad9qBmiCfWvK-6SggWr37Fg_92i8n2hEo_6rMUl9rihMwgyugHPEPzCkQohDrWtjxDf9UiWdjyvwNzKJuUklA4jy8qKq-3PD74iloYQxI2MDoA9Xkhq02WQdn-5H90AqwYiM45P73Eadf8lE-wam-Ar4wn0f3M_6qN3iDkB2zJqjShzkZlwIq47NX8BZoAh-sGB4mffwMcCBX-5mAdjNhd5R_8yDtFLFNzQc6a7sJoiAl_N9XSaFzwfnY",
  },
  {
    id: "srv-pickup",
    title: "Xe Điện Đón Tiễn Sân Bay Đà Nẵng",
    description: "Xe sang đón tiễn hai chiều đảm bảo sự thoải mái tối đa cho hành trình.",
    price: 600000,
    type: "flat",
    image: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80",
  },
];

export default function BookingPage() {
  const navigate = useNavigate();
  const location = useLocation();

  // Wizard Step State: 1 = Guest Info, 2 = Select Villa & Services, 3 = Review, 4 = Payment QR
  const [step, setStep] = useState(1);

  // Status Trackers
  const [bookingStatus, setBookingStatus] = useState("DRAFT"); // DRAFT -> PENDING_PAYMENT -> CONFIRMED
  const [paymentStatus, setPaymentStatus] = useState("UNPAID"); // UNPAID -> PENDING -> PAID

  // Database Identity state
  const [packageId, setPackageId] = useState(null);
  const [createdBookingId, setCreatedBookingId] = useState(null);
  const [createdInvoiceId, setCreatedInvoiceId] = useState(null);

  // Itinerary timeline state
  const [itineraryTimeline, setItineraryTimeline] = useState([]);
  const [isLoadingItinerary, setIsLoadingItinerary] = useState(false);

  // Service guest counts state (quantity for each service)
  const [serviceGuestCounts, setServiceGuestCounts] = useState({
    "srv-spa": 1,
    "srv-yoga": 1,
    "srv-physio": 1,
    "srv-meals": 1,
    "srv-pickup": 1,
  });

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

  const getPackageDatabaseId = (pkgId) => {
    if (pkgId === "PKG-001" || pkgId === 1) return 1;
    if (pkgId === "PKG-002" || pkgId === 2) return 2;
    return null;
  };

  useEffect(() => {
    if (location.state?.selectedPackage) {
      const dbPkgId = getPackageDatabaseId(location.state.selectedPackage);
      setPackageId(dbPkgId);
      // Preselect dates for packages (e.g. 5 days for pkg 1, 3 days for pkg 2)
      const durationDays = dbPkgId === 1 ? 5 : dbPkgId === 2 ? 3 : 2;
      const checkInDateStr = new Date(Date.now() + 86400000).toISOString().split("T")[0];
      const checkOutDateStr = new Date(Date.now() + 86400000 + durationDays * 86400000).toISOString().split("T")[0];
      setGuestInfo(prev => ({
        ...prev,
        checkInDate: checkInDateStr,
        checkOutDate: checkOutDateStr
      }));
    }
  }, [location.state]);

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

  // Fetch itinerary timeline when booking is confirmed
  useEffect(() => {
    if (bookingStatus === "CONFIRMED" && createdBookingId) {
      const fetchItinerary = async () => {
        setIsLoadingItinerary(true);
        try {
          const res = await axiosClient.get(`/bookings/${createdBookingId}/itinerary`);
          setItineraryTimeline(res.data.timeline || []);
        } catch (err) {
          console.error("Lỗi khi tải lịch trình:", err);
        } finally {
          setIsLoadingItinerary(false);
        }
      };
      fetchItinerary();
    }
  }, [bookingStatus, createdBookingId]);

  // Selected Villa Info
  const selectedVilla = villasList.find((v) => v.id === selectedVillaId);

  // Calculates Pricing Breakdown
  const villaTotal = selectedVilla ? selectedVilla.price * nightsCount : 0;
  
  let servicesTotal = 0;
  const selectedServices = servicesList.filter((s) => selectedServiceIds.includes(s.id));
  
  selectedServices.forEach((s) => {
    const qty = serviceGuestCounts[s.id] || 1;
    if (s.type === "per-guest") {
      servicesTotal += s.price * qty;
    } else if (s.type === "per-guest-per-night") {
      servicesTotal += s.price * qty * nightsCount;
    } else {
      // flat fee
      servicesTotal += s.price;
    }
  });

  const packagePrice = packageId === 1 ? 12500000 : packageId === 2 ? 7800000 : 0;
  const totalBeforeVat = packageId ? packagePrice : (villaTotal + servicesTotal);
  const vatAmount = totalBeforeVat * 0.10;
  const totalAmount = totalBeforeVat + vatAmount;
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

  const getRoomTypeId = (villaId) => {
    if (villaId === "wood-bungalow") return 1;
    if (villaId === "pebble-bungalow") return 1;
    if (villaId === "zen-villa") return 2;
    if (villaId === "lotus-family-villa") return 3;
    return 1;
  };

  // Submit Draft and go to Payment
  const handleConfirmBooking = async () => {
    setIsConfirming(true);
    try {
      const selectedServices = servicesList.filter((s) => selectedServiceIds.includes(s.id));
      const bookingPayload = {
        fullName: guestInfo.fullName,
        phone: guestInfo.phone,
        email: guestInfo.email,
        packageId: packageId,
        roomTypeId: getRoomTypeId(selectedVillaId),
        checkInDate: guestInfo.checkInDate + "T14:00:00",
        checkOutDate: guestInfo.checkOutDate + "T12:00:00",
        services: selectedServices.map((s) => ({
          serviceId: s.id,
          quantity: serviceGuestCounts[s.id] || 1
        }))
      };

      const bookingRes = await axiosClient.post("/bookings", bookingPayload);
      const savedBooking = bookingRes.data;

      const invoiceRes = await axiosClient.post(`/invoices/create?bookingId=${savedBooking.bookingId}`);
      const savedInvoice = invoiceRes.data;

      setCreatedBookingId(savedBooking.bookingId);
      setCreatedInvoiceId(savedInvoice.invoiceId);

      setBookingStatus("PENDING_PAYMENT");
      setPaymentStatus("PENDING");
      setStep(4);
    } catch (err) {
      console.error("Error creating booking:", err);
      alert("Đã xảy ra lỗi khi đặt phòng: " + (err.response?.data?.message || err.message));
    } finally {
      setIsConfirming(false);
    }
  };

  // Verify deposit payment QR code
  const handleVerifyPayment = async () => {
    setIsVerifyingPayment(true);
    try {
      await axiosClient.post(`/invoices/${createdInvoiceId}/cash-payment`);
      setBookingStatus("CONFIRMED");
      setPaymentStatus("PAID");
    } catch (err) {
      console.error("Error verifying payment:", err);
      alert("Xác minh thanh toán thất bại: " + (err.response?.data?.message || err.message));
    } finally {
      setIsVerifyingPayment(false);
    }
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
      <rect x="72" y="80" width="10" height="14" fill="currentColor" />
      <rect x="86" y="80" width="8" height="8" fill="currentColor" />
      <rect x="6" y="90" width="24" height="4" fill="currentColor" />
      
      {/* Center Icon */}
      <rect x="42" y="42" width="16" height="16" rx="3" fill="white" stroke="currentColor" strokeWidth="2" />
      <path d="M46 50 C46 47, 54 47, 54 50 C54 53, 46 51, 46 54" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
    </svg>
  );

  return (
    <div className="bg-[#fafbfa] min-h-screen pt-28 pb-20 font-sans text-sage-950">
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        
        {/* Navigation Breadcrumbs */}
        <div className="mb-8 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center text-xs font-semibold tracking-wider text-sage-600 hover:text-primary-800 transition-colors uppercase"
          >
            <ArrowLeft className="h-4 w-4 mr-2" /> Quay lại trang chủ
          </Link>
          <span className="text-[10px] bg-primary-100/50 border border-primary-200 text-primary-900 px-3 py-1 font-semibold uppercase tracking-wider">
            Trình hỗ trợ đặt lịch
          </span>
        </div>

        {/* Page Header Title */}
        <div className="text-center mb-12">
          <h1 className="text-resort-title text-sage-950 mb-3 uppercase tracking-wide">
            Đặt Lịch Trị Liệu & Nghỉ Dưỡng
          </h1>
          <p className="text-resort-desc max-w-lg mx-auto">
            Khởi động hành trình phục hồi thân-tâm tại không gian xanh thanh bình của Ngũ Sơn Resort.
          </p>
        </div>

        {/* Wizard Header (Steps Progress Bar) */}
        {bookingStatus !== "CONFIRMED" && (
          <div className="mb-12 max-w-4xl mx-auto">
            <div className="flex items-center justify-between relative">
              
              {/* Progress Line */}
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-primary-100 z-0" />
              <div
                className="absolute left-0 top-1/2 -translate-y-1/2 h-[2px] bg-primary-600 transition-all duration-500 z-0"
                style={{ width: `${((step - 1) / 3) * 100}%` }}
              />

              {/* Step indicator node points */}
              {[
                { number: 1, label: "Thông tin khách" },
                { number: 2, label: "Chọn Villa & Dịch vụ" },
                { number: 3, label: "Xác nhận đơn" },
                { number: 4, label: "Thanh toán cọc" },
              ].map((s) => {
                const isActive = step >= s.number;
                const isCurrent = step === s.number;
                return (
                  <div key={s.number} className="flex flex-col items-center z-10">
                    <div
                      className={`h-9 w-9 flex items-center justify-center font-semibold text-xs transition-all duration-300 ${
                        isActive
                          ? "bg-primary-800 text-white border-2 border-primary-800"
                          : "bg-white text-sage-400 border-2 border-primary-100"
                      } ${isCurrent ? "scale-110 shadow-md ring-4 ring-primary-100" : ""}`}
                    >
                      {step > s.number ? <Check className="h-4 w-4" /> : s.number}
                    </div>
                    <span
                      className={`mt-2.5 text-resort-stepper transition-colors duration-300 hidden md:block ${
                        isActive ? "text-sage-950 font-medium" : "text-sage-400"
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP PANELS CONTAINER */}
        {bookingStatus === "CONFIRMED" ? (
          /* FINAL SUCCESS STATE DISPLAY SCREEN */
          <div className={`bg-white border border-primary-100 max-w-2xl mx-auto p-8 sm:p-12 text-center shadow-md animate-fade-in relative overflow-hidden ${radius.card}`}>
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary-400 via-primary-600 to-primary-400" />
            
            <div className="inline-flex p-4 bg-primary-100 text-primary-800 rounded-full mb-6">
              <CheckCircle2 className="h-14 w-14" />
            </div>

            <h1 className="font-serif text-3xl font-normal text-sage-900 mb-2">
              Đặt Phòng Thành Công!
            </h1>
            <p className="text-sage-600 text-xs sm:text-sm max-w-md mx-auto mb-8 font-light leading-relaxed">
              Cảm ơn quý khách đã tin tưởng lựa chọn Ngũ Sơn Resort. Giao dịch đặt cọc đã được xác minh thành công. Chi tiết đặt phòng đã được lưu ở trạng thái **CONFIRMED**.
            </p>

            {/* Final receipt breakdown */}
            <div className="border border-primary-100 bg-primary-50/20 text-left p-6 sm:p-8 space-y-4 mb-8 text-xs sm:text-sm">
              <div className="flex justify-between pb-3 border-b border-primary-100">
                <span className="font-bold uppercase tracking-wider text-sage-400 text-[10px]">
                  Phiếu Đặt Lịch Trị Liệu & Nghỉ Dưỡng
                </span>
                <span className="font-mono text-primary-800 font-bold">
                  CODE: BK-{createdBookingId}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-y-2.5">
                <span className="text-sage-500 font-light">Họ và tên khách hàng:</span>
                <span className="font-semibold text-right">{guestInfo.fullName}</span>

                <span className="text-sage-500 font-light">Số điện thoại liên lạc:</span>
                <span className="font-semibold text-right">{guestInfo.phone}</span>

                <span className="text-sage-500 font-light">Địa chỉ email:</span>
                <span className="font-semibold text-right">{guestInfo.email}</span>

                <span className="text-sage-500 font-light">Thời gian lưu trú:</span>
                <span className="font-semibold text-right">
                  {guestInfo.checkInDate} → {guestInfo.checkOutDate} ({nightsCount} Đêm)
                </span>

                <span className="text-sage-500 font-light">Số khách đi cùng:</span>
                <span className="font-semibold text-right">{guestInfo.guestsCount} Khách</span>

                <span className="text-sage-500 font-light">Căn biệt thự đã chọn:</span>
                <span className="font-semibold text-right text-primary-800">{selectedVilla?.title}</span>

                {selectedServices.length > 0 && (
                  <>
                    <span className="text-sage-500 font-light">Các dịch vụ kèm theo:</span>
                    <span className="font-semibold text-right text-sage-700">
                      {selectedServices.map((s) => s.title.split("&")[0].trim()).join(", ")}
                    </span>
                  </>
                )}
              </div>

              <div className="pt-4 border-t border-primary-100 space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-sage-500 font-light">Tổng chi phí đặt phòng:</span>
                  <span className="font-semibold text-sage-950">{formatCurrency(totalAmount)}</span>
                </div>
                <div className="flex justify-between text-green-700 font-semibold bg-green-50 px-2 py-1">
                  <span>Số tiền cọc đã thanh toán (30%):</span>
                  <span>{formatCurrency(depositAmount)}</span>
                </div>
                <div className="flex justify-between text-primary-950 font-bold border-t border-primary-100/50 pt-2 text-sm sm:text-base font-serif">
                  <span>Số tiền cần trả tại quầy (70%):</span>
                  <span>{formatCurrency(remainingAmount)}</span>
                </div>
              </div>
            </div>

            {/* ITINERARY TIMELINE DISPLAY */}
            <div className="mt-8 mb-8 text-left border-t border-primary-100 pt-6">
              <h3 className="font-serif text-lg text-sage-900 mb-4 flex items-center gap-2">
                <Compass className="h-5 w-5 text-primary-800 animate-pulse" />
                Lịch Trình Trải Nghiệm Dự Kiến
              </h3>
              
              {isLoadingItinerary ? (
                <div className="flex items-center justify-center py-10 text-sage-500 gap-2.5">
                  <Loader2 className="h-5.5 w-5.5 animate-spin text-primary-800" />
                  <span className="text-xs tracking-wider uppercase">Đang tải lịch trình...</span>
                </div>
              ) : itineraryTimeline && itineraryTimeline.length > 0 ? (
                <div className="relative pl-6 border-l border-primary-200 space-y-6 ml-3 my-4">
                  {itineraryTimeline.map((item, idx) => {
                    let IconComponent = Sparkles;
                    let iconBg = "bg-primary-100 text-primary-800";
                    
                    if (item.activityType === "ROOM_CHECK_IN") {
                      IconComponent = CalendarCheck;
                      iconBg = "bg-green-100 text-green-800";
                    } else if (item.activityType === "ROOM_CHECK_OUT") {
                      IconComponent = Calendar;
                      iconBg = "bg-amber-100 text-amber-800";
                    } else if (item.activityType === "SPA") {
                      IconComponent = Sparkles;
                      iconBg = "bg-purple-100 text-purple-800";
                    } else if (item.activityType === "DIETARY") {
                      IconComponent = Utensils;
                      iconBg = "bg-emerald-100 text-emerald-800";
                    }
                    
                    let timeStr = "";
                    try {
                      const dateObj = new Date(item.time);
                      const hours = String(dateObj.getHours()).padStart(2, '0');
                      const minutes = String(dateObj.getMinutes()).padStart(2, '0');
                      const day = String(dateObj.getDate()).padStart(2, '0');
                      const month = String(dateObj.getMonth() + 1).padStart(2, '0');
                      timeStr = `${hours}:${minutes} - ${day}/${month}`;
                    } catch (e) {
                      timeStr = item.time;
                    }
                    
                    return (
                      <div key={idx} className="relative group">
                        {/* Timeline dot */}
                        <div className={`absolute -left-[32px] top-0.5 p-1.5 rounded-full border border-white shadow-xs transition-transform duration-300 group-hover:scale-110 ${iconBg}`}>
                          <IconComponent className="h-3.5 w-3.5" />
                        </div>
                        
                        <div className="bg-sage-50/20 hover:bg-sage-50/50 p-4 border border-primary-100/20 transition-all duration-300">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1.5">
                            <span className="font-semibold text-xs sm:text-sm text-sage-900">
                              {item.title}
                            </span>
                            <span className="inline-flex items-center text-[10px] font-semibold text-primary-800 bg-primary-50 px-2 py-0.5 font-mono rounded-none">
                              <Clock className="h-3 w-3 mr-1" />
                              {timeStr}
                            </span>
                          </div>
                          <p className="text-[11px] sm:text-xs text-sage-500 font-light leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-6 text-xs text-sage-400 italic bg-sage-50/20 border border-dashed border-sage-200">
                  Không thể lấy thông tin lịch trình lúc này. Vui lòng liên hệ quầy lễ tân để biết chi tiết.
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link
                to="/"
                className="inline-flex items-center justify-center px-8 py-3 bg-primary-800 text-white text-resort-button tracking-wider hover:bg-primary-900 transition-all uppercase rounded-none cursor-pointer"
              >
                Về trang chủ
              </Link>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center justify-center px-8 py-3 border border-sage-800 text-sage-800 text-resort-button tracking-wider hover:bg-sage-50 transition-all uppercase rounded-none"
              >
                In phiếu xác nhận
              </button>
            </div>

            <div className="mt-8 pt-6 border-t border-sage-100 flex justify-center items-center text-[10px] text-sage-400 space-x-2">
              <ShieldCheck className="h-4.5 w-4.5 text-primary-600" />
              <span>Giao dịch bảo mật SSL. Email xác nhận đặt phòng đã được gửi tự động.</span>
            </div>
          </div>
        ) : (
          /* ACTIVE STEPS FLOW */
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
              {step === 2 && (() => {
                const vipVillas = villasList.filter((v) => v.id === "zen-villa" || v.id === "lotus-family-villa");
                const standardVillas = villasList.filter((v) => v.id === "wood-bungalow" || v.id === "pebble-bungalow");
                return (
                  <div className="space-y-12 text-left animate-fade-in">
                    
                    {/* Section 1: Villa Selection */}
                    <section className="bg-[#fbf9f8] border border-[#c4c7cc]/35 rounded-none overflow-hidden shadow-[0_4px_25px_rgba(0,0,0,0.015)]">
                      <div className="p-6 sm:p-8">
                        <div className="mb-8 border-b border-[#c4c7cc]/20 pb-4">
                          <h2 className="bg-[#000812] text-white px-5 py-2 inline-block font-serif text-[18px] mb-2 font-semibold">
                            Bước 2: Chọn Không Gian Nghỉ Dưỡng
                          </h2>
                          <p className="text-[#43474c] text-xs sm:text-sm italic font-light mt-1">
                            Lựa chọn biệt thự mang phong cách kiến trúc đặc trưng phù hợp với tâm hồn bạn.
                          </p>
                        </div>
                        
                        <div className="mb-4">
                          <h3 className="border-l-4 border-[#775a19] pl-4 font-serif text-[20px] text-[#000812] mb-8 font-semibold">
                            Hạng Phòng & Biệt Thự Nghỉ Dưỡng
                          </h3>
                          
                          <div className="space-y-10">
                            {/* Hạng VIP */}
                            <div>
                              <h4 className="font-sans text-[12px] text-[#775a19] tracking-[0.2em] uppercase mb-6 flex items-center gap-3 font-semibold">
                                <span className="h-px w-8 bg-[#775a19]"></span> Hạng VIP
                              </h4>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {vipVillas.map((villa) => {
                                  const isSelected = selectedVillaId === villa.id;
                                  return (
                                    <div key={villa.id} className="bg-white border border-[#c4c7cc]/40 overflow-hidden group shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col justify-between">
                                      <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
                                        <img 
                                          alt={villa.title} 
                                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                                          src={villa.image} 
                                        />
                                        <div className="absolute top-4 right-4 bg-[#775a19] text-white px-3 py-1 font-sans text-[11px] shadow-lg font-semibold tracking-wider">
                                          {formatCurrency(villa.price)}/đêm
                                        </div>
                                      </div>
                                      
                                      <div className="p-6 flex-grow flex flex-col justify-between">
                                        <div>
                                          <div className="flex flex-wrap items-center gap-4 text-[10px] text-[#43474c] mb-3 font-semibold tracking-wider uppercase">
                                            <span className="flex items-center gap-1 uppercase bg-[#efeded] px-2 py-0.5 text-[#000812]">
                                              {villa.view}
                                            </span>
                                            <span className="flex items-center gap-1">
                                              <span className="material-symbols-outlined text-[14px]">square_foot</span> {villa.size}
                                            </span>
                                            <span className="flex items-center gap-1">
                                              <span className="material-symbols-outlined text-[14px]">person</span> {villa.capacity}
                                            </span>
                                          </div>
                                          
                                          <h4 className="font-serif text-[18px] sm:text-[20px] text-[#000812] mb-3 font-semibold">
                                            {villa.title}
                                          </h4>
                                          <p className="text-[#43474c] text-xs line-clamp-2 mb-6 leading-relaxed font-light">
                                            {villa.description}
                                          </p>
                                        </div>
                                        
                                        <button
                                          type="button"
                                          onClick={() => setSelectedVillaId(villa.id)}
                                          className={`w-full border-2 py-3 font-sans text-[12px] uppercase transition-all tracking-widest cursor-pointer ${
                                            isSelected
                                              ? "bg-[#000812] text-white border-[#000812] font-semibold"
                                              : "border-[#000812] text-[#000812] hover:bg-[#000812] hover:text-white"
                                          }`}
                                        >
                                          {isSelected ? "✓ Đã Chọn" : "Chọn Phòng Này"}
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                            
                            {/* Hạng Thường */}
                            <div>
                              <h4 className="font-sans text-[12px] text-[#43474c]/70 tracking-[0.2em] uppercase mb-6 flex items-center gap-3 font-semibold">
                                <span className="h-px w-8 bg-[#c4c7cc]"></span> Hạng Thường
                              </h4>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {standardVillas.map((villa) => {
                                  const isSelected = selectedVillaId === villa.id;
                                  return (
                                    <div key={villa.id} className="bg-white border border-[#c4c7cc]/40 overflow-hidden group shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col justify-between">
                                      <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
                                        <img 
                                          alt={villa.title} 
                                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                                          src={villa.image} 
                                        />
                                        <div className="absolute top-4 right-4 bg-[#775a19] text-white px-3 py-1 font-sans text-[11px] shadow-lg font-semibold tracking-wider">
                                          {formatCurrency(villa.price)}/đêm
                                        </div>
                                      </div>
                                      
                                      <div className="p-6 flex-grow flex flex-col justify-between">
                                        <div>
                                          <div className="flex flex-wrap items-center gap-4 text-[10px] text-[#43474c] mb-3 font-semibold tracking-wider uppercase">
                                            <span className="flex items-center gap-1 uppercase bg-[#efeded] px-2 py-0.5 text-[#000812]">
                                              {villa.view}
                                            </span>
                                            <span className="flex items-center gap-1">
                                              <span className="material-symbols-outlined text-[14px]">square_foot</span> {villa.size}
                                            </span>
                                            <span className="flex items-center gap-1">
                                              <span className="material-symbols-outlined text-[14px]">person</span> {villa.capacity}
                                            </span>
                                          </div>
                                          
                                          <h4 className="font-serif text-[18px] sm:text-[20px] text-[#000812] mb-3 font-semibold">
                                            {villa.title}
                                          </h4>
                                          <p className="text-[#43474c] text-xs line-clamp-2 mb-6 leading-relaxed font-light">
                                            {villa.description}
                                          </p>
                                        </div>
                                        
                                        <button
                                          type="button"
                                          onClick={() => setSelectedVillaId(villa.id)}
                                          className={`w-full border-2 py-3 font-sans text-[12px] uppercase transition-all tracking-widest cursor-pointer ${
                                            isSelected
                                              ? "bg-[#000812] text-white border-[#000812] font-semibold"
                                              : "border-[#000812] text-[#000812] hover:bg-[#000812] hover:text-white"
                                          }`}
                                        >
                                          {isSelected ? "✓ Đã Chọn" : "Chọn Phòng Này"}
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </section>
                    
                    <div className="py-8 flex items-center justify-center">
                      <div className="h-px bg-[#c4c7cc]/30 flex-1"></div>
                      <Flower2 className="mx-6 h-6 w-6 text-[#775a19]" />
                      <div className="h-px bg-[#c4c7cc]/30 flex-1"></div>
                    </div>
                    
                    {/* Section 2: Wellness Services */}
                    <section className="bg-white border border-[#c4c7cc]/20 rounded-none overflow-hidden">
                      <div className="p-6 sm:p-8">
                        <div className="mb-8 border-b border-[#c4c7cc]/25 pb-4">
                          <h2 className="bg-[#efeded] px-5 py-2 inline-block font-serif text-[18px] text-[#000812] mb-2 font-semibold">
                            Trải Nghiệm & Trị Liệu Đi Kèm
                          </h2>
                          <p className="text-[#43474c] text-xs sm:text-sm italic font-light mt-1">
                            Nâng tầm kỳ nghỉ với những liệu trình phục hồi sức khỏe chuyên sâu.
                          </p>
                        </div>
                        
                        <div className="space-y-6">
                          <h3 className="border-l-4 border-[#000812] pl-4 font-serif text-[20px] text-[#000812] mb-8 font-semibold">
                            Dịch Vụ Chăm Sóc Sức Khỏe & Tiện Ích
                          </h3>
                          
                          <div className="space-y-6">
                            {servicesList.map((service) => {
                              const isSelected = selectedServiceIds.includes(service.id);
                              return (
                                <div key={service.id} className="border border-[#c4c7cc]/30 bg-white overflow-hidden group hover:border-[#775a19] transition-colors duration-300 flex flex-col md:flex-row">
                                  <div className="md:w-1/3 aspect-[4/3] md:aspect-auto overflow-hidden bg-stone-100">
                                    <img 
                                      alt={service.title} 
                                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                                      src={service.image} 
                                    />
                                  </div>
                                  
                                  <div className="p-6 flex-grow flex flex-col justify-between">
                                    <div>
                                      <div className="flex justify-between items-start mb-2 gap-4">
                                        <h5 className="font-serif text-[18px] text-[#000812] font-semibold">
                                          {service.title}
                                        </h5>
                                        <div className="text-right flex-shrink-0">
                                          <div className="font-serif text-[16px] text-[#775a19] font-bold">
                                            {formatCurrency(service.price)}
                                          </div>
                                          <div className="text-[10px] text-[#43474c] font-semibold uppercase tracking-wider">
                                            {service.type === "per-guest"
                                              ? "/ Khách"
                                              : service.type === "per-guest-per-night"
                                              ? "/ Người / Ngày"
                                              : "/ Lượt"}
                                          </div>
                                        </div>
                                      </div>
                                      <p className="text-[#43474c] text-xs sm:text-sm italic mb-6 font-light">
                                        {service.description}
                                      </p>
                                    </div>
                                    
                                    <div>
                                      <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                          <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#43474c]">Số lượng người</label>
                                          <input 
                                            className="w-full border border-[#c4c7cc] px-3 py-1.5 text-xs bg-stone-50/50 outline-none" 
                                            min="1" 
                                            type="number" 
                                            value={serviceGuestCounts[service.id] || 1}
                                            onChange={(e) => {
                                              const val = Math.max(1, parseInt(e.target.value) || 1);
                                              setServiceGuestCounts(prev => ({ ...prev, [service.id]: val }));
                                            }}
                                          />
                                        </div>
                                        <div className="space-y-1">
                                          <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#43474c]">
                                            {service.type === "per-guest-per-night" ? "Số ngày dùng" : "Thời gian"}
                                          </label>
                                          <select className="w-full border border-[#c4c7cc] px-3 py-1.5 text-xs bg-transparent outline-none">
                                            {service.type === "per-guest-per-night" ? (
                                              <>
                                                <option>1 ngày</option>
                                                <option>2 ngày</option>
                                                <option>3 ngày</option>
                                              </>
                                            ) : (
                                              <>
                                                <option>60 phút</option>
                                                <option>90 phút</option>
                                                <option>120 phút</option>
                                              </>
                                            )}
                                          </select>
                                        </div>
                                      </div>
                                      
                                      <button
                                        type="button"
                                        onClick={() => handleToggleService(service.id)}
                                        className={`mt-6 w-full border-2 py-2.5 font-sans text-[12px] uppercase transition-all tracking-wider font-semibold cursor-pointer ${
                                          isSelected
                                            ? "bg-[#000812] text-white border-[#000812]"
                                            : "border-[#000812] text-[#000812] hover:bg-[#000812] hover:text-white"
                                        }`}
                                      >
                                        {isSelected ? "✓ Đã Thêm Vào Đơn" : "Thêm Vào Đơn Đặt"}
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </section>
                    
                    {/* Navigation actions */}
                    <div className="pt-6 border-t border-[#c4c7cc]/30 flex justify-between gap-4">
                      <button
                        type="button"
                        onClick={handlePrevStep}
                        className="px-8 py-3.5 border border-[#43474c] text-[#43474c] text-resort-button tracking-wider hover:bg-stone-100 transition-all uppercase rounded-none flex items-center cursor-pointer font-semibold"
                      >
                        <ArrowLeft className="h-4 w-4 mr-1.5" /> Quay lại
                      </button>
                      
                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="px-10 py-3.5 bg-[#000812] hover:bg-[#000812]/90 text-white text-resort-button tracking-[0.15em] transition-all uppercase rounded-none flex items-center cursor-pointer font-semibold shadow-md"
                      >
                        Kiểm tra đơn đặt <ChevronRight className="h-4 w-4 ml-1.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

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
                            className="text-sage-450 hover:text-primary-850 transition-colors p-1"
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
                    <div className="flex justify-between text-xs text-sage-800">
                      <span>Phí VAT (10%):</span>
                      <span className="font-mono">{formatCurrency(vatAmount)}</span>
                    </div>

                    <div className="flex justify-between font-serif text-base text-sage-950 border-t border-primary-100 pt-2">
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
                      <span>TRẠNG THÁI ĐẶT PHÒNG:</span>
                      <span className={`font-bold ${bookingStatus === "CONFIRMED" ? "text-green-700" : bookingStatus === "PENDING_PAYMENT" ? "text-amber-700" : "text-sage-500"}`}>
                        {bookingStatus === "CONFIRMED" ? "ĐÃ XÁC NHẬN" : bookingStatus === "PENDING_PAYMENT" ? "CHỜ THANH TOÁN" : "BẢN NHÁP"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>TRẠNG THÁI THANH TOÁN:</span>
                      <span className={`font-bold ${paymentStatus === "PAID" ? "text-green-700" : paymentStatus === "PENDING" ? "text-amber-700" : "text-sage-500"}`}>
                        {paymentStatus === "PAID" ? "ĐÃ THANH TOÁN" : paymentStatus === "PENDING" ? "CHỜ XÁC MINH" : "CHƯA THANH TOÁN"}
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
