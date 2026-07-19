import React, { useState, useEffect } from "react";
import { Clock, ShieldCheck, X, Sparkles, Send, Plus } from "lucide-react";
import { shiftApi, adminApi } from "../../api";

export default function ManageShifts({
  shifts,
  swapRequests,
  loadShifts,
  loadSwapRequests,
}) {
  const getWeekRange = (dateString) => {
    const date = new Date(dateString);
    const day = date.getDay();
    // Monday is 1, Sunday is 0.
    const diffToMonday = date.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(date.setDate(diffToMonday));
    const sunday = new Date(new Date(monday).setDate(monday.getDate() + 6));
    
    const formatDate = (d) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const dayStr = String(d.getDate()).padStart(2, "0");
      return `${year}-${month}-${dayStr}`;
    };
    return {
      monday: formatDate(monday),
      sunday: formatDate(sunday),
    };
  };

  const getTodayString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const todayStr = getTodayString();
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  const [employees, setEmployees] = useState([]);
  const [showManualModal, setShowManualModal] = useState(false);
  const [manualForm, setManualForm] = useState({
    name: "",
    workDate: todayStr,
    time: "Ca Sáng (06:00 - 14:00)",
    department: "Lễ tân",
    role: "Nhân viên",
    status: "Published"
  });
  const [submittingManual, setSubmittingManual] = useState(false);

  useEffect(() => {
    adminApi.getAllUsers()
      .then(data => {
        const staffList = (data || []).filter(u => 
          ["STAFF", "THERAPIST", "CHEF"].includes(u.role?.toUpperCase()) && 
          u.status?.toUpperCase() === "ACTIVE"
        );
        setEmployees(staffList);
      })
      .catch(err => console.error("Error loading employees for roster:", err));
  }, []);

  useEffect(() => {
    const range = getWeekRange(selectedDate);
    setStartDate(range.monday);
    setEndDate(range.sunday);
    setManualForm(prev => ({ ...prev, workDate: range.monday }));
  }, [selectedDate]);

  useEffect(() => {
    loadShifts(startDate, endDate);
  }, [startDate, endDate]);

  const toggleAttendance = async (id, currentStatus) => {
    const newStatus = currentStatus === "Checked-in" ? "Absent" : "Checked-in";
    try {
      await shiftApi.updateShiftStatus(id, newStatus);
      await loadShifts(startDate, endDate);
    } catch (err) {
      alert("Lỗi khi cập nhật điểm danh: " + err.message);
    }
  };

  const handleApproveSwap = async (id) => {
    try {
      await shiftApi.approveSwapRequest(id);
      await loadSwapRequests();
      await loadShifts(startDate, endDate);
      alert("Yêu cầu đổi ca trực đã được phê duyệt và cập nhật lịch làm việc.");
    } catch (err) {
      alert("Lỗi khi phê duyệt đổi ca: " + err.message);
    }
  };

  const handleRejectSwap = async (id) => {
    try {
      await shiftApi.rejectSwapRequest(id);
      await loadSwapRequests();
      alert("Yêu cầu đổi ca trực đã bị từ chối.");
    } catch (err) {
      alert("Lỗi khi từ chối đổi ca: " + err.message);
    }
  };

  const handleGenerateRoster = async () => {
    setIsGenerating(true);
    try {
      await shiftApi.generateWeeklyRoster(startDate, endDate);
      alert("Đã tự động xếp ca trực thành công dựa trên nguyện vọng nhân sự!");
      loadShifts(startDate, endDate);
    } catch (err) {
      alert("Lỗi khi phân ca tự động: " + err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePublishRoster = async () => {
    setIsPublishing(true);
    try {
      await shiftApi.publishRoster(startDate, endDate);
      alert("Đã công bố lịch trực tuần mới và tự động gửi email thông báo cho toàn bộ nhân sự!");
      loadShifts(startDate, endDate);
    } catch (err) {
      alert("Lỗi khi công bố lịch: " + err.message);
    } finally {
      setIsPublishing(false);
    }
  };

  const handleCreateManualShift = async (e) => {
    e.preventDefault();
    if (!manualForm.name) {
      alert("Vui lòng chọn nhân viên!");
      return;
    }
    setSubmittingManual(true);
    try {
      await shiftApi.createShift(manualForm);
      alert("Đã thêm ca trực thủ công thành công!");
      setShowManualModal(false);
      loadShifts(startDate, endDate);
      setManualForm({
        name: "",
        workDate: startDate,
        time: "Ca Sáng (06:00 - 14:00)",
        department: "Lễ tân",
        role: "Nhân viên",
        status: "Published"
      });
    } catch (err) {
      alert("Lỗi khi thêm ca trực thủ công: " + err.message);
    } finally {
      setSubmittingManual(false);
    }
  };

  const groupShiftsByDate = (shiftsList) => {
    const groups = {};
    shiftsList.forEach((s) => {
      const d = s.workDate || "Chưa gán ngày";
      if (!groups[d]) groups[d] = [];
      groups[d].push(s);
    });
    return Object.keys(groups)
      .sort()
      .reduce((acc, key) => {
        acc[key] = groups[key];
        return acc;
      }, {});
  };

  const groupShiftsByDept = (shiftsList) => {
    const groups = {};
    shiftsList.forEach((s) => {
      const dept = s.department || "Khác";
      if (!groups[dept]) groups[dept] = [];
      groups[dept].push(s);
    });
    return groups;
  };

  const getMockTasksForDept = (deptKey) => {
    const cleanDept = deptKey.toLowerCase();
    
    if (cleanDept.includes("lễ tân") || cleanDept.includes("reception")) {
      return [
        { time: "08:00 - 10:00", type: "Check-out", title: "Làm thủ tục trả phòng", detail: "Khách Đoàn Việt Anh - Phòng Villa 102" },
        { time: "14:00 - 16:00", type: "Check-in", title: "Đón tiếp đoàn khách mới", detail: "Gia đình chị Thu Lê - Phòng Villa 105" },
        { time: "18:00 - 19:00", type: "Báo cáo", title: "Báo cáo doanh thu ngày", detail: "Nộp báo cáo bàn giao ca trực tối" }
      ];
    } else if (cleanDept.includes("spa") || cleanDept.includes("trị liệu") || cleanDept.includes("therapist")) {
      return [
        { time: "09:00 - 10:30", type: "Massage", title: "Massage đá nóng body", detail: "Khách hàng Nguyễn Văn A - Phòng Spa 1" },
        { time: "14:30 - 15:30", type: "Yoga", title: "Lớp Yoga Vinyasa cá nhân", detail: "Học viên Lê Thị C - Studio 2" },
        { time: "16:00 - 17:30", type: "Trị liệu", title: "Xoa bóp phục hồi chức năng", detail: "Khách hàng Trần Văn B - Phòng Spa 2" }
      ];
    } else if (cleanDept.includes("bếp") || cleanDept.includes("nhà bếp") || cleanDept.includes("chef") || cleanDept.includes("f&b")) {
      return [
        { time: "07:00 - 09:30", type: "Buffet", title: "Chuẩn bị buffet sáng", detail: "Nhà hàng Ngũ Sơn - Phục vụ 45 khách" },
        { time: "11:30 - 13:00", type: "Thực đơn", title: "Chế biến Set Lunch đặt trước", detail: "Đoàn khách Villa 102 - Bữa trưa dưỡng sinh" },
        { time: "18:00 - 21:00", type: "Room Service", title: "Món ăn tối gọi thêm phòng", detail: "Phục vụ súp bào ngư - Villa 105" }
      ];
    } else {
      return [
        { time: "08:30 - 10:00", type: "Dọn dẹp", title: "Dọn dẹp phòng check-out", detail: "Dọn sạch sẽ chuẩn bị đón khách - Villa 105" },
        { time: "10:30 - 11:30", type: "Bảo trì", title: "Kiểm tra điều hòa Villa 102", detail: "Khách báo điều hòa kém mát" },
        { time: "15:00 - 16:30", type: "Cảnh quan", title: "Chăm sóc vườn hoa & hồ bơi", detail: "Khu vực sảnh chính resort" }
      ];
    }
  };

  const groupedShifts = groupShiftsByDate(shifts);

  return (
    <div className="space-y-8 animate-fade-in text-left">
      {/* Shift Swap Requests */}
      <div className="space-y-4">
        <div>
          <h3 className="font-serif text-lg font-normal text-sage-950">
            Phê Duyệt Yêu Cầu Đổi Ca Trực
          </h3>
          <p className="text-xs text-sage-500">
            Tiếp nhận và xem xét phê duyệt các đề xuất xin đổi ca làm việc giữa
            các nhân viên trong resort.
          </p>
        </div>

        <div className="bg-white border border-primary-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-primary-50/50 text-sage-600 font-bold border-b border-primary-100">
                  <th className="p-4">Mã số</th>
                  <th className="p-4">Nhân viên gửi</th>
                  <th className="p-4">Ca muốn đổi</th>
                  <th className="p-4">Ngày trực gốc</th>
                  <th className="p-4">Nhân viên nhận ca</th>
                  <th className="p-4">Lý do xin đổi</th>
                  <th className="p-4">Trạng thái</th>
                  <th className="p-4 text-center">Phê duyệt quyết định</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary-50/50">
                {swapRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-primary-50/10">
                    <td className="p-4 font-bold text-primary-950">{req.id}</td>
                    <td className="p-4 font-bold text-sage-950">
                      {req.sender}
                    </td>
                    <td className="p-4 font-semibold text-primary-900">
                      {req.shift}
                    </td>
                    <td className="p-4 text-sage-700">{req.date}</td>
                    <td className="p-4 text-sage-700">{req.receiver}</td>
                    <td className="p-4 text-sage-650 max-w-xs">{req.reason}</td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-0.5 rounded-none text-[10px] font-semibold uppercase tracking-wider ${
                          req.status === "Pending"
                            ? "bg-yellow-50 text-yellow-800"
                            : req.status === "Approved"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-50 text-red-700"
                        }`}
                      >
                        {req.status === "Pending"
                          ? "Đang chờ"
                          : req.status === "Approved"
                            ? "Đã duyệt"
                            : "Từ chối"}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      {req.status === "Pending" ? (
                        <div className="flex items-center justify-center space-x-1.5">
                          <button
                            onClick={() => handleApproveSwap(req.id)}
                            className="px-2.5 py-1.5 bg-primary-100 hover:bg-primary-200 text-primary-900 rounded-none text-[10px] font-semibold uppercase tracking-wider cursor-pointer"
                          >
                            Duyệt
                          </button>
                          <button
                            onClick={() => handleRejectSwap(req.id)}
                            className="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-none text-[10px] font-semibold uppercase tracking-wider cursor-pointer"
                          >
                            Từ chối
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-sage-400 italic">
                          {req.status === "Approved"
                            ? "Đã thông qua"
                            : "Đã bác bỏ"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Shifts List Section */}
      <div className="space-y-6 pt-4 border-t border-primary-100">
        <div>
          <h3 className="font-serif text-lg font-normal text-sage-950">
            Lịch Roster & Điểm Danh Nhân Sự
          </h3>
          <p className="text-xs text-sage-500">
            Giám sát, phân bổ ca trực làm việc của các bộ phận resort theo tuần và tự động xếp ca.
          </p>
        </div>

        {/* Controls for Roster Scheduling */}
        <div className="bg-primary-50/20 border border-primary-100 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div>
              <label className="block text-[10px] font-bold text-sage-500 uppercase mb-1">Chọn Tuần Trực (Chọn ngày bất kỳ)</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="p-2 border border-primary-100 focus:outline-primary-200 bg-white"
              />
            </div>
            <div className="flex flex-col justify-center">
              <span className="text-[10px] font-bold text-sage-400 uppercase">Khoảng Thời Gian Tuần</span>
              <span className="text-xs font-bold text-primary-950 mt-1">
                📅 Thứ Hai ({startDate}) ➔ Chủ Nhật ({endDate})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setShowManualModal(true);
                setManualForm(prev => ({ ...prev, workDate: startDate }));
              }}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs tracking-wider uppercase cursor-pointer flex items-center space-x-1.5"
            >
              <Plus className="h-4 w-4" />
              <span>Thêm ca trực</span>
            </button>

            <button
              onClick={handleGenerateRoster}
              disabled={isGenerating}
              className="px-4 py-2 bg-primary-800 hover:bg-primary-900 text-white font-semibold text-xs tracking-wider uppercase cursor-pointer flex items-center space-x-1.5 disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              <span>{isGenerating ? "Đang xếp..." : "Phân ca tự động"}</span>
            </button>

            <button
              onClick={handlePublishRoster}
              disabled={isPublishing}
              className="px-4 py-2 bg-sage-800 hover:bg-sage-950 text-white font-semibold text-xs tracking-wider uppercase cursor-pointer flex items-center space-x-1.5 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span>{isPublishing ? "Đang gửi..." : "Công bố & Gửi Mail"}</span>
            </button>
          </div>
        </div>

        {/* Display Grouped by Date */}
        <div className="space-y-6">
          {Object.keys(groupedShifts).length === 0 ? (
            <p className="text-center text-sage-400 italic text-xs py-8">
              Không tìm thấy ca trực nào trong khoảng thời gian này. Bấm "Phân ca tự động" để bắt đầu.
            </p>
          ) : (
            Object.keys(groupedShifts).map((dateKey) => {
              const deptGroups = groupShiftsByDept(groupedShifts[dateKey]);
              return (
                <div key={dateKey} className="space-y-4 bg-white border border-primary-100 p-5 shadow-xs">
                  <h4 className="font-serif font-bold text-sm text-sage-950 border-b border-primary-100 pb-2 flex justify-between items-center">
                    <span>📅 Ngày trực: {dateKey}</span>
                    <span className="text-[10px] font-mono text-sage-500">Tổng cộng: {groupedShifts[dateKey].length} ca trực</span>
                  </h4>
                  
                  <div className="space-y-4">
                    {Object.keys(deptGroups).map((deptKey) => (
                      <div key={deptKey} className="space-y-2 border-b border-primary-50/50 pb-4 last:border-0 last:pb-0">
                        <div className="flex items-center space-x-2 pt-1">
                          <span className="inline-flex items-center text-xs font-bold uppercase tracking-wider bg-primary-900 text-white px-3 py-1 rounded-sm shadow-2xs">
                            💼 {deptKey.startsWith("Bộ phận") ? deptKey : `Bộ phận ${deptKey}`}
                          </span>
                          <span className="text-xs font-semibold text-sage-500 font-mono">({deptGroups[deptKey].length} ca trực)</span>
                        </div>
                        
                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                          {/* Left Column: Shift Cards (3/4 width) */}
                          <div className="lg:col-span-3 space-y-2">
                            <h5 className="text-[10px] font-bold text-sage-400 uppercase tracking-wider">⏱️ Lịch ca trực nhân sự</h5>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-3">
                              {deptGroups[deptKey].map((shift) => (
                                <div
                                  key={shift.id}
                                  className="bg-white border border-primary-50 p-3 space-y-2 shadow-2xs hover:shadow-xs transition-shadow"
                                >
                                  <div className="flex justify-between items-start pb-1 border-b border-primary-50">
                                    <div>
                                      <span className="font-bold text-sage-950 text-xs block">
                                        {shift.name}
                                      </span>
                                      <span className="text-[10px] text-sage-400 italic">
                                        {shift.role}
                                      </span>
                                    </div>
                                  </div>

                                  <div className="space-y-1 text-[10px] text-sage-700">
                                    <div className="flex items-center space-x-1.5">
                                      <Clock className="h-3.5 w-3.5 text-primary-700" />
                                      <span>{shift.time}</span>
                                    </div>
                                  </div>

                                  <div className="pt-2 flex items-center justify-end text-xs">
                                    <button
                                      onClick={() => toggleAttendance(shift.id, shift.status)}
                                      className={`px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider rounded-sm border cursor-pointer transition-colors ${
                                        shift.status === "Checked-in"
                                          ? "bg-green-50 text-green-700 border-green-200 hover:bg-green-100"
                                          : shift.status === "Published"
                                            ? "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                                            : shift.status === "Absent"
                                              ? "bg-red-50 text-red-700 border-red-200 hover:bg-red-100"
                                              : "bg-yellow-50 text-yellow-750 border-yellow-250 hover:bg-yellow-100"
                                      }`}
                                      title="Bấm để thay đổi điểm danh nhanh"
                                    >
                                      Status: {
                                        shift.status === "Checked-in"
                                          ? "Checked-in"
                                          : shift.status === "Published"
                                            ? "Published"
                                            : shift.status === "Absent"
                                              ? "Absent"
                                              : "Scheduled"
                                      }
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Right Column: Work Schedule Tasks (1/4 width) */}
                          <div className="bg-sage-50/40 border border-primary-100/40 p-4 space-y-3 rounded-xs">
                            <h5 className="text-[10px] font-bold text-sage-600 uppercase tracking-wider flex items-center space-x-1">
                              <span>📋 Lịch làm việc (Công việc)</span>
                            </h5>
                            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                              {getMockTasksForDept(deptKey).map((task, idx) => (
                                <div key={idx} className="bg-white border border-sage-100 p-2.5 space-y-1 shadow-2xs">
                                  <div className="flex justify-between items-center border-b border-sage-50 pb-1 mb-1">
                                    <span className="text-[9px] font-bold text-primary-900 font-mono">{task.time}</span>
                                    <span className="text-[8px] bg-primary-50 text-primary-850 px-1.5 py-0.2 font-bold uppercase tracking-wider">{task.type}</span>
                                  </div>
                                  <p className="text-[11px] font-bold text-sage-950">{task.title}</p>
                                  <p className="text-[10px] text-sage-500 font-light leading-snug">{task.detail}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Manual Shift Modal */}
      {showManualModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white border border-primary-100 p-6 shadow-2xl max-w-md w-full relative animate-scale-up space-y-4">
            <button 
              onClick={() => setShowManualModal(false)}
              className="absolute top-4 right-4 text-sage-400 hover:text-sage-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div>
              <h3 className="font-serif text-lg text-primary-950 font-normal">Phân ca trực thủ công</h3>
              <p className="text-[11px] text-sage-500">Thêm ca làm việc mới cho một nhân viên cụ thể vào ngày bạn chọn.</p>
            </div>

            <form onSubmit={handleCreateManualShift} className="space-y-3.5 text-xs text-left">
              <div>
                <label className="block text-[10px] font-bold uppercase text-sage-500 mb-1">Chọn nhân viên</label>
                <select
                  required
                  value={manualForm.name}
                  onChange={(e) => {
                    const emp = employees.find(u => u.fullName === e.target.value);
                    if (emp) {
                      let dept = "Lễ tân";
                      let role = "Nhân viên";
                      if (emp.role === "CHEF") {
                        dept = "Nhà bếp";
                        role = "Đầu bếp";
                      } else if (emp.role === "THERAPIST") {
                        dept = "Spa";
                        role = "Chuyên viên";
                      }
                      setManualForm(prev => ({ 
                        ...prev, 
                        name: emp.fullName, 
                        department: dept,
                        role: role
                      }));
                    }
                  }}
                  className="w-full p-2 bg-white border border-primary-100 focus:outline-primary-200"
                >
                  <option value="">-- Chọn nhân viên --</option>
                  {employees.map(emp => (
                    <option key={emp.userId} value={emp.fullName}>
                      {emp.fullName} ({emp.role === "CHEF" ? "Bếp" : emp.role === "THERAPIST" ? "Trị liệu" : "Lễ tân"})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-sage-500 mb-1">Ngày làm việc</label>
                  <input
                    type="date"
                    required
                    value={manualForm.workDate}
                    onChange={(e) => setManualForm(prev => ({ ...prev, workDate: e.target.value }))}
                    className="w-full p-2 bg-white border border-primary-100 focus:outline-primary-200"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-sage-500 mb-1">Ca trực</label>
                  <select
                    value={manualForm.time}
                    onChange={(e) => setManualForm(prev => ({ ...prev, time: e.target.value }))}
                    className="w-full p-2 bg-white border border-primary-100 focus:outline-primary-200"
                  >
                    <option value="Ca Sáng (06:00 - 14:00)">Ca Sáng (06:00 - 14:00)</option>
                    <option value="Ca Chiều (14:00 - 22:00)">Ca Chiều (14:00 - 22:00)</option>
                    <option value="Ca Đêm (22:00 - 06:00)">Ca Đêm (22:00 - 06:00)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-sage-500 mb-1">Bộ phận</label>
                  <select
                    value={manualForm.department}
                    onChange={(e) => setManualForm(prev => ({ ...prev, department: e.target.value }))}
                    className="w-full p-2 bg-white border border-primary-100 focus:outline-primary-200"
                  >
                    <option value="Lễ tân">Lễ tân</option>
                    <option value="Spa">Spa</option>
                    <option value="Nhà bếp">Nhà bếp</option>
                    <option value="Kỹ thuật">Kỹ thuật</option>
                    <option value="Dọn phòng">Dọn phòng</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-sage-500 mb-1">Vai trò</label>
                  <input
                    type="text"
                    required
                    value={manualForm.role}
                    onChange={(e) => setManualForm(prev => ({ ...prev, role: e.target.value }))}
                    className="w-full p-2 bg-white border border-primary-100 focus:outline-primary-200"
                  />
                </div>
              </div>

              <div className="pt-3 flex space-x-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowManualModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold uppercase cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submittingManual}
                  className="px-4 py-2 bg-primary-800 hover:bg-primary-900 text-white font-bold uppercase cursor-pointer disabled:opacity-50"
                >
                  {submittingManual ? "Đang thêm..." : "Lưu ca trực"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
