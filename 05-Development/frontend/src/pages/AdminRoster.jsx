import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Menu,
  Clock,
  ArrowLeft,
  LayoutDashboard,
  Users,
  Bed,
  Shield,
  Flower,
  MessageSquare,
  CreditCard,
  Ticket,
  Package,
} from "lucide-react";
import { shiftApi } from "../api";
import AdminSidebar from "../components/admin/AdminSidebar";
import ManageShifts from "../components/admin/ManageShifts";

export default function AdminRoster() {
  const [shifts, setShifts] = useState([]);
  const [swapRequests, setSwapRequests] = useState([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  // Sidebar items mirroring AdminDashboard
  const sidebarItems = [
    { id: "dashboard", label: "Tổng Quan Vận Hành", icon: LayoutDashboard },
    { id: "users", label: "Quản Lý Tài Khoản", icon: Users },
    { id: "rooms", label: "Quản Lý Phòng Nghỉ", icon: Bed },
    { id: "guests", label: "Thông Tin Khách Trú", icon: Shield },
    { id: "services", label: "Quản Lý Dịch Vụ", icon: Flower },
    { id: "support", label: "Phản Hồi & Khiếu Nại", icon: MessageSquare },
    { id: "payments", label: "Nhật Ký Hóa Đơn", icon: CreditCard },
    { id: "vouchers", label: "Quản Lý Voucher", icon: Ticket },
    { id: "shifts", label: "Điều Hành Ca Trực", icon: Clock },
    { id: "inventory", label: "Kho Vật Tư Tiêu Hao", icon: Package },
  ];

  const loadShifts = async (startDate, endDate) => {
    try {
      const data = await shiftApi.getAllShifts(startDate, endDate);
      setShifts(data || []);
    } catch (err) {
      console.error("Error loading shifts:", err);
    }
  };

  const loadSwapRequests = async () => {
    try {
      const data = await shiftApi.getAllSwapRequests();
      setSwapRequests(data || []);
    } catch (err) {
      console.error("Error loading swap requests:", err);
    }
  };

  useEffect(() => {
    loadSwapRequests();
  }, []);

  const handleLogout = () => {
    alert("Đang đăng xuất khỏi phiên làm việc Admin...");
    ["token", "userEmail", "userRole", "userFullName", "userSpecialty", "specialistRole"].forEach((k) => {
      localStorage.removeItem(k);
      sessionStorage.removeItem(k);
    });
    navigate("/dang-nhap");
  };

  return (
    <div className="admin-theme min-h-screen bg-primary-50 flex flex-col lg:flex-row text-left relative">
      {/* Mobile Top Navbar */}
      <div className="lg:hidden flex items-center justify-between p-4 bg-primary-950 text-white sticky top-0 z-40 shadow-md">
        <div className="flex items-center space-x-2">
          <div className="p-1 bg-primary-850 rounded text-white">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <span className="font-serif text-sm font-normal tracking-wide">
            Ngũ Sơn Admin
          </span>
        </div>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 rounded-lg bg-white/10 hover:bg-white/20 focus:outline-none cursor-pointer"
        >
          <Menu className="h-5 w-5 text-white" />
        </button>
      </div>

      {/* Sidebar Layout */}
      <AdminSidebar
        activeTab="shifts"
        setActiveTab={() => {}}
        handleLogout={handleLogout}
        sidebarItems={sidebarItems}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
      />

      {/* Main Content Area */}
      <main className="flex-grow flex flex-col overflow-y-auto max-h-screen custom-scrollbar min-w-0">
        {/* Top Header navbar */}
        <header className="h-16 bg-white border-b border-primary-100 flex items-center justify-between px-8 flex-shrink-0">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate("/admin")}
              className="p-1.5 hover:bg-primary-50 text-sage-600 hover:text-sage-900 border border-primary-100 rounded-sm cursor-pointer transition-colors flex items-center justify-center"
              title="Quay lại Dashboard"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <h1 className="font-serif text-lg font-normal text-sage-950">
              Màn hình điều hành ca trực & Roster phân công nhân sự
            </h1>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-[10px] font-bold text-primary-900 bg-primary-100 px-3 py-1 uppercase tracking-wider">
              Phiên trực: System Admin
            </span>
          </div>
        </header>

        {/* Inner page content container */}
        <div className="p-8 flex-grow space-y-6">
          <ManageShifts
            shifts={shifts}
            swapRequests={swapRequests}
            loadShifts={loadShifts}
            loadSwapRequests={loadSwapRequests}
          />
        </div>
      </main>
    </div>
  );
}
