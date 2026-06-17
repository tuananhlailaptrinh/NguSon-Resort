import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Utensils,
  ShieldAlert,
  Clock,
  FileText,
  Package,
  X,
  Activity,
  LogOut,
  Flame,
} from "lucide-react";

import axiosClient from "../services/axiosClient";
import {
  chefInitialAllergies as initialAllergies,
  chefInitialFeedbacks as initialFeedbacks,
  chefInitialDishes as initialDishes,
  chefInitialOrders as initialOrders,
  chefInitialIngredients as initialIngredients,
  chefInitialRequests as initialRequests,
} from "../data/mockData";

// Import sub-components
import OperationLayout from "../layouts/OperationLayout";
import ChefOverview from "../components/chef/ChefOverview";
import ManageAllergies from "../components/chef/ManageAllergies";
import ManageMenu from "../components/chef/ManageMenu";
import ManageOrders from "../components/chef/ManageOrders";
import ManageDishes from "../components/chef/ManageDishes";
import ManageInventory from "../components/chef/ManageInventory";

export default function ChefDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Master System States
  const [allergies, setAllergies] = useState([]);
  const [feedbacks] = useState(initialFeedbacks);
  const [dishes, setDishes] = useState([]);
  const [orders, setOrders] = useState([]);
  const [ingredients] = useState(initialIngredients);
  const [procurements, setProcurements] = useState(initialRequests);
  const [loading, setLoading] = useState(true);

  const fetchChefData = async () => {
    setLoading(true);
    try {
      const [menuRes, ordersRes, allergiesRes] = await Promise.all([
        axiosClient.get("/chef/menu"),
        axiosClient.get("/chef/orders"),
        axiosClient.get("/guest/chef/allergies")
      ]);

      const mappedAllergies = allergiesRes.data.map(item => {
        const algs = [];
        const raw = (item.allergies || "").toLowerCase();
        if (raw.includes("đậu phộng") || raw.includes("peanut") || raw.includes("lạc")) algs.push("Đậu phộng");
        if (raw.includes("hải sản") || raw.includes("seafood") || raw.includes("tôm")) algs.push("Hải sản");
        if (raw.includes("ớt") || raw.includes("cay") || raw.includes("chili")) algs.push("Không ăn cay");
        return {
          id: "ALG-" + item.userId,
          guest: item.fullName || "Khách Hàng",
          room: item.room || "N/A",
          allergies: algs,
          dietary: item.dietary || "Healthy",
          checkIn: item.checkIn || "N/A"
        };
      });

      const mappedDishes = menuRes.data.map(item => {
        return {
          id: item.id || `DSH-${item.foodId}`,
          foodId: item.foodId,
          name: item.name,
          price: item.price,
          category: item.category || "Món chính",
          description: item.description,
          ingredients: item.ingredients || "Thành phần tự nhiên",
          allergens: item.allergens || [],
          isTodayMenu: item.isTodayMenu,
          soldOut: item.soldOut,
          enabled: true
        };
      });

      const mappedOrders = ordersRes.data.map(item => {
        return {
          id: item.id || `ORD-${item.orderId}`,
          orderId: item.orderId,
          guestName: item.guestName,
          room: item.room,
          origin: item.origin || "Room Service",
          items: item.items.map(it => ({
            name: it.name,
            qty: it.qty
          })),
          note: item.note,
          status: item.status,
          time: item.time
        };
      });

      setAllergies(mappedAllergies);
      setDishes(mappedDishes);
      setOrders(mappedOrders);
    } catch (err) {
      console.warn("Could not fetch chef data from live server. Falling back to mock.", err);
      setDishes(initialDishes);
      setOrders(initialOrders);
      setAllergies(initialAllergies);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChefData();
  }, []);

  // KDS Voice Synthesizer Alert
  const playVoiceAlert = (text) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "vi-VN";
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Shared Handlers
  const handleToggleTodayMenu = async (id) => {
    const targetDish = dishes.find(d => d.id === id || d.foodId === id);
    if (!targetDish) return;
    const foodId = targetDish.foodId;
    try {
      await axiosClient.put(`/chef/menu/${foodId}/toggle-today`);
      setDishes((prev) =>
        prev.map((d) =>
          d.id === id ? { ...d, isTodayMenu: !d.isTodayMenu } : d,
        ),
      );
    } catch (err) {
      console.warn("Failed to toggle today menu on backend", err);
      setDishes((prev) =>
        prev.map((d) =>
          d.id === id ? { ...d, isTodayMenu: !d.isTodayMenu } : d,
        ),
      );
    }
  };

  const handleToggleSoldOut = async (id) => {
    const targetDish = dishes.find(d => d.id === id || d.foodId === id);
    if (!targetDish) return;
    const foodId = targetDish.foodId;
    try {
      await axiosClient.put(`/chef/menu/${foodId}/toggle-sold-out`);
      setDishes((prev) =>
        prev.map((d) => {
          if (d.id === id) {
            const nextState = !d.soldOut;
            alert(
              `Món ăn "${d.name}" đã được cập nhật thành: ${nextState ? "HẾT HÀ5" : "CÒN HÀNG"}`.replace("HẾT HÀ5", "HẾT HÀNG")
            );
            return { ...d, soldOut: nextState };
          }
          return d;
        }),
      );
    } catch (err) {
      console.warn("Failed to toggle sold out on backend", err);
      setDishes((prev) =>
        prev.map((d) => {
          if (d.id === id) {
            const nextState = !d.soldOut;
            alert(
              `Món ăn "${d.name}" đã được cập nhật thành: ${nextState ? "HẾT HÀNG" : "CÒN HÀNG"}`
            );
            return { ...d, soldOut: nextState };
          }
          return d;
        }),
      );
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    const numericId = typeof orderId === "string" ? orderId.replace("ORD-", "") : orderId;
    try {
      await axiosClient.put(`/chef/orders/${numericId}/status?status=${newStatus}`);
      setOrders((prev) =>
        prev.map((ord) => {
          if (ord.id === orderId) {
            return { ...ord, status: newStatus };
          }
          return ord;
        }),
      );
    } catch (err) {
      console.warn("Failed to update status on backend", err);
      setOrders((prev) =>
        prev.map((ord) => {
          if (ord.id === orderId) {
            return { ...ord, status: newStatus };
          }
          return ord;
        }),
      );
    }
    const order = orders.find((ord) => ord.id === orderId);
    const nextStatusText =
      newStatus === "Cooking" ? "bắt đầu chuẩn bị" : newStatus === "Delivering" ? "xong món, đang giao" : "hoàn thành giao hàng";
    const msg = `Đơn hàng ${orderId} của phòng ${order?.room || ""} đã ${nextStatusText}`;
    playVoiceAlert(msg);
  };

  // Allergy Matching helper for orders
  const checkOrderAllergies = (order) => {
    const guestDiet = allergies.find(
      (a) =>
        a.guest.toLowerCase() === order.guestName.toLowerCase() ||
        a.room === order.room,
    );
    if (!guestDiet) return { hasAllergyAlert: false, matchedAllergens: [] };

    let matchedAllergens = [];
    order.items.forEach((item) => {
      const recipe = dishes.find((d) => d.name === item.name);
      if (recipe) {
        recipe.allergens.forEach((alg) => {
          if (guestDiet.allergies.includes(alg)) {
            matchedAllergens.push(alg);
          }
        });
      }
    });

    if (
      guestDiet.allergies.includes("Không ăn cay") &&
      order.items.some((it) => {
        const rec = dishes.find((d) => d.name === it.name);
        return rec && rec.allergens.includes("Cay");
      })
    ) {
      matchedAllergens.push("Cay (Món chứa ớt)");
    }

    return {
      hasAllergyAlert: matchedAllergens.length > 0,
      matchedAllergens,
    };
  };

  return (
    <OperationLayout
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      handleLogout={() => {
        if (window.confirm("Bạn có chắc chắn muốn đăng xuất khỏi khu vực bếp trực?"))
          window.location.href = "/dang-nhap";
      }}
      sidebarItems={[
        {
          id: "overview",
          label: "1. Bếp tổng quan",
          icon: LayoutDashboard,
        },
        {
          id: "allergies",
          label: "2. Cảnh báo dị ứng",
          icon: ShieldAlert,
        },
        {
          id: "menu",
          label: "3. Thực đơn hôm nay",
          icon: Utensils,
        },
        {
          id: "orders",
          label: "4. Đơn đặt món",
          icon: Clock,
        },
        { id: "dishes", label: "5. Danh mục món ăn", icon: FileText },
        {
          id: "inventory",
          label: "6. Kho & Gọi hàng",
          icon: Package,
        },
      ]}
      isMobileMenuOpen={isMobileMenuOpen}
      setIsMobileMenuOpen={setIsMobileMenuOpen}
      userRoleLabel="Bếp trưởng"
      headerTitle={
        activeTab === "overview" ? "1. Bảng Giám Sát Vận Hành Bếp Resort" :
        activeTab === "allergies" ? "2. Giám Sát Dị Ứng Khách Hàng (Allergen Monitor)" :
        activeTab === "menu" ? "3. Quản Lý Thực Đơn Hàng Ngày (Menu Today)" :
        activeTab === "orders" ? "4. Danh Sách Gọi Món & Tiến Độ Nấu" :
        activeTab === "dishes" ? "5. Cơ Sở Dữ Liệu Danh Mục Món Ăn" :
        activeTab === "inventory" ? "6. Kho Nguyên Liệu & Yêu Cầu Thu Mua" : "Quản lý bếp"
      }
      customHeaderRight={
        <div className="flex items-center space-x-2 bg-primary-100/70 border border-primary-200/50 rounded-none px-4 py-2 text-xs">
          <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
          <span className="font-semibold text-sage-800">Bếp Trực Resort</span>
          <span className="text-sage-400">|</span>
          <span className="font-semibold text-primary-900">Online</span>
        </div>
      }
    >
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white border border-sage-200">
          <span className="animate-spin h-8 w-8 border-4 border-sage-800 border-t-transparent rounded-full" />
          <span className="mt-4 text-xs font-semibold text-sage-500 uppercase tracking-widest">
            Đang tải dữ liệu nhà bếp trực tuyến...
          </span>
        </div>
      ) : (
        <>
          {activeTab === "overview" && (
            <ChefOverview
              orders={orders}
              allergies={allergies}
              ingredients={ingredients}
              dishes={dishes}
              feedbacks={feedbacks}
              setActiveTab={setActiveTab}
              checkOrderAllergies={checkOrderAllergies}
            />
          )}

          {activeTab === "allergies" && <ManageAllergies allergies={allergies} />}

          {activeTab === "menu" && (
            <ManageMenu
              dishes={dishes}
              handleToggleSoldOut={handleToggleSoldOut}
              handleToggleTodayMenu={handleToggleTodayMenu}
            />
          )}

          {activeTab === "orders" && (
            <ManageOrders
              orders={orders}
              playVoiceAlert={playVoiceAlert}
              handleUpdateOrderStatus={handleUpdateOrderStatus}
              checkOrderAllergies={checkOrderAllergies}
            />
          )}

          {activeTab === "dishes" && (
            <ManageDishes dishes={dishes} setDishes={setDishes} />
          )}

          {activeTab === "inventory" && (
            <ManageInventory
              ingredients={ingredients}
              procurements={procurements}
              setProcurements={setProcurements}
            />
          )}
        </>
      )}
    </OperationLayout>
  );
}
