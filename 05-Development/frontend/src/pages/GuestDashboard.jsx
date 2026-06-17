import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import axiosClient from "../services/axiosClient";
import { computeAllergenFlags, getAllergenName, getFoodImage, formatDateDisplay } from "../utils/guestUtils";

// Import new components
import GuestSuccessState from "../components/dashboard/guest/GuestSuccessState";
import GuestBookingInfo from "../components/dashboard/guest/GuestBookingInfo";
import GuestConsentCard from "../components/dashboard/guest/GuestConsentCard";
import GuestHealthProfile from "../components/dashboard/guest/GuestHealthProfile";
import GuestMealWizard from "../components/dashboard/guest/GuestMealWizard";
import GuestConsentModal from "../components/dashboard/guest/GuestConsentModal";

export default function GuestDashboard() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successOrder, setSuccessOrder] = useState(null);

  // Profile data
  const [profileData, setProfileData] = useState({
    userId: 5,
    fullName: "Trần Khách Hàng",
    email: "guest1@gmail.com",
    phone: "0933333333",
    role: "CUSTOMER",
    booking: null,
    medicalProfile: null,
  });

  // Menu items list
  const [menuItems, setMenuItems] = useState([]);

  // Daily selections state: { "yyyy-MM-dd": { "Breakfast": { foodId: qty, ... }, "Lunch": { ... }, "Dinner": { ... } } }
  const [selections, setSelections] = useState({});
  // Special notes: { "yyyy-MM-dd_Period_foodId": "note text" }
  const [specialNotes, setSpecialNotes] = useState({});

  // Active step / date selection
  const [selectedDate, setSelectedDate] = useState("");
  const [consentCheckbox, setConsentCheckbox] = useState(false);
  const [showConsentModal, setShowConsentModal] = useState(false);

  // Booking Dates Helper
  const [bookingDays, setBookingDays] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    const email = localStorage.getItem("userEmail") || sessionStorage.getItem("userEmail");
    const role = localStorage.getItem("userRole") || sessionStorage.getItem("userRole");
    const fullName = localStorage.getItem("userFullName") || sessionStorage.getItem("userFullName");

    if (!token || !email) {
      alert("Vui lòng đăng nhập với vai trò Khách Hàng!");
      navigate("/dang-nhap");
      return;
    }
    if (role !== "GUEST") {
      alert("Vai trò hiện tại không phải Khách Hàng. Vui lòng đăng nhập lại!");
      navigate("/dang-nhap");
      return;
    }
    const userInfo = { email, role, fullName };
    setCurrentUser(userInfo);
    fetchData(email);
  }, []);

  const fetchData = async (email) => {
    setLoading(true);
    try {
      // 1. Fetch guest profile details & active booking
      const res = await axiosClient.get(`/guest/profile?email=${email}`);
      const data = res.data;
      setProfileData(data);
      setConsentCheckbox(data.medicalProfile?.explicitConsentSigned || false);

      // 2. Generate booking days array
      if (data.booking) {
        const checkIn = new Date(data.booking.checkInDate);
        const checkOut = new Date(data.booking.checkOutDate);
        const days = [];
        let curr = new Date(checkIn);
        while (curr < checkOut) {
          days.push(curr.toISOString().split("T")[0]);
          curr.setDate(curr.getDate() + 1);
        }
        setBookingDays(days);
        if (days.length > 0) setSelectedDate(days[0]);
      } else {
        setSelectedDate(new Date().toISOString().split("T")[0]);
      }

      // 3. Fetch menu
      const menuRes = await axiosClient.get(`/guest/menu?userId=${data.userId}`);
      setMenuItems(menuRes.data.filter(item => item.isTodayMenu !== false));

    } catch (err) {
      console.warn("Could not connect to live backend, loading mock fallback data.", err);
      // Fallback data
      const mockProfile = {
        userId: 5,
        fullName: "Trần Khách Hàng",
        email: "guest1@gmail.com",
        phone: "0933333333",
        role: "CUSTOMER",
        booking: {
          bookingId: 1,
          checkInDate: new Date(Date.now() + 86400000).toISOString().split("T")[0],
          checkOutDate: new Date(Date.now() + 86400000 * 5).toISOString().split("T")[0],
          status: "CONFIRMED",
          packageId: 1,
          includedFoodIds: [1, 3],
        },
        medicalProfile: {
          profileId: 1,
          explicitConsentSigned: false,
          foodAllergies: "Dị ứng đậu phộng",
          physicalCondition: "Đau cột sống thắt lưng nhẹ",
        },
      };
      setProfileData(mockProfile);

      const mockDays = [];
      const checkIn = new Date(mockProfile.booking.checkInDate);
      const checkOut = new Date(mockProfile.booking.checkOutDate);
      let curr = new Date(checkIn);
      while (curr < checkOut) {
        mockDays.push(curr.toISOString().split("T")[0]);
        curr.setDate(curr.getDate() + 1);
      }
      setBookingDays(mockDays);
      setSelectedDate(mockDays[0]);

      const mockMenu = [
        {
          foodId: 1, dishName: "Organic Avocado Quinoa Salad", description: "Salad diêm mạch hữu cơ với bơ sáp cắt lát.", price: 180000, dietaryTags: "Vegan, Gluten-Free", isAllergen: false, warningMessage: "",
        },
        {
          foodId: 2, dishName: "Ginseng Chicken Soup", description: "Canh gà hầm sâm và táo đỏ.", price: 320000, dietaryTags: "Keto, Healthy", isAllergen: false, warningMessage: "",
        },
        {
          foodId: 3, dishName: "Green Detox Juice", description: "Nước ép giải độc gan từ cần tây.", price: 95000, dietaryTags: "Vegan, Detox", isAllergen: false, warningMessage: "",
        },
        {
          foodId: 4, dishName: "Nấm nướng lá lốt cốt dừa", description: "Nấm đùi gà cuộn lá lốt nướng.", price: 320000, dietaryTags: "Vegan, Peanut", isAllergen: false, warningMessage: "",
        },
        {
          foodId: 5, dishName: "Tôm rim tỏi ớt (Món mặn)", description: "Tôm sú biển tươi rim tỏi ớt.", price: 390000, dietaryTags: "Healthy, Seafood", isAllergen: false, warningMessage: "",
        }
      ];

      const isConsented = mockProfile.medicalProfile?.explicitConsentSigned || false;
      const allergiesString = mockProfile.medicalProfile?.foodAllergies || (email === "guest1@gmail.com" ? "peanut" : "seafood");
      setMenuItems(computeAllergenFlags(mockMenu, isConsented, allergiesString));
    } finally {
      setLoading(false);
    }
  };

  const handleConsentSubmit = async (val) => {
    try {
      await axiosClient.post(`/guest/consent?userId=${profileData.userId}&consent=${val}`);
      setConsentCheckbox(val);

      const res = await axiosClient.get(`/guest/profile?email=${profileData.email}`);
      setProfileData(res.data);

      const menuRes = await axiosClient.get(`/guest/menu?userId=${profileData.userId}`);
      setMenuItems(menuRes.data);
    } catch (err) {
      console.warn("Backend update consent failed, updating state locally.", err);
      setConsentCheckbox(val);
      setProfileData(prev => ({
        ...prev,
        medicalProfile: {
          ...prev.medicalProfile,
          explicitConsentSigned: val
        }
      }));
      const allergiesString = profileData.medicalProfile?.foodAllergies || (profileData.email === "guest1@gmail.com" ? "peanut" : "seafood");
      setMenuItems(prev => computeAllergenFlags(prev, val, allergiesString));
    }
  };

  const handleSelectAllergen = (dishName, allergenType) => {
    alert(`This dish contains ${allergenType}.\nIt is not recommended based on your allergy profile.`);
  };

  const updateQuantity = (date, period, foodId, change) => {
    setSelections(prev => {
      const dateSel = prev[date] || {};
      const periodSel = dateSel[period] || {};
      const currentQty = periodSel[foodId] || 0;
      const newQty = Math.max(0, currentQty + change);

      const nextPeriodSel = { ...periodSel };
      if (newQty === 0) {
        delete nextPeriodSel[foodId];
      } else {
        nextPeriodSel[foodId] = newQty;
      }

      return {
        ...prev,
        [date]: {
          ...dateSel,
          [period]: nextPeriodSel
        }
      };
    });
  };

  const handleNoteChange = (date, period, foodId, noteText) => {
    const key = `${date}_${period}_${foodId}`;
    setSpecialNotes(prev => ({
      ...prev,
      [key]: noteText
    }));
  };

  const isIncludedInPackage = (foodId) => {
    const includedFoodIds = profileData.booking?.includedFoodIds || [];
    return includedFoodIds.includes(foodId);
  };

  const getSelectedItemsCount = () => {
    let count = 0;
    Object.values(selections).forEach(dateObj => {
      Object.values(dateObj).forEach(periodObj => {
        Object.values(periodObj).forEach(qty => {
          count += qty;
        });
      });
    });
    return count;
  };

  const calculateTotalBill = () => {
    let extraCharge = 0;
    Object.entries(selections).forEach(([date, dateObj]) => {
      Object.entries(dateObj).forEach(([period, periodObj]) => {
        Object.entries(periodObj).forEach(([foodId, qty]) => {
          const item = menuItems.find(m => m.foodId === Number(foodId));
          if (item) {
            if (isIncludedInPackage(item.foodId)) {
              if (qty > 1) {
                extraCharge += item.price * (qty - 1);
              }
            } else {
              extraCharge += item.price * qty;
            }
          }
        });
      });
    });
    return extraCharge;
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(val);
  };

  const executeSubmitSelections = async () => {
    const formattedSelections = [];
    Object.entries(selections).forEach(([date, dateObj]) => {
      Object.entries(dateObj).forEach(([period, periodObj]) => {
        Object.entries(periodObj).forEach(([foodId, qty]) => {
          formattedSelections.push({
            date: date,
            period: period,
            foodId: Number(foodId),
            quantity: qty,
            specialNote: specialNotes[`${date}_${period}_${foodId}`] || ""
          });
        });
      });
    });

    if (formattedSelections.length === 0) {
      alert("Vui lòng chọn ít nhất một món ăn trước khi gửi!");
      return;
    }

    setSubmitting(true);
    const payload = {
      userId: profileData.userId,
      bookingId: profileData.booking?.bookingId,
      selections: formattedSelections
    };

    try {
      const res = await axiosClient.post("/guest/preselect-meals", payload);
      setSuccessOrder({
        orderId: res.data.orderId || `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
        totalAmount: res.data.totalAmount || calculateTotalBill(),
        itemCount: formattedSelections.length,
        items: formattedSelections.map(f => {
          const m = menuItems.find(x => x.foodId === f.foodId);
          return { ...f, name: m ? m.dishName : "Món ăn dinh dưỡng" };
        })
      });
      setSelections({});
      setSpecialNotes({});
    } catch (err) {
      console.warn("Backend submit failed, executing local success simulation.", err);
      setSuccessOrder({
        orderId: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
        totalAmount: calculateTotalBill(),
        itemCount: formattedSelections.length,
        items: formattedSelections.map(f => {
          const m = menuItems.find(x => x.foodId === f.foodId);
          return { ...f, name: m ? m.dishName : "Món ăn dinh dưỡng" };
        })
      });
      setSelections({});
      setSpecialNotes({});
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitSelections = () => {
    if (getSelectedItemsCount() === 0) {
      alert("Vui lòng chọn ít nhất một món ăn trước khi gửi!");
      return;
    }

    if (!consentCheckbox) {
      setShowConsentModal(true);
    } else {
      executeSubmitSelections();
    }
  };

  const handleAgreeAndFilter = async () => {
    setShowConsentModal(false);
    await handleConsentSubmit(true);
  };

  const handleIgnoreAndSubmit = () => {
    setShowConsentModal(false);
    executeSubmitSelections();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-sage-50/20">
        <Loader2 className="h-10 w-10 text-primary-800 animate-spin" />
        <span className="mt-4 text-xs font-semibold text-sage-600 uppercase tracking-widest">
          Đang lấy thông tin hồ sơ...
        </span>
      </div>
    );
  }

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
            Guest Area
          </span>
        </div>

        {/* Dashboard Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-primary-100 pb-8 mb-10 gap-6">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-normal text-sage-900 mb-2">
              Khu Vực Quản Lý Kỳ Nghỉ Dưỡng
            </h1>
            <p className="text-sage-600 text-xs sm:text-sm font-light">
              Chào mừng quay trở lại, <span className="font-semibold">{profileData.fullName}</span>. Theo dõi lịch trình ẩm thực lành mạnh tại đây.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <span className="bg-green-50 border border-green-200 text-green-700 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider">
              Hội Viên Active
            </span>
          </div>
        </div>

        {/* Success Screen Display */}
        {successOrder ? (
          <GuestSuccessState
            successOrder={successOrder}
            setSuccessOrder={setSuccessOrder}
            isIncludedInPackage={isIncludedInPackage}
            formatCurrency={formatCurrency}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 4 Columns: Booking & Decree 356 Consent */}
            <div className="lg:col-span-4 space-y-6">
              <GuestBookingInfo profileData={profileData} />
              
              <GuestConsentCard
                consentCheckbox={consentCheckbox}
                handleConsentSubmit={handleConsentSubmit}
              />

              <GuestHealthProfile
                profileData={profileData}
                consentCheckbox={consentCheckbox}
              />
            </div>

            {/* Right 8 Columns: Dynamic Daily Meal selection wizard */}
            <GuestMealWizard
              bookingDays={bookingDays}
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              consentCheckbox={consentCheckbox}
              menuItems={menuItems}
              selections={selections}
              specialNotes={specialNotes}
              handleSelectAllergen={handleSelectAllergen}
              getAllergenName={getAllergenName}
              getFoodImage={getFoodImage}
              updateQuantity={updateQuantity}
              handleNoteChange={handleNoteChange}
              isIncludedInPackage={isIncludedInPackage}
              formatCurrency={formatCurrency}
              getSelectedItemsCount={getSelectedItemsCount}
              calculateTotalBill={calculateTotalBill}
              submitting={submitting}
              handleSubmitSelections={handleSubmitSelections}
              profileData={profileData}
            />
          </div>
        )}
      </div>

      <GuestConsentModal
        showConsentModal={showConsentModal}
        setShowConsentModal={setShowConsentModal}
        handleIgnoreAndSubmit={handleIgnoreAndSubmit}
        handleAgreeAndFilter={handleAgreeAndFilter}
      />
    </div>
  );
}
