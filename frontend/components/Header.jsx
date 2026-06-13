import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Leaf, Calendar, Loader2, Clock, Sparkles, Utensils, CalendarCheck, Flower2 } from "lucide-react";
import axiosClient from "../api/axiosClient";

const navItems = [
  { label: "Trang chủ", href: "/" },
  { label: "Phòng nghỉ", href: "/phong-o" },
  { label: "Gói nghỉ dưỡng", href: "/goi-nghi-duong" },
  { label: "Spa & Wellness", href: "/spa" },
  { label: "Ẩm thực", href: "/nha-hang" },
  { label: "Khuyến mãi", href: "/khuyen-mai" },
  { label: "Blog", href: "/blog" },
];

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  // Itinerary Search State
  const [isItineraryModalOpen, setIsItineraryModalOpen] = useState(false);
  const [searchPhone, setSearchPhone] = useState("");
  const [itineraryTimeline, setItineraryTimeline] = useState(null);
  const [bookingId, setBookingId] = useState(null);
  const [isLoadingItinerary, setIsLoadingItinerary] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSearchItinerary = async (e) => {
    e.preventDefault();
    if (!searchPhone.trim()) return;
    setIsLoadingItinerary(true);
    setErrorMsg("");
    setItineraryTimeline(null);
    try {
      const res = await axiosClient.get(`/bookings/itinerary-by-phone?phone=${searchPhone.trim()}`);
      setItineraryTimeline(res.data.timeline || []);
      setBookingId(res.data.bookingId);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || "Không tìm thấy lịch trình hoặc số điện thoại không hợp lệ.");
    } finally {
      setIsLoadingItinerary(false);
    }
  };

  const closeItineraryModal = () => {
    setIsItineraryModalOpen(false);
    setSearchPhone("");
    setItineraryTimeline(null);
    setBookingId(null);
    setErrorMsg("");
  };

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isAdminOrStaff =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/staff") ||
    location.pathname.startsWith("/chef") ||
    location.pathname.startsWith("/specialist");
  if (isAdminOrStaff) {
    return null;
  }
  const isHomePage = location.pathname === "/";

  // Header is glass and dark-text if scrolled OR if we are on any subpage
  const showGlass = isScrolled || !isHomePage;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        showGlass
          ? "glass-header shadow-[0_2px_15px_rgba(0,0,0,0.03)] py-3.5"
          : "bg-gradient-to-b from-black/60 to-transparent py-6"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="flex items-center justify-between h-12">
          {/* Left Side: Logo & Resort Name */}
          <Link
            to="/"
            className="flex-shrink-0 flex items-center space-x-3 group focus:outline-none"
          >
            <div
              className={`relative p-2 rounded-full transition-all duration-500 ease-out group-hover:scale-110 ${
                showGlass
                  ? "bg-primary-100 text-primary-800 group-hover:bg-primary-200"
                  : "bg-white/10 text-white group-hover:bg-white/20"
              }`}
            >
              <Leaf className="h-5 w-5 transition-transform duration-500 ease-out group-hover:rotate-[15deg]" />
            </div>
            <div className="flex flex-col justify-center leading-none mt-0.5">
              <span
                className={`font-serif text-lg font-normal tracking-wider transition-colors duration-350 ${
                  showGlass ? "text-primary-900" : "text-white"
                }`}
              >
                Ngũ Sơn
              </span>
              <span
                className={`font-sans text-[8px] font-semibold tracking-[0.3em] uppercase transition-colors duration-350 mt-1 ${
                  showGlass ? "text-primary-600" : "text-primary-100/80"
                }`}
              >
                Resort & Spa
              </span>
            </div>
          </Link>

          {/* Center Side: Simplified Menu Items with Sliding Underlines */}
          <nav className="hidden xl:flex space-x-8 font-medium text-sm tracking-wide flex-shrink-0">
            {navItems.map((item, index) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={index}
                  to={item.href}
                  className={`whitespace-nowrap relative py-1 transition-colors duration-300 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-full after:origin-left after:transition-transform after:duration-300 ${
                    isActive
                      ? "after:scale-x-100"
                      : "after:scale-x-0 hover:after:scale-x-100"
                  } ${
                    showGlass
                      ? `text-sage-700 hover:text-primary-900 after:bg-primary-800 ${
                          isActive ? "text-primary-900 font-semibold" : ""
                        }`
                      : `text-white/80 hover:text-white after:bg-white ${
                          isActive ? "text-white font-semibold" : ""
                        }`
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Side: Separate Login / Register / Book buttons */}
          <div className="hidden xl:flex items-center space-x-2 flex-shrink-0">
            <button
              onClick={() => setIsItineraryModalOpen(true)}
              className={`whitespace-nowrap px-3 py-2 text-xs font-semibold tracking-wider transition-all duration-300 hover:scale-105 cursor-pointer uppercase flex items-center gap-1.5 ${
                showGlass ? "text-sage-700 hover:text-primary-900" : "text-white/80 hover:text-white"
              }`}
            >
              <Calendar className="h-4 w-4 text-[#775a19]" /> Lịch trình
            </button>
            <Link
              to="/dang-nhap"
              className={`whitespace-nowrap px-3 py-2 text-xs font-semibold tracking-wider transition-all duration-300 hover:scale-105 ${
                showGlass ? "text-sage-700 hover:text-primary-900" : "text-white/80 hover:text-white"
              }`}
            >
              Đăng nhập
            </Link>
            <Link
              to="/dang-ky"
              className={`whitespace-nowrap px-4 py-2 text-xs font-semibold tracking-wider transition-all duration-300 hover:scale-105 ${
                showGlass ? "text-sage-700 hover:text-primary-900" : "text-white/80 hover:text-white"
              }`}
            >
              Đăng ký
            </Link>
            <Link
              to="/dat-lich"
              className={`whitespace-nowrap px-5 py-2.5 rounded-none text-xs font-semibold tracking-wider transition-all duration-300 hover:scale-105 hover:shadow-md ${
                showGlass
                  ? "bg-primary-800 hover:bg-primary-900 text-white"
                  : "bg-white hover:bg-white/95 text-primary-950"
              }`}
            >
              Đặt lịch
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex xl:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              type="button"
              className={`inline-flex items-center justify-center p-2 rounded-md transition-colors ${
                showGlass
                  ? "text-sage-800 hover:bg-primary-50"
                  : "text-white hover:bg-white/10"
              }`}
              aria-controls="mobile-menu"
              aria-expanded={isOpen}
            >
              <span className="sr-only">Mở menu</span>
              {isOpen ? (
                <X className="block h-6 w-6" />
              ) : (
                <Menu className="block h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      <div
        className={`xl:hidden absolute top-20 left-0 right-0 transition-all duration-300 ease-in-out border-b border-primary-100 ${
          isOpen ? "max-h-screen opacity-100" : "max-h-0 opacity-0 overflow-hidden"
        }`}
        id="mobile-menu"
      >
        <div className="px-6 py-6 space-y-1 bg-white shadow-lg">
          {navItems.map((item, index) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={index}
                to={item.href}
                onClick={() => setIsOpen(false)}
                className={`block px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-200 hover:translate-x-1.5 ${
                  isActive
                    ? "bg-primary-50 text-primary-900 font-semibold border-l-2 border-primary-800"
                    : "text-sage-800 hover:bg-primary-50 hover:text-primary-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-4 border-t border-primary-50 flex flex-col space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/dang-nhap"
                onClick={() => setIsOpen(false)}
                className="text-center py-2.5 text-sm font-medium text-sage-700 hover:text-primary-900 transition-colors duration-200 border border-primary-100/50"
              >
                Đăng nhập
              </Link>
              <Link
                to="/dang-ky"
                onClick={() => setIsOpen(false)}
                className="text-center py-2.5 text-sm font-medium text-sage-700 hover:text-primary-900 transition-colors duration-200 border border-primary-100/50"
              >
                Đăng ký
              </Link>
            </div>
            <button
              onClick={() => {
                setIsOpen(false);
                setIsItineraryModalOpen(true);
              }}
              className="w-full text-center py-2.5 rounded-none text-sm font-medium border border-primary-100 hover:bg-primary-50 text-sage-850 shadow-sm transition-all duration-200 uppercase flex items-center justify-center gap-2 cursor-pointer mb-2"
            >
              <Calendar className="h-4 w-4 text-[#775a19]" /> Xem lịch trình
            </button>
            <Link
              to="/dat-lich"
              onClick={() => setIsOpen(false)}
              className="w-full text-center py-2.5 rounded-none text-sm font-medium bg-primary-800 hover:bg-primary-900 text-white shadow-sm transition-all duration-200"
            >
              Đặt lịch trải nghiệm
            </Link>
          </div>
        </div>
      </div>

      {/* ITINERARY SEARCH MODAL */}
      {isItineraryModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-[#fbf9f8] border border-[#c4c7cc]/30 max-w-lg w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 relative shadow-2xl rounded-none text-left">
            
            {/* Close Button */}
            <button
              type="button"
              onClick={closeItineraryModal}
              className="absolute top-4 right-4 text-sage-400 hover:text-sage-850 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            
            {/* Modal Header */}
            <h3 className="font-serif text-xl text-[#000812] mb-2 uppercase tracking-wide flex items-center gap-2 font-semibold">
              <Flower2 className="h-5 w-5 text-[#775a19]" /> Tra cứu lịch trình trải nghiệm
            </h3>
            <p className="text-xs text-[#43474c] italic font-light mb-6">
              Nhập số điện thoại đăng ký của bạn để xem toàn bộ lịch trình chăm sóc spa, ẩm thực dưỡng sinh và các hoạt động phục hồi.
            </p>
            
            {/* Search Form */}
            <form onSubmit={handleSearchItinerary} className="space-y-4 mb-6">
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="tel"
                  placeholder="Nhập số điện thoại (ví dụ: 0901234567)"
                  value={searchPhone}
                  onChange={(e) => setSearchPhone(e.target.value)}
                  className="flex-grow border border-[#c4c7cc] px-4 py-2.5 text-sm outline-none focus:border-[#775a19] bg-white text-sage-900 rounded-none"
                  required
                />
                <button
                  type="submit"
                  disabled={isLoadingItinerary}
                  className="bg-[#000812] text-white px-6 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-[#000812]/90 disabled:opacity-75 cursor-pointer flex items-center justify-center gap-1.5 rounded-none"
                >
                  {isLoadingItinerary ? <Loader2 className="h-4 w-4 animate-spin" /> : "Tra cứu"}
                </button>
              </div>
              {errorMsg && <p className="text-xs text-red-650 font-medium">{errorMsg}</p>}
            </form>
            
            {/* Timeline Results */}
            {itineraryTimeline && (
              <div className="border-t border-[#c4c7cc]/30 pt-6 animate-fade-in">
                {itineraryTimeline.length > 0 ? (
                  <>
                    <h4 className="font-serif text-xs sm:text-sm text-[#000812] mb-4 font-semibold uppercase tracking-wider">
                      Lịch trình của bạn (Mã đặt phòng: BK-{bookingId})
                    </h4>
                    
                    <div className="relative pl-6 border-l border-primary-200 space-y-6 ml-3 my-4">
                      {itineraryTimeline.map((item, idx) => {
                        let IconComponent = Sparkles;
                        let iconBg = "bg-primary-100 text-primary-850";
                        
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
                            <div className={`absolute -left-[32px] top-0.5 p-1.5 rounded-full border border-white shadow-xs transition-transform duration-300 group-hover:scale-110 ${iconBg}`}>
                              <IconComponent className="h-3.5 w-3.5" />
                            </div>
                            
                            <div className="bg-white p-4 border border-[#c4c7cc]/20 hover:shadow-xs transition-all duration-300 text-xs">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1.5">
                                <span className="font-semibold text-sage-900">
                                  {item.title}
                                </span>
                                <span className="inline-flex items-center text-[10px] font-semibold text-primary-850 bg-primary-50 px-2 py-0.5 font-mono rounded-none">
                                  <Clock className="h-3 w-3 mr-1" />
                                  {timeStr}
                                </span>
                              </div>
                              <p className="text-[11px] text-sage-500 font-light leading-relaxed">
                                {item.description}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-sage-400 italic text-center py-4 bg-white border border-[#c4c7cc]/20">
                    Không có lịch trình hoạt động nào được ghi nhận.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
