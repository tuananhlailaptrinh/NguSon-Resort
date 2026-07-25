import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShieldCheck, LogOut, X, User, ChevronDown, ChevronRight,
  LayoutDashboard, Bed, Users, Shield, Flower, Ticket, CreditCard,
  Clock, Package, MessageSquare
} from "lucide-react";

const DEFAULT_GROUPS = [
  {
    id: "overview_group",
    title: "Vận Hành Hàng Ngày",
    items: [
      { id: "dashboard", label: "Tổng Quan Vận Hành", icon: LayoutDashboard },
    ],
  },
  {
    id: "hospitality_group",
    title: "Lưu Trú & Nhân Sự",
    items: [
      { id: "rooms", label: "Quản Lý Phòng Nghỉ", icon: Bed },
      { id: "guests", label: "Thông Tin Khách Trú", icon: Shield },
      { id: "users", label: "Quản Lý Tài Khoản", icon: Users },
    ],
  },
  {
    id: "services_finance_group",
    title: "Dịch Vụ & Tài Chính",
    items: [
      { id: "services", label: "Quản Lý Dịch Vụ", icon: Flower },
      { id: "vouchers", label: "Quản Lý Voucher", icon: Ticket },
      { id: "payments", label: "Nhật Ký Hóa Đơn", icon: CreditCard },
    ],
  },
  {
    id: "operations_group",
    title: "Điều Hành & Kho Bãi",
    items: [
      { id: "shifts", label: "Điều Hành Ca Trực", icon: Clock },
      { id: "inventory", label: "Kho Vật Tư Tiêu Hao", icon: Package },
      { id: "support", label: "Phản Hồi & Khiếu Nại", icon: MessageSquare },
    ],
  },
];

export default function AdminSidebar({
  activeTab,
  setActiveTab,
  handleLogout,
  sidebarItems,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
}) {
  const navigate = useNavigate();
  const [openGroups, setOpenGroups] = useState({
    overview_group: true,
    hospitality_group: true,
    services_finance_group: true,
    operations_group: true,
  });

  const toggleGroup = (groupId) => {
    setOpenGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  return (
    <>
      {/* Mobile Sidebar Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-45 lg:hidden backdrop-blur-xs transition-opacity duration-300"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 w-72 bg-gradient-to-b from-[#0e1d13] via-[#09150d] to-[#040905] text-white flex flex-col justify-between py-5 flex-shrink-0 z-50 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:h-screen lg:z-30 shadow-2xl border-r border-white/5`}
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Header Brand Logo */}
          <div className="px-6 pb-4 shrink-0 flex items-center justify-between border-b border-white/10">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30 shadow-sm">
                <ShieldCheck className="h-6 w-6 animate-pulse" />
              </div>
              <div>
                <h2 className="font-serif text-base font-bold tracking-wide text-white">
                  Quản Trị Resort
                </h2>
                <span className="text-[9px] font-extrabold text-emerald-400 tracking-widest uppercase block">
                  ADMIN PANEL HUB
                </span>
              </div>
            </div>
            {/* Close button on mobile */}
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="lg:hidden p-1.5 text-white/50 hover:text-white hover:bg-white/10 rounded-lg cursor-pointer transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Grouped Navigation Links */}
          <nav className="flex-1 px-3 py-4 space-y-4 overflow-y-auto custom-scrollbar">
            {DEFAULT_GROUPS.map((group) => {
              const isOpen = openGroups[group.id] !== false;
              const hasActiveChild = group.items.some((item) => activeTab === item.id);

              return (
                <div key={group.id} className="space-y-1">
                  {/* Category Header */}
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-extrabold tracking-wider uppercase text-emerald-400/90 hover:text-emerald-300 cursor-pointer group"
                  >
                    <span className="flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${hasActiveChild ? "bg-emerald-400 shadow-xs" : "bg-emerald-800"}`} />
                      {group.title}
                    </span>
                    {isOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 text-emerald-500/70 group-hover:text-emerald-300 transition-transform" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-emerald-500/70 group-hover:text-emerald-300 transition-transform" />
                    )}
                  </button>

                  {/* Sub-items list (Mini Sidebar) */}
                  {isOpen && (
                    <div className="space-y-1 pl-2 border-l border-emerald-900/40 ml-2.5">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeTab === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => {
                              if (item.id === "shifts") {
                                navigate("/admin/roster");
                              } else {
                                if (setActiveTab) {
                                  setActiveTab(item.id);
                                }
                                navigate("/admin", { state: { tab: item.id } });
                              }
                              setIsMobileMenuOpen(false);
                            }}
                            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer relative group ${
                              isActive
                                ? "bg-gradient-to-r from-emerald-900/80 to-emerald-950/60 text-emerald-100 border border-emerald-500/40 shadow-sm font-bold"
                                : "text-white/70 hover:bg-white/5 hover:text-white"
                            }`}
                          >
                            <Icon
                              className={`h-4 w-4 shrink-0 transition-colors duration-200 ${
                                isActive ? "text-emerald-400" : "text-white/40 group-hover:text-emerald-300"
                              }`}
                            />
                            <span className="truncate">{item.label}</span>
                            {isActive && (
                              <span className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-xs" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Footer Navigation & Log out */}
          <div className="px-4 space-y-1.5 border-t border-white/10 pt-3 shrink-0">
            <Link
              to="/tai-khoan"
              className="w-full flex items-center space-x-3 px-3 py-2 text-white/70 hover:bg-white/5 hover:text-white transition-all duration-200 cursor-pointer text-xs font-semibold rounded-xl"
            >
              <User className="h-4 w-4 text-emerald-400" />
              <span>Thông tin cá nhân</span>
            </Link>
            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 px-3 py-2 text-red-400 hover:bg-red-950/30 hover:text-red-300 transition-all duration-200 cursor-pointer text-xs font-semibold rounded-xl"
            >
              <LogOut className="h-4 w-4" />
              <span>Đăng xuất hệ thống</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
