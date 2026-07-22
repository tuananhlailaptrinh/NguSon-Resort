import React, { useState, useRef, useEffect } from "react";
import { Camera, Upload, X, Check, RefreshCw, AlertCircle, FileText } from "lucide-react";

/**
 * DocumentUploadControl Component.
 * Supports document type selection (CCCD vs PASSPORT).
 * Renders 2 photo slots for CCCD (Front + Back) or 1 photo slot for PASSPORT (Front).
 * Features webcam live capture modal with permission error handling/fallback,
 * file browser selection, and visual previews.
 */
export default function DocumentUploadControl({
  title = "Ảnh Giấy Tờ Tùy Thân",
  documentType = "CCCD",
  onDocumentTypeChange,
  frontFile,
  backFile,
  onFrontChange,
  onBackChange,
  disabled = false
}) {
  const [activeSide, setActiveSide] = useState(null); // 'front' | 'back'
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [stream, setStream] = useState(null);
  const [capturedDataUrl, setCapturedDataUrl] = useState(null);

  const videoRef = useRef(null);

  // Previews
  const frontPreview = frontFile ? (typeof frontFile === "string" ? frontFile : URL.createObjectURL(frontFile)) : null;
  const backPreview = backFile ? (typeof backFile === "string" ? backFile : URL.createObjectURL(backFile)) : null;

  // Stop camera stream on unmount or modal close
  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stream]);

  // Open Webcam Modal
  const handleOpenCamera = async (side) => {
    setActiveSide(side);
    setCapturedDataUrl(null);
    setCameraError(null);
    setShowCameraModal(true);

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "environment" }
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Camera access error:", err);
      setCameraError("Không thể kết nối đến Máy ảnh/Webcam (Bị chặn quyền hoặc thiết bị đang được sử dụng). Vui lòng sử dụng tính năng 'Chọn ảnh từ máy'.");
    }
  };

  // Attach stream when video element binds
  useEffect(() => {
    if (showCameraModal && stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [showCameraModal, stream]);

  // Snap photo from canvas
  const handleCapturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    setCapturedDataUrl(dataUrl);
  };

  // Save captured photo as File Blob
  const handleConfirmCapturedPhoto = () => {
    if (!capturedDataUrl) return;

    // Convert base64 dataUrl to File object
    fetch(capturedDataUrl)
      .then((res) => res.blob())
      .then((blob) => {
        const filename = `${documentType.toLowerCase()}_${activeSide}_${Date.now()}.jpg`;
        const file = new File([blob], filename, { type: "image/jpeg" });
        if (activeSide === "front") {
          onFrontChange(file);
        } else {
          onBackChange(file);
        }
        handleCloseCameraModal();
      })
      .catch((err) => {
        console.error("Error converting captured image:", err);
      });
  };

  const handleCloseCameraModal = () => {
    stopCamera();
    setShowCameraModal(false);
    setCapturedDataUrl(null);
    setActiveSide(null);
  };

  // Handle File Input Selection
  const handleFileSelect = (side, event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    if (!file.type.match(/^image\/(jpeg|png|webp|jpg)$/i)) {
      alert("Vui lòng chọn định dạng file ảnh hợp lệ (JPG, PNG, WEBP).");
      return;
    }

    if (side === "front") {
      onFrontChange(file);
    } else {
      onBackChange(file);
    }
  };

  return (
    <div className="bg-amber-50/40 border border-amber-200/60 rounded-xl p-4 space-y-4">
      {/* Header & Document Type Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200/50 pb-3">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-amber-700" />
          <span className="font-semibold text-gray-800 text-sm">{title}</span>
        </div>

        {onDocumentTypeChange && (
          <div className="flex items-center bg-white border border-gray-300 rounded-lg p-0.5 shadow-sm">
            <button
              type="button"
              disabled={disabled}
              onClick={() => onDocumentTypeChange("CCCD")}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                documentType === "CCCD"
                  ? "bg-amber-600 text-white shadow-xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              CCCD (2 Mặt)
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onDocumentTypeChange("PASSPORT")}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                documentType === "PASSPORT"
                  ? "bg-amber-600 text-white shadow-xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Hộ Chiếu (Passport)
            </button>
          </div>
        )}
      </div>

      {/* Photo Slots */}
      <div className={`grid gap-4 ${documentType === "CCCD" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}>
        {/* Front Slot */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-gray-700">
            {documentType === "CCCD" ? "Mặt Trước CCCD *" : "Trang Thông Tin Hộ Chiếu *"}
          </label>

          <div className="relative border-2 border-dashed border-gray-300 rounded-xl p-2 min-h-[140px] flex flex-col items-center justify-center bg-white hover:border-amber-400 transition-colors group">
            {frontPreview ? (
              <div className="relative w-full h-32 rounded-lg overflow-hidden group">
                <img
                  src={frontPreview}
                  alt="Mặt trước"
                  className="w-full h-full object-cover"
                />
                {!disabled && (
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenCamera("front")}
                      className="p-2 bg-white/90 text-amber-700 rounded-full hover:bg-white transition-transform hover:scale-105"
                      title="Chụp lại bằng Webcam"
                    >
                      <Camera className="w-4 h-4" />
                    </button>
                    <label
                      className="p-2 bg-white/90 text-amber-700 rounded-full hover:bg-white transition-transform hover:scale-105 cursor-pointer"
                      title="Chọn tệp khác từ máy"
                    >
                      <Upload className="w-4 h-4" />
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => handleFileSelect("front", e)}
                      />
                    </label>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center p-3 space-y-2">
                <div className="flex justify-center gap-2">
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => handleOpenCamera("front")}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium rounded-lg shadow-xs transition-colors"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    Chụp ảnh
                  </button>
                  <label
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium rounded-lg transition-colors ${
                      disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5 text-gray-500" />
                    Chọn tệp
                    <input
                      type="file"
                      disabled={disabled}
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => handleFileSelect("front", e)}
                    />
                  </label>
                </div>
                <p className="text-[11px] text-gray-500">Chụp qua Webcam hoặc tải file từ máy</p>
              </div>
            )}
          </div>
        </div>

        {/* Back Slot (Only for CCCD) */}
        {documentType === "CCCD" && (
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-gray-700">Mặt Sau CCCD *</label>

            <div className="relative border-2 border-dashed border-gray-300 rounded-xl p-2 min-h-[140px] flex flex-col items-center justify-center bg-white hover:border-amber-400 transition-colors group">
              {backPreview ? (
                <div className="relative w-full h-32 rounded-lg overflow-hidden group">
                  <img
                    src={backPreview}
                    alt="Mặt sau"
                    className="w-full h-full object-cover"
                  />
                  {!disabled && (
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenCamera("back")}
                        className="p-2 bg-white/90 text-amber-700 rounded-full hover:bg-white transition-transform hover:scale-105"
                        title="Chụp lại bằng Webcam"
                      >
                        <Camera className="w-4 h-4" />
                      </button>
                      <label
                        className="p-2 bg-white/90 text-amber-700 rounded-full hover:bg-white transition-transform hover:scale-105 cursor-pointer"
                        title="Chọn tệp khác từ máy"
                      >
                        <Upload className="w-4 h-4" />
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => handleFileSelect("back", e)}
                        />
                      </label>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center p-3 space-y-2">
                  <div className="flex justify-center gap-2">
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => handleOpenCamera("back")}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium rounded-lg shadow-xs transition-colors"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      Chụp ảnh
                    </button>
                    <label
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium rounded-lg transition-colors ${
                        disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
                      }`}
                    >
                      <Upload className="w-3.5 h-3.5 text-gray-500" />
                      Chọn tệp
                      <input
                        type="file"
                        disabled={disabled}
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => handleFileSelect("back", e)}
                      />
                    </label>
                  </div>
                  <p className="text-[11px] text-gray-500">Chụp qua Webcam hoặc tải file từ máy</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* WEBCAM CAPTURE MODAL */}
      {showCameraModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl space-y-4 p-5 relative border border-gray-100">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-semibold text-gray-800 flex items-center gap-2 text-sm">
                <Camera className="w-4 h-4 text-amber-600" />
                Chụp ảnh {documentType} - {activeSide === "front" ? "Mặt trước" : "Mặt sau"}
              </h3>
              <button
                type="button"
                onClick={handleCloseCameraModal}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Camera View / Preview Container */}
            <div className="relative bg-gray-900 rounded-xl overflow-hidden min-h-[260px] flex items-center justify-center">
              {cameraError ? (
                <div className="p-6 text-center text-red-400 space-y-3">
                  <AlertCircle className="w-8 h-8 mx-auto text-red-400" />
                  <p className="text-xs">{cameraError}</p>
                </div>
              ) : capturedDataUrl ? (
                <img
                  src={capturedDataUrl}
                  alt="Ảnh đã chụp"
                  className="w-full max-h-[320px] object-contain"
                />
              ) : (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full max-h-[320px] object-cover"
                />
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleCloseCameraModal}
                className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Hủy bỏ
              </button>

              {!cameraError && (
                <>
                  {capturedDataUrl ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setCapturedDataUrl(null)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-lg transition-colors"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Chụp lại
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmCapturedPhoto}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Dùng ảnh này
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCapturePhoto}
                      className="inline-flex items-center gap-1.5 px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
                    >
                      <Camera className="w-4 h-4" />
                      Chụp ảnh
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
