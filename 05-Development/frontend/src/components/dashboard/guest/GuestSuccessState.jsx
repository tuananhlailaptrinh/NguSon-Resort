import React from "react";
import { FileCheck2 } from "lucide-react";

export default function GuestSuccessState({ successOrder, setSuccessOrder, isIncludedInPackage, formatCurrency }) {
  return (
    <div className="bg-white border border-primary-100 p-8 sm:p-12 text-center shadow-md animate-fade-in relative overflow-hidden rounded-none max-w-2xl mx-auto">
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary-400 via-primary-600 to-primary-400" />
      <div className="inline-flex p-4 bg-primary-100 text-primary-800 rounded-full mb-6">
        <FileCheck2 className="h-12 w-12" />
      </div>
      <h2 className="font-serif text-2xl font-normal text-sage-900 mb-2">
        Đã Ghi Nhận Thực Đơn Lựa Chọn!
      </h2>
      <p className="text-sage-600 text-xs sm:text-sm max-w-md mx-auto mb-8 font-light">
        Lựa chọn món ăn hàng ngày của bạn đã được đăng ký thành công trên hệ thống với trạng thái **PENDING**. Tổ bếp trưởng sẽ chuẩn bị món ăn an toàn dựa theo hồ sơ này.
      </p>

      <div className="border border-primary-100 bg-primary-50/20 text-left p-6 space-y-4 mb-8 text-xs sm:text-sm">
        <div className="flex justify-between pb-3 border-b border-primary-100 font-bold uppercase text-[10px] text-sage-400 tracking-wider">
          <span>Chi Tiết Phiếu Thực Đơn</span>
          <span className="font-mono text-primary-800">MÃ ĐƠN: {successOrder.orderId}</span>
        </div>
        <div className="space-y-3">
          {successOrder.items.map((it, idx) => (
            <div key={idx} className="flex justify-between items-start">
              <div>
                <span className="font-semibold">{it.name}</span>
                <span className="text-[10px] text-sage-500 block">
                  Ngày: {it.date} | Bữa: {it.period} | Số lượng: {it.quantity}
                </span>
                {it.specialNote && (
                  <span className="text-[9px] bg-amber-50 text-amber-800 px-1.5 py-0.5 border border-amber-100/50 mt-1 inline-block">
                    Ghi chú: {it.specialNote}
                  </span>
                )}
              </div>
              <span className="font-mono font-medium text-sage-800">
                {isIncludedInPackage(it.foodId) ? "Trong Gói" : "Tính Phí"}
              </span>
            </div>
          ))}
        </div>
        <div className="pt-4 border-t border-primary-100 flex justify-between font-bold text-primary-950 font-serif">
          <span>Phụ phí phát sinh phát sinh ngoài gói:</span>
          <span>{formatCurrency(successOrder.totalAmount)}</span>
        </div>
      </div>

      <button
        onClick={() => setSuccessOrder(null)}
        className="px-8 py-3 bg-primary-800 hover:bg-primary-900 text-white text-xs font-bold uppercase tracking-widest cursor-pointer"
      >
        Chọn lại thực đơn mới
      </button>
    </div>
  );
}
