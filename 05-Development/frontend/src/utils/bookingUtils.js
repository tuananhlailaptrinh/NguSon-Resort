export const detectAllergens = (healthNote) => {
  const note = (healthNote || "").toLowerCase();
  const allergens = [];
  if (note.includes("đậu phộng") || note.includes("peanut") || note.includes("lạc")) allergens.push("peanut");
  if (note.includes("hải sản") || note.includes("seafood") || note.includes("tôm")) allergens.push("seafood");
  return allergens;
};

export const formatCurrency = (val) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(val || 0);
};

export const calculateNights = (checkInDate, checkOutDate) => {
  if (!checkInDate || !checkOutDate) return 0;
  const start = new Date(checkInDate);
  const end = new Date(checkOutDate);
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

export const getMealSelectedCount = (mealSelections) => {
  let count = 0;
  Object.values(mealSelections).forEach((dateObj) => {
    Object.values(dateObj).forEach((periodObj) => {
      Object.values(periodObj).forEach((qty) => { count += qty; });
    });
  });
  return count;
};
