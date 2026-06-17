import React, { useState, useEffect } from "react";
import { useNavigate, Link, useLocation, useSearchParams } from "react-router-dom";
import { ArrowLeft, Compass, Loader2 } from "lucide-react";
import { radius } from "../styles/designSystem";
import { bookingApi, masterDataApi, medicalApi, userApi } from "../services/api";

// Constants & Data
import { MOCK_VILLAS_LIST, SERVICES_LIST, PACKAGE_MENU_ITEMS, MOCK_PACKAGES_LIST } from "../data/bookingData";
import { formatCurrency } from "../utils/bookingUtils";

// Components
import BookingSteps from "../components/booking/BookingSteps";
import BookingSummary from "../components/booking/BookingSummary";
import SuccessState from "../components/booking/SuccessState";
import Step1GuestInfo from "../components/booking/Step1GuestInfo";
import Step2HealthProfile from "../components/booking/Step2HealthProfile";
import Step3VillaServices from "../components/booking/Step3VillaServices";
import Step4MealSelection from "../components/booking/Step4MealSelection";
import Step5Review from "../components/booking/Step5Review";
import Step6Payment from "../components/booking/Step6Payment";
import QrCode from "../components/booking/QrCode";

export default function BookingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const packageIdParam = searchParams.get("packageId");

  // Wizard Step State
  const [step, setStep] = useState(1);

  // Retreat package from URL (UC07)
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [bookingError, setBookingError] = useState(null);

  // Status Trackers
  const [bookingStatus, setBookingStatus] = useState("DRAFT");
  const [paymentStatus, setPaymentStatus] = useState("UNPAID");

  // Step 1: Guest Information
  const [guestInfo, setGuestInfo] = useState({
    fullName: localStorage.getItem("userFullName") || sessionStorage.getItem("userFullName") || "",
    phone: "",
    email: "",
    checkInDate: new Date(Date.now() + 86400000).toISOString().split("T")[0],
    checkOutDate: new Date(Date.now() + 259200000).toISOString().split("T")[0],
    guestsCount: 2,
    healthNote: "",
    specialRequest: "",
  });

  const [formErrors, setFormErrors] = useState({});

  // Step 2: Health Profile
  const [selectedAllergies, setSelectedAllergies] = useState([]);
  const [otherAllergy, setOtherAllergy] = useState("");
  const [dietaryPreference, setDietaryPreference] = useState("omnivore");
  const [physicalCondition, setPhysicalCondition] = useState("");
  const [consentDataProcessing, setConsentDataProcessing] = useState(false);
  const [consentSharing, setConsentSharing] = useState(false);

  // Step 3: Selected Room & Services
  const [villasList] = useState(MOCK_VILLAS_LIST);
  const [selectedVillaId, setSelectedVillaId] = useState(null);
  const [selectedServiceIds, setSelectedServiceIds] = useState([]);

  // Step 4: Meal Selections
  const [mealSelections, setMealSelections] = useState({});
  const [selectedMealDate, setSelectedMealDate] = useState("");
  const [mealBookingDays, setMealBookingDays] = useState([]);

  // Common UI State
  const [copiedField, setCopiedField] = useState(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);

  // Package & Duration Logic
  const [nightsCount, setNightsCount] = useState(2);
  const [packageDuration, setPackageDuration] = useState(3);
  const [packagesList, setPackagesList] = useState(MOCK_PACKAGES_LIST);
  const [selectedPackageId, setSelectedPackageId] = useState(
    packageIdParam ? Number(packageIdParam) : (location.state?.selectedPackage || null)
  );

  // Load existing profile & health info if logged in
  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) return;

    const loadProfileAndHealth = async () => {
      try {
        // Fetch User Info to pre-fill Step 1
        const userProfile = await userApi.getProfile();
        if (userProfile) {
          setGuestInfo(prev => ({
            ...prev,
            fullName: userProfile.fullName || prev.fullName,
            phone: userProfile.phone || prev.phone,
            email: userProfile.email || prev.email,
          }));
        }

        // Fetch Health Profile to pre-fill Step 2
        const healthProfile = await medicalApi.getMyProfile();
        if (healthProfile && healthProfile.explicitConsentSigned) {
          setConsentDataProcessing(true);
          setConsentSharing(true);
          
          if (healthProfile.foodAllergies) {
            try {
              const parsed = JSON.parse(healthProfile.foodAllergies);
              setSelectedAllergies(parsed.selected || []);
              setOtherAllergy(parsed.other || "");
              setDietaryPreference(parsed.diet || "omnivore");
            } catch {
              setSelectedAllergies([]);
              setOtherAllergy(healthProfile.foodAllergies || "");
              setDietaryPreference("omnivore");
            }
          }
          if (healthProfile.physicalCondition) {
            setPhysicalCondition(healthProfile.physicalCondition);
          }
        }
      } catch (err) {
        console.error("Failed to load user or health profile:", err);
      }
    };

    loadProfileAndHealth();
  }, []);

  // Initial Data Fetch & Pre-selection
  useEffect(() => {
    masterDataApi.getRetreatPackages()
      .then((data) => {
        if (data && Array.isArray(data) && data.length > 0) {
          const normalizedApiData = data.map(p => ({
            ...p,
            packageId: Number(p.packageId || p.id),
            name: p.name || p.packageName,
            durationDays: Number(p.durationDays || (p.duration ? parseInt(p.duration) : 3))
          }));

          setPackagesList(prev => {
            const apiNames = normalizedApiData.map(p => (p.name || "").toLowerCase());
            const filteredMock = MOCK_PACKAGES_LIST.filter(p => !apiNames.includes(p.name.toLowerCase()));
            const combined = [...normalizedApiData, ...filteredMock];
            
            const effectivePkgId = packageIdParam ? Number(packageIdParam) : (location.state?.selectedPackage ? Number(location.state.selectedPackage) : null);
            
            if (effectivePkgId) {
              const found = combined.find(p => p.packageId === effectivePkgId);
              if (found) {
                setPackageDuration(found.durationDays);
                setSelectedPackageId(found.packageId);
                setSelectedPackage(found);
              }
            }
            return combined;
          });
        }
      })
      .catch(err => console.error("Failed to load retreat packages:", err));
  }, [location.state, packageIdParam]);

  // Sync Check-out Date when Check-in or Duration changes
  useEffect(() => {
    if (!guestInfo.checkInDate) return;
    const checkIn = new Date(guestInfo.checkInDate);
    if (isNaN(checkIn.getTime())) return;

    const nights = Math.max(1, packageDuration - 1);
    const checkOut = new Date(checkIn);
    checkOut.setDate(checkOut.getDate() + nights);

    setNightsCount(nights);
    setGuestInfo((prev) => ({ ...prev, checkOutDate: checkOut.toISOString().split("T")[0] }));
  }, [guestInfo.checkInDate, packageDuration]);

  // Sync Meal Booking Days
  useEffect(() => {
    if (!guestInfo.checkInDate || !guestInfo.checkOutDate) return;
    const checkIn = new Date(guestInfo.checkInDate);
    const checkOut = new Date(guestInfo.checkOutDate);
    if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime())) return;

    if (checkOut > checkIn) {
      const days = [];
      let curr = new Date(checkIn);
      while (curr < checkOut) {
        days.push(curr.toISOString().split("T")[0]);
        curr.setDate(curr.getDate() + 1);
      }
      setMealBookingDays(days);
      if (days.length > 0 && !selectedMealDate) setSelectedMealDate(days[0]);
    }
  }, [guestInfo.checkInDate, guestInfo.checkOutDate, selectedMealDate]);

  // Validations
  const validateStep1 = () => {
    const errors = {};
    if (!guestInfo.fullName.trim()) errors.fullName = "Vui lòng nhập họ và tên.";
    if (!guestInfo.phone.trim()) errors.phone = "Vui lòng nhập số điện thoại.";
    else if (!/^[0-9+-\s]{9,12}$/.test(guestInfo.phone)) errors.phone = "Số điện thoại không hợp lệ.";
    
    // Email is optional for logged in, required for guest if not logged in
    const isLoggedIn = !!(localStorage.getItem("token") || sessionStorage.getItem("token"));
    if (!isLoggedIn && !guestInfo.email.trim()) errors.email = "Vui lòng nhập địa chỉ email.";
    else if (guestInfo.email.trim() && !/\S+@\S+\.\S+/.test(guestInfo.email)) errors.email = "Địa chỉ email không hợp lệ.";

    if (!selectedPackageId) errors.selectedPackageId = "Vui lòng chọn một gói dịch vụ nghỉ dưỡng.";

    const checkIn = new Date(guestInfo.checkInDate);
    const checkOut = new Date(guestInfo.checkOutDate);
    if (isNaN(checkIn.getTime())) errors.checkInDate = "Ngày nhận phòng không hợp lệ.";
    if (isNaN(checkOut.getTime())) errors.checkOutDate = "Ngày trả phòng không hợp lệ.";
    else if (checkOut <= checkIn) errors.checkOutDate = "Ngày trả phòng phải sau ngày nhận phòng.";

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep2 = () => {
    if (!consentDataProcessing || !consentSharing) {
      setFormErrors({ consent: "Vui lòng xác nhận đồng ý bảo mật dữ liệu y tế để tiếp tục." });
      return false;
    }
    setFormErrors({});
    return true;
  };

  // Handlers
  const handleNextStep = async () => {
    if (step === 1 && !validateStep1()) return;
    if (step === 2) {
      if (!validateStep2()) return;
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      if (token) {
        try {
          const foodAllergiesJson = JSON.stringify({
            selected: selectedAllergies,
            other: otherAllergy,
            diet: dietaryPreference,
          });
          await medicalApi.saveMyProfile(
            physicalCondition,
            foodAllergiesJson,
            true // explicitConsentSigned
          );
        } catch (err) {
          console.error("Failed to save health profile to backend:", err);
        }
      }
    }
    if (step < 6) setStep(step + 1);
  };

  const handlePrevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const toggleAllergy = (key) => {
    setSelectedAllergies((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleToggleService = (srvId) => {
    setSelectedServiceIds((prev) =>
      prev.includes(srvId) ? prev.filter((id) => id !== srvId) : [...prev, srvId]
    );
  };

  const updateMealQty = (date, period, foodId, change) => {
    setMealSelections((prev) => {
      const dateSel = prev[date] || {};
      const periodSel = dateSel[period] || {};
      const currentQty = periodSel[foodId] || 0;
      const newQty = Math.max(0, currentQty + change);
      const nextPeriodSel = { ...periodSel };
      if (newQty === 0) delete nextPeriodSel[foodId];
      else nextPeriodSel[foodId] = newQty;
      return { ...prev, [date]: { ...dateSel, [period]: nextPeriodSel } };
    });
  };

  const handleConfirmBooking = async () => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    setIsConfirming(true);
    setBookingError(null);

    try {
      const selectedVilla = villasList.find((v) => v.id === selectedVillaId);
      const roomId = selectedVilla?.roomId || 2; // Default to room 2 if not selected

      if (token) {
        // Authenticated flow (Module 2)
        const dto = {
          packageId: selectedPackageId,
          roomId: roomId,
          checkInDate: guestInfo.checkInDate,
          checkOutDate: guestInfo.checkOutDate,
          checkInDateTime: `${guestInfo.checkInDate}T14:00:00`,
          checkOutDateTime: `${guestInfo.checkOutDate}T12:00:00`,
        };

        const response = await bookingApi.createBooking(dto);
        navigate(`/payment?invoiceId=${response.invoiceId}`);
      } else {
        // Guest flow (Legacy/Module 5 fallback)
        const servicesPayload = selectedServiceIds.map(srvId => {
          const serviceInfo = SERVICES_LIST.find(s => s.id === srvId);
          let qty = 1;
          if (serviceInfo && (serviceInfo.type === "per-guest" || serviceInfo.type === "per-guest-per-night")) {
            qty = parseInt(guestInfo.guestsCount, 10) || 1;
          }
          return { serviceId: srvId, quantity: qty };
        });

        const payload = {
          fullName: guestInfo.fullName,
          email: guestInfo.email,
          phone: guestInfo.phone,
          checkInDate: guestInfo.checkInDate,
          checkOutDate: guestInfo.checkOutDate,
          guestsCount: guestInfo.guestsCount,
          roomId: roomId,
          roomTypeId: roomId === 2 ? 1 : (roomId === 3 ? 2 : 1),
          packageId: selectedPackageId,
          services: servicesPayload,
          allergies: selectedAllergies.join(", ") + (otherAllergy ? ", " + otherAllergy : ""),
          explicitConsentSigned: consentDataProcessing && consentSharing,
          mealSelections: mealSelections
        };

        await bookingApi.createLegacyBooking(payload);
        setStep(6);
      }
    } catch (err) {
      console.error("Failed to create booking:", err);
      setBookingError(err.message || "Đã xảy ra lỗi khi tạo đơn đặt phòng.");
      // Fallback for demo purposes if backend fails
      if (!token) setStep(6);
    } finally {
      setIsConfirming(false);
    }
  };

  const handleVerifyPayment = () => {
    setIsVerifyingPayment(true);
    setTimeout(() => {
      setBookingStatus("CONFIRMED");
      setPaymentStatus("PAID");
      setIsVerifyingPayment(false);
    }, 2000);
  };

  const handleCopyText = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // Computations
  const selectedVilla = villasList.find((v) => v.id === selectedVillaId);
  const villaTotal = selectedVilla ? (selectedVilla.price || 0) * nightsCount : 0;
  
  const selectedServices = SERVICES_LIST.filter((s) => selectedServiceIds.includes(s.id));
  let servicesTotal = 0;
  selectedServices.forEach((s) => {
    if (s.type === "per-guest") servicesTotal += s.price * guestInfo.guestsCount;
    else if (s.type === "per-guest-per-night") servicesTotal += s.price * guestInfo.guestsCount * nightsCount;
    else servicesTotal += s.price;
  });

  let mealTotal = 0;
  Object.values(mealSelections).forEach((dateObj) => {
    Object.values(dateObj).forEach((periodObj) => {
      Object.entries(periodObj).forEach(([foodId, qty]) => {
        const dish = PACKAGE_MENU_ITEMS.find((m) => m.foodId === Number(foodId));
        if (dish) {
          if (dish.isPackageIncluded) {
            if (qty > 1) mealTotal += dish.price * (qty - 1);
          } else {
            mealTotal += dish.price * qty;
          }
        }
      });
    });
  });

  const totalAmount = villaTotal + servicesTotal + mealTotal;
  const depositAmount = Math.floor(totalAmount * 0.3);
  const remainingAmount = totalAmount - depositAmount;

  return (
    <div className="bg-[#fafbfa] min-h-screen pt-28 pb-20 font-sans text-sage-950">
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        {/* Breadcrumbs */}
        <div className="mb-8 flex items-center justify-between">
          <Link to="/" className="text-sage-500 hover:text-primary-800 flex items-center text-xs font-bold uppercase tracking-widest transition-colors">
            <ArrowLeft className="mr-2 h-4 w-4" /> Về trang chủ
          </Link>
          <div className="flex items-center space-x-2 text-[10px] uppercase tracking-[0.2em] font-bold text-sage-400">
            <Compass className="h-3 w-3" />
            <span>Resort</span>
            <span className="opacity-30">/</span>
            <span className="text-primary-800">Đặt lịch nghỉ dưỡng</span>
          </div>
        </div>

        {/* Steps Progress Bar */}
        {bookingStatus !== "CONFIRMED" && <BookingSteps step={step} />}

        {bookingError && (
          <div className="mb-6 p-4 bg-red-50 text-red-700 text-sm border border-red-100 rounded-lg">
            {bookingError}
          </div>
        )}

        {/* Main Content */}
        {bookingStatus === "CONFIRMED" ? (
          <SuccessState 
            guestInfo={guestInfo}
            nightsCount={nightsCount}
            selectedVilla={selectedVilla}
            selectedServices={selectedServices}
            totalAmount={totalAmount}
            depositAmount={depositAmount}
            remainingAmount={remainingAmount}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className={`lg:col-span-8 bg-white border border-primary-100 p-6 sm:p-8 shadow-xs ${radius.card}`}>
              {step === 1 && (
                <Step1GuestInfo 
                  guestInfo={guestInfo} setGuestInfo={setGuestInfo}
                  formErrors={formErrors} setFormErrors={setFormErrors}
                  selectedPackageId={selectedPackageId} setSelectedPackageId={setSelectedPackageId}
                  packagesList={packagesList} setPackageDuration={setPackageDuration}
                  handleNextStep={handleNextStep}
                />
              )}
              {step === 2 && (
                <Step2HealthProfile 
                  formErrors={formErrors}
                  dietaryPreference={dietaryPreference} setDietaryPreference={setDietaryPreference}
                  selectedAllergies={selectedAllergies} toggleAllergy={toggleAllergy}
                  otherAllergy={otherAllergy} setOtherAllergy={setOtherAllergy}
                  physicalCondition={physicalCondition} setPhysicalCondition={setPhysicalCondition}
                  consentDataProcessing={consentDataProcessing} setConsentDataProcessing={setConsentDataProcessing}
                  consentSharing={consentSharing} setConsentSharing={setConsentSharing}
                  handlePrevStep={handlePrevStep} handleNextStep={handleNextStep}
                />
              )}
              {step === 3 && (
                <Step3VillaServices 
                  villasList={villasList}
                  selectedVillaId={selectedVillaId} setSelectedVillaId={setSelectedVillaId}
                  servicesList={SERVICES_LIST}
                  selectedServiceIds={selectedServiceIds}
                  handleToggleService={handleToggleService}
                  handlePrevStep={handlePrevStep} handleNextStep={handleNextStep}
                />
              )}
              {step === 4 && (
                <Step4MealSelection 
                  mealBookingDays={mealBookingDays}
                  selectedMealDate={selectedMealDate} setSelectedMealDate={setSelectedMealDate}
                  consentDataProcessing={consentDataProcessing} consentSharing={consentSharing}
                  packageMenuItems={PACKAGE_MENU_ITEMS}
                  mealSelections={mealSelections}
                  guestInfo={guestInfo}
                  selectedAllergies={selectedAllergies} otherAllergy={otherAllergy}
                  updateMealQty={updateMealQty} mealTotal={mealTotal}
                  handlePrevStep={handlePrevStep} handleNextStep={handleNextStep}
                />
              )}
              {step === 5 && (
                <Step5Review 
                  guestInfo={guestInfo} nightsCount={nightsCount}
                  dietaryPreference={dietaryPreference} selectedAllergies={selectedAllergies}
                  otherAllergy={otherAllergy} physicalCondition={physicalCondition}
                  selectedVilla={selectedVilla} villaTotal={villaTotal}
                  selectedPackageId={selectedPackageId} packagesList={packagesList}
                  packageDuration={packageDuration}
                  selectedServices={selectedServices}
                  mealSelections={mealSelections} packageMenuItems={PACKAGE_MENU_ITEMS}
                  isConfirming={isConfirming}
                  handlePrevStep={handlePrevStep} handleConfirmBooking={handleConfirmBooking}
                />
              )}
              {step === 6 && (
                <Step6Payment 
                  qrCodeSvg={<QrCode />}
                  handleCopyText={handleCopyText} copiedField={copiedField}
                  depositAmount={depositAmount} guestInfo={guestInfo}
                  isVerifyingPayment={isVerifyingPayment} handleVerifyPayment={handleVerifyPayment}
                />
              )}
            </div>

            {/* Billing Summary Sidebar */}
            <BookingSummary 
              nightsCount={nightsCount} villaTotal={villaTotal}
              mealTotal={mealTotal} selectedServices={selectedServices}
              guestInfo={guestInfo} totalAmount={totalAmount}
              depositAmount={depositAmount} remainingAmount={remainingAmount}
              bookingStatus={bookingStatus} paymentStatus={paymentStatus}
            />
          </div>
        )}
      </div>
    </div>
  );
}
