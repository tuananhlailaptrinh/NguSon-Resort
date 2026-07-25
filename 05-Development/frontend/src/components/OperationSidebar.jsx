import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck, LogOut, X, User, ChevronDown, ChevronRight,
  CalendarRange, Bed, FileText, Flower, MessageSquare, CreditCard, Clock, Utensils
} from "lucide-react";

const RECEPTIONIST_GROUPS = [
  {
    id: "reception_group",
    title: "Vận Hành Đặt Phòng",
    items: [
      { id: "bookings", label: "Quản Lý Đặt Phòng", icon: CalendarRange },
      { id: "rooms", label: "Sơ Đồ Phòng Trực", icon: Bed },
      { id: "itinerary", label: "Chi Tiết & Lịch Trình", icon: FileText },
    ],
  },
  {
    id: "billing_services_group",
    title: "Dịch Vụ & Thanh Toán",
    items: [
      { id: "services", label: "Dịch Vụ Phát Sinh", icon: Flower },
      { id: "payments", label: "Thanh Toán & Hóa Đơn", icon: CreditCard },
    ],
  },
  {
    id: "operations_support_group",
    title: "Hỗ Trợ & Điều Hành",
    items: [
      { id: "support", label: "Hỗ Trợ Khách Hàng", icon: MessageSquare },
      { id: "shifts", label: "Lịch Làm & Điểm Danh", icon: Clock },
      { id: "profile", label: "Hồ Sơ Của Tôi", icon: User },
    ],
  },
];

const CHEF_GROUPS = [
  {
    id: "chef_ops",
    title: "Vận Hành Bếp",
    items: [
      { id: "overview", label: "Bếp Tổng Quan" },
      { id: "orders", label: "Đơn Đặt Món" },
      { id: "upcoming", label: "Đơn Combo Đặt Trước" },
    ],
  },
  {
    id: "chef_menu",
    title: "Thực Đơn & An Toàn",
    items: [
      { id: "menu", label: "Thực Đơn Hôm Nay" },
      { id: "dishes", label: "Danh Mục Món Ăn" },
      { id: "allergies", label: "Cảnh Báo Dị Ứng" },
    ],
  },
  {
    id: "chef_logistics",
    title: "Bàn & Kho Vật Tư",
    items: [
      { id: "tables", label: "Quản Lý Bàn" },
      { id: "inventory", label: "Kho & Gọi Hàng" },
    ],
  },
];

export default function OperationSidebar({
  activeTab,
  setActiveTab,
  handleLogout,
  sidebarItems,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
  userRoleLabel,
  customSidebarHeader,
}) {
  const [openGroups, setOpenGroups] = useState({
    reception_group: true,
    billing_services_group: true,
    operations_support_group: true,
    chef_ops: true,
    chef_menu: true,
    chef_logistics: true,
    custom_group: true,
  });

  const toggleGroup = (groupId) => {
    setOpenGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const roleStr = (userRoleLabel || "").toLowerCase();
  const isChef = roleStr.includes("chef") || roleStr.includes("bếp");

  let activeGroups = isChef ? CHEF_GROUPS : RECEPTIONIST_GROUPS;

  const coveredIds = new Set(activeGroups.flatMap((g) => g.items.map((i) => i.id)));
  const sidebarItemsMap = new Map((sidebarItems || []).map((i) => [i.id, i]));
  const allowedItemIds = new Set((sidebarItems || []).map((i) => i.id));

  // Fallback for custom roles or items not in pre-defined groups
  if (!isChef && !roleStr.includes("lễ tân") && !roleStr.includes("staff")) {
    const uncoveredItems = (sidebarItems || []).filter((i) => !coveredIds.has(i.id));
    if (uncoveredItems.length > 0) {
      activeGroups = [
        {
          id: "custom_group",
          title: userRoleLabel || "Danh Mục Điều Hành",
          items: uncoveredItems,
        },
      ];
    }
  }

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
                  {userRoleLabel ? `${userRoleLabel.toUpperCase()} PANEL` : "LỄ TÂN PANEL"}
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

          {customSidebarHeader && <div className="px-4 py-2 shrink-0">{customSidebarHeader}</div>}

          {/* Grouped Navigation Links */}
          <nav className="flex-1 px-3 py-4 space-y-4 overflow-y-auto custom-scrollbar">
            {activeGroups.map((group) => {
              // Filter group items based on allowed items (e.g. shift clock-in restrictions)
              const visibleItems = group.items.filter(
                (item) => !allowedItemIds.size || allowedItemIds.has(item.id)
              );

              if (visibleItems.length === 0) return null;

              const isOpen = openGroups[group.id] !== false;
              const hasActiveChild = visibleItems.some((item) => activeTab === item.id);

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
                      {visibleItems.map((item) => {
                        const originalItem = sidebarItemsMap.get(item.id) || item;
                        const Icon = originalItem.icon || Utensils;
                        const label = originalItem.label || item.label;
                        const badge = originalItem.badge;
                        const isActive = activeTab === item.id;

                        return (
                          <button
                            key={item.id}
                            onClick={() => {
                              setActiveTab(item.id);
                              setIsMobileMenuOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer relative group ${
                              isActive
                                ? "bg-gradient-to-r from-emerald-900/80 to-emerald-950/60 text-emerald-100 border border-emerald-500/40 shadow-sm font-bold"
                                : "text-white/70 hover:bg-white/5 hover:text-white"
                            }`}
                          >
                            <div className="flex items-center space-x-3 truncate">
                              <Icon
                                className={`h-4 w-4 shrink-0 transition-colors duration-200 ${
                                  isActive ? "text-emerald-400" : "text-white/40 group-hover:text-emerald-300"
                                }`}
                              />
                              <span className="truncate">{label}</span>
                            </div>

                            {badge && badge !== "0" && (
                              <span
                                className={`px-2 py-0.5 text-[9px] font-bold rounded-full font-sans transition-all duration-200 shrink-0 ${
                                  isActive
                                    ? "bg-emerald-500 text-white shadow-xs"
                                    : "bg-white/10 text-white/80 border border-white/10 group-hover:bg-white/20 group-hover:text-white"
                                }`}
                              >
                                {badge}
                              </span>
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
