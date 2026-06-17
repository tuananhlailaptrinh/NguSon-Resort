import React from "react";
import { formatDateDisplay } from "../../../utils/guestUtils";

export default function GuestBookingInfo({ profileData }) {
  return (
    <div className="bg-white border border-primary-100 p-6 shadow-xs text-left">
      <h3 className="font-serif text-base font-bold text-sage-950 mb-4 pb-2 border-b border-primary-50 uppercase tracking-wide">
        Thông Tin Kỳ Nghỉ
      </h3>
      {profileData.booking ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="flex justify-between">
            <span className="text-sage-500 font-light">Mã đặt phòng:</span>
            <span className="font-semibold text-primary-800">BK-00{profileData.booking.bookingId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sage-500 font-light">Ngày nhận:</span>
            <span className="font-semibold">{formatDateDisplay(profileData.booking.checkInDate)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sage-500 font-light">Ngày trả:</span>
            <span className="font-semibold">{formatDateDisplay(profileData.booking.checkOutDate)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sage-500 font-light">Gói dịch vụ:</span>
            <span className="font-semibold text-green-700 bg-green-50 px-2 py-0.5 border border-green-100">
              {profileData.booking.packageId === 1 ? "5-day Detox Journey" : "Gói Tiêu Chuẩn"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-sage-500 font-light">Trạng thái phòng:</span>
            <span className="font-semibold text-primary-900">{profileData.booking.status}</span>
          </div>
        </div>
      ) : (
        <div className="p-4 bg-amber-50 text-amber-800 border border-amber-100 text-xs italic text-center">
          Không tìm thấy kỳ nghỉ dưỡng active nào. Vui lòng đặt phòng tại trang chủ trước!
        </div>
      )}
    </div>
  );
}
