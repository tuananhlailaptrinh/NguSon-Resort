import React from "react";
import { Check } from "lucide-react";

export default function GuestHealthProfile({ profileData, consentCheckbox }) {
  if (!profileData.medicalProfile) return null;

  return (
    <div className={`space-y-4 transition-all duration-300 ${!consentCheckbox ? "opacity-60 saturate-50" : ""}`}>
      {/* Dietary Profile Card */}
      <div className="bg-white border border-primary-100 p-6 shadow-xs text-left space-y-3 relative overflow-hidden">
        {!consentCheckbox && (
          <div className="absolute inset-0 bg-white/40 backdrop-blur-[0.5px] flex items-center justify-center p-4 text-center z-10">
            <span className="bg-amber-100/90 text-amber-900 border border-amber-200 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider shadow-xs">
              🔒 Chưa đồng ý NĐ 356
            </span>
          </div>
        )}
        <h4 className="font-serif text-xs font-bold text-sage-400 uppercase tracking-wider pb-1.5 border-b border-primary-50 flex justify-between items-center">
          <span>DIETARY PROFILE</span>
          {consentCheckbox && <span className="text-[9px] text-green-600 font-bold bg-green-50 px-1.5 py-0.5 border border-green-150">Active</span>}
        </h4>
        <div className="space-y-2 text-xs font-semibold text-green-800">
          <div className="flex items-center space-x-1.5 bg-green-50 px-2.5 py-1.5 border border-green-150">
            <Check className="h-4 w-4 text-green-600" />
            <span>Vegan (Ăn chay thực dưỡng)</span>
          </div>
          <div className="flex items-center space-x-1.5 bg-green-50 px-2.5 py-1.5 border border-green-150">
            <Check className="h-4 w-4 text-green-600" />
            <span>Detox (Thanh lọc hữu cơ)</span>
          </div>
        </div>
      </div>

      {/* Allergies Card */}
      <div className="bg-white border border-primary-100 p-6 shadow-xs text-left space-y-3 relative overflow-hidden">
        {!consentCheckbox && (
          <div className="absolute inset-0 bg-white/40 backdrop-blur-[0.5px] flex items-center justify-center p-4 text-center z-10">
            <span className="bg-amber-100/90 text-amber-900 border border-amber-200 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider shadow-xs">
              🔒 Chưa đồng ý NĐ 356
            </span>
          </div>
        )}
        <h4 className="font-serif text-xs font-bold text-red-400 uppercase tracking-wider pb-1.5 border-b border-primary-50 flex justify-between items-center">
          <span>ALLERGIES (DỊ ỨNG)</span>
          {consentCheckbox && <span className="text-[9px] text-red-600 font-bold bg-red-50 px-1.5 py-0.5 border border-red-150">Active</span>}
        </h4>
        <div className="space-y-2 text-xs font-semibold text-red-800">
          {(() => {
            const allergies = !consentCheckbox
              ? (profileData.email === "guest1@gmail.com" ? "đậu phộng" : "hải sản")
              : (profileData.medicalProfile.foodAllergies || "");

            const hasPeanut = allergies.toLowerCase().includes("đậu phộng") || allergies.toLowerCase().includes("peanut");
            const hasSeafood = allergies.toLowerCase().includes("hải sản") || allergies.toLowerCase().includes("seafood") || allergies.toLowerCase().includes("tôm");

            return (
              <>
                {hasPeanut && (
                  <div className="flex items-center space-x-2 bg-red-50 px-2.5 py-1.5 border border-red-150">
                    <span className="text-red-650 font-bold">✗</span>
                    <span>Peanut Allergy (Dị ứng Đậu phộng)</span>
                  </div>
                )}
                {hasSeafood && (
                  <div className="flex items-center space-x-2 bg-red-50 px-2.5 py-1.5 border border-red-150">
                    <span className="text-red-650 font-bold">✗</span>
                    <span>Seafood Allergy (Dị ứng Hải sản)</span>
                  </div>
                )}
                {!hasPeanut && !hasSeafood && (
                  <div className="flex items-center space-x-2 bg-red-50 px-2.5 py-1.5 border border-red-150">
                    <span className="text-red-650 font-bold">✗</span>
                    <span>{allergies || "Không có dị ứng"}</span>
                  </div>
                )}
              </>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
