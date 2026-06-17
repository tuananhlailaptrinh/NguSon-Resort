import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Clock,
  CheckCircle,
  Heart,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Award
} from "lucide-react";
import axiosClient from "../services/axiosClient";
import {
  retreatPackagesGoals as goals,
  retreatPackagesList as mockPackages
} from "../data/mockData";

export default function RetreatPackages() {
  const [selectedGoal, setSelectedGoal] = useState("Tất cả");
  const [packagesList, setPackagesList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPackages = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = {};
        if (selectedGoal !== "Tất cả") {
          params.goal = selectedGoal;
        }
        const response = await axiosClient.get("/packages", { params });
        setPackagesList(response.data);
      } catch (err) {
        console.error("Error fetching packages from API, using fallback mock data:", err);
        // Fallback to local mock data
        const filtered = mockPackages.filter((pkg) => {
          return selectedGoal === "Tất cả" || pkg.goal === selectedGoal;
        });
        setPackagesList(filtered);
      } finally {
        setLoading(false);
      }
    };
    fetchPackages();
  }, [selectedGoal]);

  const filteredPackages = packagesList;

  const formatPrice = (price) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  const getGoalBadgeStyle = (goal) => {
    switch (goal) {
      case "Thải độc (Detox)":
        return "bg-emerald-50 text-emerald-800 border border-emerald-200/50";
      case "Giảm căng thẳng (Stress Relief)":
        return "bg-sky-50 text-sky-800 border border-sky-200/50";
      case "Yoga & Thiền":
        return "bg-purple-50 text-purple-800 border border-purple-200/50";
      case "Chữa lành & Trị liệu":
        return "bg-rose-50 text-rose-800 border border-rose-200/50";
      default:
        return "bg-sage-50 text-sage-800 border border-primary-200/30";
    }
  };

  return (
    <div className="bg-[#fafbfa] min-h-screen pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Banner Section */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-semibold tracking-widest text-primary-900 uppercase bg-primary-200/60 px-3 py-1.5 rounded-full inline-flex items-center space-x-1">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Gói Nghỉ Dưỡng Ngũ Sơn</span>
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-sage-900 mt-4 mb-4">
            Hành Trình Trị Liệu & Chữa Lành
          </h1>
          <p className="text-sage-700 font-normal text-base leading-relaxed">
            Các gói sản phẩm chăm sóc sức khỏe toàn diện được thiết kế theo tiêu chuẩn 
            GWI (Global Wellness Institute). Tận hưởng sự kết hợp giữa phòng nghỉ dưỡng cao cấp, 
            ẩm thực dược sinh và các phác đồ trị liệu chuyên sâu phục hồi Thân - Tâm - Trí.
          </p>
        </div>

        {/* Goal Filter Tabs */}
        <div className="flex items-center justify-center space-x-2 overflow-x-auto pb-4 mb-12 scrollbar-none border-b border-primary-100/50">
          {goals.map((goal) => (
            <button
              key={goal}
              onClick={() => setSelectedGoal(goal)}
              className={`px-5 py-2.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-all duration-300 ${
                selectedGoal === goal
                  ? "bg-primary-900 text-white shadow-sm"
                  : "bg-white border border-primary-200/30 text-sage-800 hover:bg-primary-50"
              }`}
            >
              {goal}
            </button>
          ))}
        </div>

        {/* Package Grid List */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-900"></div>
            <p className="text-sage-600 text-sm font-medium">Đang tải danh sách gói nghỉ dưỡng...</p>
          </div>
        ) : filteredPackages.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[32px] border border-primary-100/50">
            <p className="text-sage-600 font-medium">Không tìm thấy gói nghỉ dưỡng nào cho mục tiêu này.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            {filteredPackages.map((pkg, index) => (
              <div
                key={pkg.id}
                className="flex flex-col bg-white rounded-[32px] overflow-hidden shadow-sm border border-primary-100/50 hover:shadow-md transition-all duration-300 group"
              >
                {/* Image Banner Container */}
                <div className="relative h-64 sm:h-72 overflow-hidden">
                  <img
                    src={pkg.image}
                    alt={pkg.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/25 transition-colors duration-300" />
                  
                  {/* Float Goal Badge */}
                  <span className={`absolute top-6 left-6 text-[10px] font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full shadow-sm ${getGoalBadgeStyle(pkg.goal)}`}>
                    {pkg.goal}
                  </span>

                  {/* Float Duration Badge */}
                  <span className="absolute bottom-6 left-6 bg-white/90 backdrop-blur-sm text-sage-900 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center space-x-1.5 shadow-sm">
                    <Clock className="h-3.5 w-3.5 text-primary-800" />
                    <span>{pkg.duration}</span>
                  </span>
                </div>

                {/* Card Body */}
                <div className="flex-grow p-6 sm:p-8 flex flex-col justify-between">
                  <div className="space-y-6">
                    {/* Name and description */}
                    <div>
                      <h2 className="font-serif text-2xl font-bold text-sage-900 group-hover:text-primary-950 transition-colors duration-250">
                        {pkg.name}
                      </h2>
                      <p className="text-sage-700 text-sm leading-relaxed mt-2.5">
                        {pkg.description}
                      </p>
                    </div>

                    {/* Highlights checklist */}
                    <div className="space-y-2.5 pt-2 border-t border-primary-50">
                      <span className="text-[10px] text-primary-950 uppercase tracking-widest font-bold flex items-center space-x-1">
                        <Award className="h-3.5 w-3.5 text-primary-700" />
                        <span>Trải nghiệm đặc quyền nổi bật</span>
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sage-800 text-xs">
                        {pkg.highlights.map((highlight, idx) => (
                          <div key={idx} className="flex items-center space-x-2">
                            <CheckCircle className="h-4 w-4 text-primary-800 flex-shrink-0" />
                            <span className="font-medium">{highlight}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Features / Details */}
                    <div className="space-y-2 pt-2 border-t border-primary-50">
                      <span className="text-[10px] text-primary-950 uppercase tracking-widest font-bold flex items-center space-x-1">
                        <TrendingUp className="h-3.5 w-3.5 text-primary-700" />
                        <span>Dịch vụ đi kèm tiêu chuẩn</span>
                      </span>
                      <ul className="space-y-1.5 text-sage-600 text-xs font-light">
                        {pkg.features.map((feature, idx) => (
                          <li key={idx} className="flex items-center space-x-2">
                            <span className="text-primary-600 font-bold">•</span>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Footer Pricing & CTA */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mt-8 pt-6 border-t border-primary-100">
                    <div>
                      <span className="text-[10px] text-sage-500 block uppercase tracking-wider">
                        Giá trọn gói từ
                      </span>
                      <span className="text-xl sm:text-2xl font-mono font-bold text-primary-950">
                        {formatPrice(pkg.basePrice)}
                      </span>
                    </div>
                    <button
                      onClick={() => navigate("/dat-lich", { state: { selectedPackage: pkg.id } })}
                      className="inline-flex items-center justify-center px-6 py-3 bg-primary-800 hover:bg-primary-900 text-white text-xs font-bold uppercase tracking-wider transition-all duration-300 hover:shadow-md hover:scale-[1.03]"
                    >
                      <span>Đặt lịch ngay</span>
                      <ArrowRight className="h-4 w-4 ml-1.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
