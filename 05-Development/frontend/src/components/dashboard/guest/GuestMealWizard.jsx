import React from "react";
import { Info, Coffee, Sun, Moon, Plus, Minus, AlertTriangle, UtensilsCrossed, Loader2 } from "lucide-react";

export default function GuestMealWizard({
  bookingDays,
  selectedDate,
  setSelectedDate,
  consentCheckbox,
  menuItems,
  selections,
  specialNotes,
  handleSelectAllergen,
  getAllergenName,
  getFoodImage,
  updateQuantity,
  handleNoteChange,
  isIncludedInPackage,
  formatCurrency,
  getSelectedItemsCount,
  calculateTotalBill,
  submitting,
  handleSubmitSelections,
  profileData
}) {
  return (
    <div className="lg:col-span-8 bg-white border border-primary-100 p-6 sm:p-8 shadow-xs text-left">
      <h2 className="font-serif text-lg font-bold text-sage-950 mb-1.5 uppercase tracking-wide border-b border-primary-50 pb-3">
        Đặt Thêm Món Ăn
      </h2>
      <p className="text-xs text-sage-500 mb-6 font-light">
        🛎️ Đặt thêm các món ẩm thực dinh dưỡng hoặc đồ uống ngoài gói (Phụ phí sẽ tự động được tính tiền vào số phòng Villa).
      </p>

      {/* Horizontal Date Selection Bar (Modern Pill Design) */}
      <div className="flex items-center space-x-3 overflow-x-auto pb-4 mb-8 border-b border-primary-100/50 scrollbar-thin">
        {bookingDays.map((date, idx) => {
          const isActive = selectedDate === date;
          const dateParts = date.split("-");
          const displayDate = `${dateParts[2]}/${dateParts[1]}`;
          return (
            <button
              key={date}
              onClick={() => setSelectedDate(date)}
              className={`px-5 py-3 text-xs font-bold uppercase tracking-wider transition-all duration-300 flex flex-col items-center justify-center min-w-[90px] border shadow-xs cursor-pointer ${isActive
                ? "bg-primary-850 border-primary-900 text-white shadow-md -translate-y-0.5"
                : "bg-white border-primary-100 text-sage-600 hover:border-primary-300 hover:bg-primary-50/30"
                }`}
              style={{ borderRadius: "16px" }}
            >
              <span className="text-[9px] opacity-75 font-semibold">Ngày {idx + 1}</span>
              <span className="font-mono mt-0.5 text-sm">{displayDate}</span>
            </button>
          );
        })}
      </div>

      {/* Auto Filter Banner */}
      {consentCheckbox && (
        <div className="mb-6 p-4 bg-primary-50/50 border border-primary-200 text-xs text-primary-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center space-x-2.5">
            <Info className="h-4.5 w-4.5 text-primary-750 flex-shrink-0" />
            <span>
              <strong>Thực đơn đã được tự động quét theo hồ sơ bệnh lý & chế độ ăn uống.</strong>{" "}
              {(() => {
                const count = menuItems.filter(item => {
                  return item.isAllergen;
                }).length;
                return `Phát hiện ${count} món ăn không phù hợp đã được cảnh báo và khóa tự động.`;
              })()}
            </span>
          </div>
          <span className="bg-primary-100 text-primary-800 border border-primary-200 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider self-start sm:self-auto">
            Đã Lọc Tự Động
          </span>
        </div>
      )}

      {/* MEAL TIMELINE: SÁNG, TRƯA, TỐI */}
      {selectedDate && (
        <div className="space-y-8">
          {["Breakfast", "Lunch", "Dinner"].map((period) => {
            // Filter items for this period case-insensitively to cover all dishes
            const periodDishes = menuItems.filter(item => {
              const name = (item.dishName || "").toLowerCase();

              // Categorization based on name matching
              const matchesBreakfast = name.includes("súp") || name.includes("soup") || name.includes("juice") || name.includes("avocado") || name.includes("bữa sáng") || name.includes("breakfast");
              const matchesLunch = name.includes("salad") || name.includes("mì căn") || name.includes("gỏi") || name.includes("chay") || name.includes("trưa") || name.includes("lunch");
              const matchesDinner = name.includes("nấm") || name.includes("tôm") || name.includes("shrimp") || name.includes("lẩu") || name.includes("chicken") || name.includes("cá") || name.includes("tối") || name.includes("dinner");

              // Fallback: if a dish is not categorized into any period, show it in Lunch and Dinner
              const isUncategorized = !matchesBreakfast && !matchesLunch && !matchesDinner;

              if (period === "Breakfast") {
                return matchesBreakfast;
              } else if (period === "Lunch") {
                return matchesLunch || isUncategorized;
              } else { // Dinner
                return matchesDinner || isUncategorized;
              }
            });

            return (
              <div key={period} className="space-y-4">
                <div className="flex items-center space-x-2 border-l-2 border-primary-800 pl-3">
                  {period === "Breakfast" && <Coffee className="h-4.5 w-4.5 text-primary-800" />}
                  {period === "Lunch" && <Sun className="h-4.5 w-4.5 text-primary-800" />}
                  {period === "Dinner" && <Moon className="h-4.5 w-4.5 text-primary-800" />}
                  <h3 className="font-serif text-base font-bold text-sage-900">
                    {period === "Breakfast" && "Bữa Sáng (06:30 - 09:30)"}
                    {period === "Lunch" && "Bữa Trưa (11:30 - 14:00)"}
                    {period === "Dinner" && "Bữa Tối (18:00 - 21:00)"}
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {periodDishes.map((dish) => {
                    const isAllergen = consentCheckbox && dish.isAllergen;
                    const isSoldOut = dish.soldOut === true;
                    const qty = selections[selectedDate]?.[period]?.[dish.foodId] || 0;
                    const noteKey = `${selectedDate}_${period}_${dish.foodId}`;
                    const noteVal = specialNotes[noteKey] || "";
                    const isIncluded = isIncludedInPackage(dish.foodId);

                    return (
                      <div
                        key={dish.foodId}
                        onClick={isAllergen ? () => handleSelectAllergen(dish.dishName, getAllergenName(dish)) : undefined}
                        className={`flex flex-col justify-between transition-all duration-300 relative border transform overflow-hidden ${(isAllergen || isSoldOut)
                          ? "border-red-200 bg-red-50/10 cursor-not-allowed opacity-80"
                          : "border-primary-100 bg-white hover:-translate-y-1 hover:shadow-md shadow-xs"
                          }`}
                        style={{ borderRadius: "20px" }}
                      >
                        {/* Card Image */}
                        <div className="h-44 w-full relative overflow-hidden bg-sage-50">
                          <img
                            src={getFoodImage(dish)}
                            alt={dish.dishName}
                            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                          />
                          {/* Overlay for Allergen warning or Sold Out */}
                          {isAllergen ? (
                            <div className="absolute inset-0 bg-red-950/40 backdrop-blur-[1px] flex items-center justify-center">
                              <span className="bg-red-650 text-white font-bold text-[10px] px-3 py-1.5 uppercase tracking-widest shadow-md">
                                Blocked (Bị Khóa)
                              </span>
                            </div>
                          ) : isSoldOut ? (
                            <div className="absolute inset-0 bg-gray-950/40 backdrop-blur-[1px] flex items-center justify-center">
                              <span className="bg-gray-700 text-white font-bold text-[10px] px-3 py-1.5 uppercase tracking-widest shadow-md">
                                Sold Out (Hết Hàng)
                              </span>
                            </div>
                          ) : null}
                          {/* Top-Right Badge */}
                          <div className="absolute top-3 right-3 z-10">
                            <span className={`px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider rounded-full shadow-md whitespace-nowrap ${isAllergen
                              ? "bg-gradient-to-r from-red-500 to-rose-600 text-white"
                              : isSoldOut
                                ? "bg-gradient-to-r from-gray-500 to-slate-600 text-white"
                                : isIncluded
                                  ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white"
                                  : "bg-gradient-to-r from-amber-500 to-yellow-600 text-white"
                              }`}>
                              {isAllergen ? "Not Available" : isSoldOut ? "Hết Hàng" : isIncluded ? "Trong Gói" : "Phát Sinh"}
                            </span>
                          </div>
                        </div>

                        {/* Card Content */}
                        <div className="p-5 flex-1 flex flex-col justify-between">
                          <div>
                            <h4 className={`font-serif text-sm font-bold text-sage-950 ${(isAllergen || isSoldOut) ? "line-through text-red-900/40" : ""}`}>
                              {dish.dishName}
                            </h4>
                            <p className="text-[11px] text-sage-500 font-light mt-2 leading-relaxed">
                              {dish.description}
                            </p>

                            <div className="mt-3 flex flex-wrap gap-1">
                              {dish.dietaryTags.split(",").map((t, idx) => (
                                <span key={idx} className="px-2 py-0.5 bg-sage-50 text-sage-600 text-[9px] font-bold rounded-full border border-sage-150 tracking-wide uppercase">
                                  {t.trim()}
                                </span>
                              ))}
                            </div>

                            {/* Allergy warning alert */}
                            {isAllergen && (
                              <div className="mt-3.5 p-2 bg-red-50 border border-red-200 text-[10px] text-red-800 font-bold flex items-center space-x-2 rounded-lg">
                                <AlertTriangle className="h-4.5 w-4.5 text-red-600 flex-shrink-0 animate-bounce" />
                                <span>[Cảnh báo] Có chứa: {getAllergenName(dish) === "peanuts" ? "Đậu phộng" : "Hải sản"}</span>
                              </div>
                            )}
                          </div>

                          <div className="mt-5 pt-3.5 border-t border-primary-50 flex flex-col gap-2.5">
                            <div className="flex justify-between items-center">
                              <span className="font-mono text-xs sm:text-sm font-bold text-primary-950">
                                {formatCurrency(dish.price)}
                              </span>

                              {/* Action Selector buttons */}
                              {isAllergen || isSoldOut ? (
                                <span className={`text-[9px] font-bold border px-3 py-1.5 rounded-full uppercase tracking-wider ${isAllergen ? "text-red-700 bg-red-50 border-red-200" : "text-gray-500 bg-gray-50 border-gray-200"}`}>
                                  {isAllergen ? "Blocked (Bị Khóa)" : "Hết Hàng"}
                                </span>
                              ) : (
                                <div className="flex items-center space-x-2 bg-primary-50/50 p-0.5 rounded-full border border-primary-100">
                                  <button
                                    type="button"
                                    disabled={qty === 0}
                                    onClick={() => updateQuantity(selectedDate, period, dish.foodId, -1)}
                                    className={`p-1.5 rounded-full cursor-pointer transition-all ${qty === 0 ? "text-primary-200" : "text-primary-850 hover:bg-white hover:shadow-xs"
                                      }`}
                                  >
                                    <Minus className="h-3.5 w-3.5" />
                                  </button>
                                  <span className="font-mono font-bold text-xs w-6 text-center text-primary-950">
                                    {qty}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => updateQuantity(selectedDate, period, dish.foodId, 1)}
                                    className="p-1.5 rounded-full text-primary-850 hover:bg-white hover:shadow-xs transition-all cursor-pointer"
                                  >
                                    <Plus className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              )}
                            </div>

                            {/* Custom special notes for chef */}
                            {qty > 0 && !isAllergen && !isSoldOut && (
                              <input
                                type="text"
                                value={noteVal}
                                onChange={(e) => handleNoteChange(selectedDate, period, dish.foodId, e.target.value)}
                                placeholder="Yêu cầu cho bếp: vd: ít muối, không hành...."
                                className="w-full px-2.5 py-1.5 border border-primary-150 text-[10px] focus:outline-none focus:ring-1 focus:ring-primary-500 rounded-none"
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Selected Summary & Submit Section */}
      <div className="mt-10 pt-6 border-t border-primary-100 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6 bg-primary-50/25 p-6 border border-primary-100/40">
        <div className="text-left space-y-1">
          <div className="text-xs text-sage-600 font-light">
            Tổng cộng chọn: <span className="font-bold text-sage-950">{getSelectedItemsCount()} món</span>
          </div>
          <div className="text-sm font-serif font-bold text-primary-950">
            Phụ phí dự kiến ngoài gói: {formatCurrency(calculateTotalBill())}
          </div>
          <div className="text-[10px] text-sage-400 italic">
            * Các món Green Juice & Salad bơ được tính 0đ trong giới hạn gói Detox.
          </div>
        </div>

        <button
          type="button"
          disabled={!profileData.booking || getSelectedItemsCount() === 0 || submitting}
          onClick={handleSubmitSelections}
          className={`px-8 py-3.5 text-xs font-bold uppercase tracking-widest text-white shadow-xs rounded-none transition-all flex items-center justify-center gap-2 ${!profileData.booking || getSelectedItemsCount() === 0 || submitting
            ? "bg-sage-300 cursor-not-allowed"
            : "bg-primary-850 hover:bg-primary-900 cursor-pointer"
            }`}
        >
          {submitting ? (
            <>
              <Loader2 className="h-4.5 w-4.5 animate-spin" />
              <span>Đang lưu...</span>
            </>
          ) : !profileData.booking ? (
            <>
              <UtensilsCrossed className="h-4 w-4" />
              <span>Cần đặt phòng trước</span>
            </>
          ) : (
            <>
              <UtensilsCrossed className="h-4 w-4" />
              <span>Lưu thực đơn</span>
            </>
          )}
        </button>
      </div>

    </div>
  );
}
