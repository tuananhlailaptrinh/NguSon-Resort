import React from "react";
import { AlertTriangle } from "lucide-react";

export default function GuestConsentModal({ showConsentModal, setShowConsentModal, handleIgnoreAndSubmit, handleAgreeAndFilter }) {
  if (!showConsentModal) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-primary-200 w-full max-w-lg shadow-2xl relative rounded-none text-left p-6 sm:p-8 animate-fade-in">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 via-amber-500 to-red-500" />

        <div className="flex items-start space-x-4 mb-6">
          <div className="p-3 bg-red-50 border border-red-150 text-red-750 flex-shrink-0">
            <AlertTriangle className="h-7 w-7 animate-pulse" />
          </div>
          <div>
            <h3 className="font-serif text-lg sm:text-xl font-bold text-sage-950 uppercase tracking-wide">
              Cảnh Báo An Toàn Sức Khỏe
            </h3>
            <span className="text-[9px] bg-red-100 border border-red-200 text-red-800 font-bold px-2 py-0.5 uppercase tracking-wider mt-1.5 inline-block">
              Nghị Định 356/2025/NĐ-CP Compliance
            </span>
          </div>
        </div>

        <div className="space-y-4 text-xs sm:text-sm text-sage-700 font-light leading-relaxed mb-8">
          <p>
            Quý khách chưa kích hoạt **Bộ lọc dị ứng tự động**. Dữ liệu về bệnh lý sức khỏe và dị ứng thực phẩm là thông tin y tế nhạy cảm.
          </p>
          <div className="p-4 bg-amber-50/50 border border-amber-250 text-amber-900 text-xs font-semibold leading-relaxed">
            Nếu không kích hoạt lọc, quý khách có thể chọn nhầm các món ăn chứa thành phần gây dị ứng nguy hiểm (ví dụ: hải sản, đậu phộng) đã được lưu trong hồ sơ sức khỏe.
          </div>
          <p className="font-medium text-sage-950">
            Quý khách muốn kích hoạt bộ lọc tự động an toàn hay tiếp tục gửi thực đơn mà không lọc?
          </p>
        </div>

        <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-primary-50">
          <button
            onClick={() => setShowConsentModal(false)}
            className="px-5 py-2.5 border border-primary-250 hover:bg-primary-50 text-sage-600 text-xs font-bold uppercase tracking-wider cursor-pointer transition-all rounded-none"
          >
            Hủy bỏ
          </button>
          <button
            onClick={handleIgnoreAndSubmit}
            className="px-5 py-2.5 bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 text-xs font-bold uppercase tracking-wider cursor-pointer transition-all rounded-none"
          >
            Vẫn gửi (Không lọc)
          </button>
          <button
            onClick={handleAgreeAndFilter}
            className="px-6 py-2.5 bg-primary-850 hover:bg-primary-900 text-white text-xs font-bold uppercase tracking-widest cursor-pointer transition-all rounded-none"
          >
            Kích hoạt lọc (Khuyên dùng)
          </button>
        </div>
      </div>
    </div>
  );
}
