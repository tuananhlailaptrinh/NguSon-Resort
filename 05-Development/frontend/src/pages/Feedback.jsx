import React, { useState, useEffect } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import {
    Star,
    CheckCircle2,
    ArrowLeft,
    Loader2,
    AlertCircle,
    MessageSquare,
    ShieldCheck,
} from "lucide-react";
import { paymentApi, userApi } from "../services/api";

/**
 * UC23: Đánh giá & Phản hồi dịch vụ (Submit Review & Rating)
 * Only guests who have completed check-out (COMPLETED booking) can submit.
 * BR-18: Must have completed stay. BR-19: One review per booking.
 */
export default function Feedback() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const bookingIdParam = searchParams.get("bookingId");
    const bookingId = bookingIdParam ? parseInt(bookingIdParam, 10) : null;

    const [userId, setUserId] = useState(null);
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [comment, setComment] = useState("");
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [existingFeedback, setExistingFeedback] = useState(null);
    const [errorMsg, setErrorMsg] = useState(null);

    // Load user ID from profile (needed for feedback submission)
    useEffect(() => {
        const token = localStorage.getItem("token") || sessionStorage.getItem("token");
        if (token) {
            userApi.getProfile()
                .then((p) => {
                    if (p && p.userId) setUserId(p.userId);
                })
                .catch(() => { });
        }
    }, []);

    // Check if feedback already exists for this booking (BR-19)
    useEffect(() => {
        if (!bookingId) return;
        paymentApi.getFeedbackByBooking(bookingId)
            .then((data) => {
                if (data && data.feedbackId) {
                    setExistingFeedback(data);
                }
            })
            .catch(() => {
                // No feedback yet — that's fine
            });
    }, [bookingId]);

    const handleSubmit = (e) => {
        e.preventDefault();

        if (rating === 0) {
            setErrorMsg("Vui lòng chọn số sao đánh giá trước khi gửi.");
            return;
        }
        if (!comment.trim()) {
            setErrorMsg("Vui lòng nhập nhận xét của bạn.");
            return;
        }
        if (!bookingId) {
            setErrorMsg("Không tìm thấy mã đặt phòng. Vui lòng truy cập từ trang lịch sử đặt phòng.");
            return;
        }

        setErrorMsg(null);
        setLoading(true);

        paymentApi.submitFeedback(bookingId, userId, rating, comment)
            .then(() => {
                setSubmitted(true);
                setLoading(false);
            })
            .catch((err) => {
                setLoading(false);
                setErrorMsg(err.message || "Không thể gửi đánh giá. Vui lòng thử lại.");
            });
    };

    const StarButton = ({ value }) => {
        const filled = (hoverRating || rating) >= value;
        return (
            <button
                type="button"
                onClick={() => setRating(value)}
                onMouseEnter={() => setHoverRating(value)}
                onMouseLeave={() => setHoverRating(0)}
                className={`transition-all duration-100 cursor-pointer ${filled ? "text-amber-400 scale-110" : "text-sage-200 hover:text-amber-300"}`}
                aria-label={`${value} sao`}
            >
                <Star className="h-10 w-10 fill-current" />
            </button>
        );
    };

    const ratingLabels = ["", "Rất tệ", "Tệ", "Bình thường", "Tốt", "Xuất sắc"];

    if (submitted) {
        return (
            <div className="bg-[#fafbfa] min-h-screen pt-28 pb-20 font-sans text-sage-950">
                <div className="max-w-2xl mx-auto px-6">
                    <div className="bg-white border border-primary-100 p-10 text-center shadow-md relative overflow-hidden">
                        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary-400 via-primary-600 to-primary-400" />
                        <div className="inline-flex p-4 bg-primary-100 text-primary-800 rounded-full mb-6">
                            <CheckCircle2 className="h-14 w-14" />
                        </div>
                        <h2 className="font-serif text-3xl font-normal text-sage-900 mb-3">
                            Cảm ơn đánh giá của bạn!
                        </h2>
                        <p className="text-sm text-sage-600 font-light leading-relaxed max-w-md mx-auto mb-8">
                            Phản hồi của bạn giúp Ngũ Sơn Resort liên tục cải thiện chất lượng dịch vụ. Chúng tôi rất trân trọng thời gian bạn đã dành để chia sẻ.
                        </p>
                        <div className="flex justify-center gap-2 mb-6">
                            {[1, 2, 3, 4, 5].map((v) => (
                                <Star
                                    key={v}
                                    className={`h-8 w-8 ${v <= rating ? "text-amber-400 fill-current" : "text-sage-200 fill-current"}`}
                                />
                            ))}
                        </div>
                        <p className="text-sm font-semibold text-primary-800 mb-8 italic">"{comment}"</p>
                        <div className="flex flex-col sm:flex-row justify-center gap-4">
                            <Link
                                to="/"
                                className="px-8 py-3 bg-primary-800 hover:bg-primary-900 text-white text-xs font-semibold uppercase tracking-wider transition-all"
                            >
                                Về trang chủ
                            </Link>
                            <Link
                                to="/tai-khoan"
                                className="px-8 py-3 border border-sage-800 text-sage-800 text-xs font-semibold uppercase tracking-wider hover:bg-sage-50 transition-all"
                            >
                                Xem lịch sử đặt phòng
                            </Link>
                        </div>
                        <div className="mt-8 pt-6 border-t border-sage-100 flex justify-center items-center text-[10px] text-sage-400 gap-2">
                            <ShieldCheck className="h-4 w-4 text-primary-600" />
                            <span>Đánh giá được lưu trữ bảo mật. BR-19: Mỗi đặt phòng chỉ được gửi 1 đánh giá.</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (existingFeedback) {
        return (
            <div className="bg-[#fafbfa] min-h-screen pt-28 pb-20 font-sans text-sage-950">
                <div className="max-w-2xl mx-auto px-6">
                    <div className="mb-6">
                        <Link to="/" className="inline-flex items-center text-xs font-semibold text-sage-500 hover:text-primary-800 uppercase tracking-wider">
                            <ArrowLeft className="h-4 w-4 mr-2" /> Về trang chủ
                        </Link>
                    </div>
                    <div className="bg-white border border-primary-100 p-10 text-center shadow-md">
                        <div className="inline-flex p-4 bg-amber-50 text-amber-600 rounded-full mb-6">
                            <MessageSquare className="h-12 w-12" />
                        </div>
                        <h2 className="font-serif text-2xl font-normal text-sage-900 mb-3">
                            Bạn đã gửi đánh giá cho đặt phòng này
                        </h2>
                        <p className="text-sm text-sage-500 font-light mb-6">BR-19: Mỗi lượt đặt phòng chỉ được gửi 1 đánh giá.</p>
                        <div className="bg-primary-50/30 border border-primary-100 p-6 text-left space-y-3 text-sm">
                            <div className="flex items-center gap-2">
                                <span className="text-sage-400 text-xs uppercase tracking-wider">Đánh giá của bạn:</span>
                                <div className="flex gap-1">
                                    {[1, 2, 3, 4, 5].map((v) => (
                                        <Star
                                            key={v}
                                            className={`h-5 w-5 ${v <= existingFeedback.rating ? "text-amber-400 fill-current" : "text-sage-200 fill-current"}`}
                                        />
                                    ))}
                                </div>
                            </div>
                            <p className="text-sage-700 italic">"{existingFeedback.comment}"</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-[#fafbfa] min-h-screen pt-28 pb-20 font-sans text-sage-950">
            <div className="max-w-2xl mx-auto px-6">

                <div className="mb-8 flex items-center justify-between">
                    <Link
                        to="/"
                        className="inline-flex items-center text-xs font-semibold tracking-wider text-sage-600 hover:text-primary-800 uppercase"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" /> Quay lại
                    </Link>
                    <span className="text-[10px] bg-primary-100/50 border border-primary-200 text-primary-900 px-3 py-1 font-semibold uppercase tracking-wider">
                        UC23 — Đánh giá dịch vụ
                    </span>
                </div>

                <div className="bg-white border border-primary-100 p-8 shadow-xs">
                    <div className="border-b border-primary-50 pb-4 mb-6">
                        <h1 className="font-serif text-2xl font-normal text-sage-950 mb-1">
                            Chia Sẻ Trải Nghiệm Của Bạn
                        </h1>
                        <p className="text-xs text-sage-500 font-light leading-relaxed">
                            Phản hồi của quý khách giúp chúng tôi duy trì tiêu chuẩn dịch vụ cao nhất tại Ngũ Sơn Resort.
                            {bookingId && <span className="ml-1">Mã đặt phòng: <strong className="text-primary-800">#{bookingId}</strong></span>}
                        </p>
                    </div>

                    {errorMsg && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
                            <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                            <span>{errorMsg}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-8">

                        {/* Star Rating */}
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-sage-800 mb-4">
                                Đánh giá tổng thể <span className="text-red-500">*</span>
                            </label>
                            <div className="flex items-center gap-2">
                                {[1, 2, 3, 4, 5].map((v) => (
                                    <StarButton key={v} value={v} />
                                ))}
                                {(hoverRating || rating) > 0 && (
                                    <span className="ml-3 text-sm font-semibold text-amber-600">
                                        {ratingLabels[hoverRating || rating]}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Category ratings */}
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-sage-800 mb-4">
                                Đánh giá theo hạng mục
                            </label>
                            <div className="grid grid-cols-1 gap-3">
                                {[
                                    { label: "Gói trị liệu & Spa", icon: "🌿" },
                                    { label: "Chất lượng phòng nghỉ", icon: "🏡" },
                                    { label: "Ẩm thực & Thực đơn (F&B)", icon: "🍃" },
                                    { label: "Thái độ nhân viên", icon: "👤" },
                                ].map((cat) => (
                                    <div key={cat.label} className="flex items-center justify-between bg-primary-50/20 border border-primary-100 px-4 py-3">
                                        <span className="text-sm font-medium text-sage-800">{cat.icon} {cat.label}</span>
                                        <div className="flex gap-1">
                                            {[1, 2, 3, 4, 5].map((v) => (
                                                <Star key={v} className={`h-5 w-5 cursor-default ${v <= rating ? "text-amber-300 fill-current" : "text-sage-200 fill-current"}`} />
                                            ))}
                                        </div>
                                    </div>
                                ))}
                                <p className="text-[10px] text-sage-400 italic">* Hạng mục sử dụng cùng điểm đánh giá tổng thể.</p>
                            </div>
                        </div>

                        {/* Comment text */}
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-sage-800 mb-2">
                                Nhận xét chi tiết <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                rows={5}
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder="Chia sẻ trải nghiệm của bạn về gói trị liệu, phòng nghỉ, ẩm thực và dịch vụ nhân viên..."
                                className="w-full px-4 py-3 bg-sage-50/50 border border-primary-200/50 text-sm text-sage-900 rounded-none focus:outline-none focus:ring-1 focus:ring-primary-400 resize-none"
                                maxLength={1000}
                            />
                            <span className="text-[10px] text-sage-400 float-right">{comment.length}/1000</span>
                        </div>

                        {/* GDPR Note */}
                        <div className="p-4 bg-primary-50/30 border border-primary-100 text-[11px] text-sage-500 font-light leading-relaxed flex items-start gap-2">
                            <ShieldCheck className="h-4 w-4 text-primary-600 flex-shrink-0 mt-0.5" />
                            <span>
                                Đánh giá của bạn có thể được hiển thị công khai trên website Ngũ Sơn Resort (sau khi được kiểm duyệt). Theo BR-18, chỉ khách đã hoàn thành lưu trú mới được gửi đánh giá. BR-19: Mỗi booking chỉ gửi được 1 đánh giá.
                            </span>
                        </div>

                        <div className="pt-4 border-t border-primary-50 flex justify-end">
                            <button
                                type="submit"
                                disabled={loading || rating === 0}
                                className="px-10 py-3.5 bg-primary-800 hover:bg-primary-900 text-white text-xs font-semibold uppercase tracking-widest transition-all disabled:opacity-60 flex items-center gap-2 cursor-pointer"
                            >
                                {loading ? <Loader2 className="animate-spin h-4 w-4" /> : null}
                                Gửi đánh giá
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
