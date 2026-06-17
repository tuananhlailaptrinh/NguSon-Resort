import React, { useState, useEffect } from "react";
import { Star, MessageSquare, CheckCircle, ShieldAlert, Loader2 } from "lucide-react";
import { paymentApi } from "../../services/api";

export default function SubmitFeedback({ bookingId, userId }) {
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  useEffect(() => {
    if (!bookingId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    paymentApi.getFeedbackByBooking(bookingId)
      .then((data) => {
        setFeedback(data);
        setLoading(false);
      })
      .catch((err) => {
        // 404 error means no feedback exists yet, which is expected
        setFeedback(null);
        setLoading(false);
      });
  }, [bookingId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!rating || rating < 1 || rating > 5) {
      setErrorMsg("Vui lòng chọn số sao đánh giá (1-5).");
      return;
    }

    if (!comment.trim()) {
      setErrorMsg("Vui lòng để lại bình luận hoặc cảm nghĩ của bạn.");
      return;
    }

    setIsSubmitting(true);
    paymentApi.submitFeedback(bookingId, userId, rating, comment.trim())
      .then((data) => {
        setFeedback(data);
        setSuccessMsg("Cảm ơn bạn đã gửi đánh giá! Ý kiến của bạn đã được ghi nhận.");
        setIsSubmitting(false);
      })
      .catch((err) => {
        setErrorMsg(err.message || "Gửi đánh giá thất bại. Vui lòng kiểm tra nội dung bình luận.");
        setIsSubmitting(false);
      });
  };

  if (loading) {
    return (
      <div className="bg-white border border-primary-100 p-6 text-center">
        <Loader2 className="h-6 w-6 text-primary-800 animate-spin mx-auto" />
        <p className="text-xs text-sage-500 mt-2">Đang tải trạng thái đánh giá...</p>
      </div>
    );
  }

  // Read-only view if already reviewed
  if (feedback) {
    return (
      <div className="bg-white border border-primary-100 p-6 sm:p-8 space-y-4 shadow-sm text-left relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-primary-800" />
        <div className="flex items-center space-x-2 text-primary-850">
          <CheckCircle className="h-5 w-5" />
          <h3 className="font-serif text-lg font-bold text-sage-950">Đánh Giá Của Bạn</h3>
        </div>
        <p className="text-xs text-sage-500 font-light">
          Bạn đã hoàn thành đánh giá cho lượt lưu trú này vào {new Date(feedback.createdAt).toLocaleDateString("vi-VN")}.
        </p>

        <div className="flex items-center space-x-1.5 py-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`h-5 w-5 ${
                star <= feedback.rating ? "text-amber-500 fill-amber-500" : "text-sage-200"
              }`}
            />
          ))}
          <span className="text-xs text-sage-600 font-bold ml-1.5">({feedback.rating}/5 sao)</span>
        </div>

        <div className="bg-[#fcfdfc] border border-primary-100/50 p-4 space-y-2">
          <span className="text-[10px] text-sage-400 uppercase tracking-wider block font-semibold">Bình luận</span>
          <p className="text-xs text-sage-800 italic leading-relaxed font-light">
            "{feedback.comment}"
          </p>
        </div>

        {feedback.isToxic && (
          <div className="p-3 bg-amber-50 border border-amber-150 text-[10px] text-amber-700 flex items-start space-x-2">
            <ShieldAlert className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <span>
              Lưu ý kiểm duyệt: Bình luận chứa từ ngữ chưa chuẩn mực và đang được ẩn/chờ quản lý resort kiểm tra lại.
            </span>
          </div>
        )}
      </div>
    );
  }

  // Interactive submission view
  return (
    <div className="bg-white border border-primary-100 p-6 sm:p-8 space-y-5 shadow-sm text-left relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1 bg-primary-800" />
      <div>
        <h3 className="font-serif text-lg font-bold text-sage-950 flex items-center gap-1.5">
          <MessageSquare className="h-5 w-5 text-primary-800" />
          Đánh Giá Dịch Vụ Nghỉ Dưỡng
        </h3>
        <p className="text-xs text-sage-500 font-light mt-1">
          Chúng tôi rất mong nhận được những góp ý chân thành từ quý khách để liên tục cải tiến chất lượng trị liệu và phục vụ.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3.5 bg-red-50 border border-red-150 text-red-700 text-xs flex items-start space-x-1.5">
          <ShieldAlert className="h-4.5 w-4.5 text-red-650 flex-shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 bg-green-50 border border-green-150 text-green-700 text-xs flex items-start space-x-1.5">
          <CheckCircle className="h-4.5 w-4.5 text-green-650 flex-shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Star rating picker */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-sage-500 uppercase tracking-widest block">
            Chọn mức độ hài lòng:
          </label>
          <div className="flex items-center space-x-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                type="button"
                key={star}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="p-1 hover:scale-110 transition-transform cursor-pointer"
              >
                <Star
                  className={`h-7 w-7 transition-colors duration-200 ${
                    star <= (hoverRating || rating)
                      ? "text-amber-400 fill-amber-400"
                      : "text-sage-200"
                  }`}
                />
              </button>
            ))}
            <span className="text-xs font-bold text-sage-700 ml-2">
              {rating === 5 ? "Rất hài lòng" :
               rating === 4 ? "Hài lòng" :
               rating === 3 ? "Bình thường" :
               rating === 2 ? "Không hài lòng" : "Rất tệ"}
            </span>
          </div>
        </div>

        {/* Comment textarea */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-sage-500 uppercase tracking-widest block">
            Nhận xét chi tiết (Gói trị liệu, phòng ở, món ăn...):
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows="4"
            placeholder="Chia sẻ trải nghiệm thực tế của bạn trong thời gian lưu trú tại Ngũ Sơn..."
            className="w-full p-3 border border-primary-100 text-xs focus:outline-primary-200 bg-transparent resize-none rounded-none"
            maxLength={1000}
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 bg-primary-850 hover:bg-primary-950 text-white text-xs font-bold uppercase tracking-wider rounded-none cursor-pointer flex items-center justify-center gap-2"
          >
            {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            {isSubmitting ? "Đang gửi..." : "Gửi Đánh Giá"}
          </button>
        </div>
      </form>
    </div>
  );
}
