import React from "react";
import { ShieldAlert, ShieldCheck, AlertTriangle } from "lucide-react";

export default function GuestConsentCard({ consentCheckbox, handleConsentSubmit }) {
  return (
    <div className="bg-white border border-primary-100 p-6 shadow-xs text-left">
      <div className="flex items-center space-x-2.5 mb-3">
        <ShieldAlert className="h-5 w-5 text-primary-800" />
        <h3 className="font-serif text-base font-bold text-sage-950 uppercase tracking-wide">
          Bảo Mật Y Tế (NĐ 356)
        </h3>
      </div>
      <p className="text-sage-500 text-[11px] leading-relaxed mb-4">
        Dữ liệu về bệnh lý sức khỏe và dị ứng thực phẩm là thông tin y tế nhạy cảm. Theo **Nghị định 356/2025/NĐ-CP**, resort yêu cầu sự đồng ý tường minh từ quý khách trước khi xử lý dữ liệu để lọc thực đơn.
      </p>

      <div className="p-4.5 bg-sage-50 border border-primary-100 rounded-none space-y-3.5 text-xs">
        <div className="flex items-start space-x-2">
          <input
            type="checkbox"
            id="decree-checkbox"
            checked={consentCheckbox}
            onChange={(e) => handleConsentSubmit(e.target.checked)}
            className="mt-0.5 rounded-none border-primary-300 text-primary-800 focus:ring-primary-800 cursor-pointer h-4.5 w-4.5"
          />
          <label htmlFor="decree-checkbox" className="text-[11px] text-sage-800 font-medium leading-relaxed select-none cursor-pointer">
            <strong>Tôi tự nguyện đồng ý</strong> cho phép nhà bếp Ngũ Sơn truy cập và xử lý dữ liệu dị ứng để tự động lọc món ăn gây hại.
          </label>
        </div>
        <div className="text-[10px] text-sage-400 italic">
          * Mặc định hộp kiểm là chưa chọn. Dữ liệu chỉ được xử lý khi bạn tích chọn.
        </div>
      </div>

      {consentCheckbox ? (
        <div className="mt-4 flex items-center space-x-1.5 text-xs text-green-700 bg-green-50/50 p-2.5 border border-green-150">
          <ShieldCheck className="h-4.5 w-4.5 text-green-600" />
          <span>Đã kích hoạt lọc tự động thành công!</span>
        </div>
      ) : (
        <div className="mt-4 flex items-center space-x-1.5 text-xs text-amber-700 bg-amber-50/50 p-2.5 border border-amber-150">
          <AlertTriangle className="h-4.5 w-4.5 text-amber-600" />
          <span>Hệ thống chưa được phép lọc dị ứng.</span>
        </div>
      )}
    </div>
  );
}
