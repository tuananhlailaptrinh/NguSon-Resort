export const computeAllergenFlags = (menuList, consentVal, allergiesStr) => {
  if (!consentVal || !allergiesStr) {
    return menuList.map((item) => ({ ...item, isAllergen: false, warningMessage: "" }));
  }
  const cleanAllergies = allergiesStr.toLowerCase();
  return menuList.map((item) => {
    let isAllergen = false;
    let warningMessage = "";
    const content = `${item.dishName} ${item.description} ${item.dietaryTags}`.toLowerCase();

    const words = cleanAllergies.split(/[,;\s()]+/);
    for (const word of words) {
      if (word.length >= 2 && content.includes(word)) {
        isAllergen = true;
        let allergenLabel = word;
        if (word.includes("đậu") || word.includes("lạc") || word.includes("peanut")) {
          allergenLabel = "Peanut (Đậu phộng)";
        } else if (word.includes("hải sản") || word.includes("tôm") || word.includes("seafood") || word.includes("shrimp")) {
          allergenLabel = "Seafood (Hải sản)";
        }
        warningMessage = `Chứa thành phần gây dị ứng: ${allergenLabel}`;
        break;
      }
    }
    return { ...item, isAllergen, warningMessage };
  });
};

export const getAllergenName = (dish) => {
  const tags = (dish.dietaryTags || "").toLowerCase();
  const name = (dish.dishName || "").toLowerCase();
  const desc = (dish.description || "").toLowerCase();
  if (tags.includes("peanut") || name.includes("đậu phộng") || desc.includes("đậu phộng")) {
    return "peanuts";
  }
  if (tags.includes("seafood") || tags.includes("tôm") || name.includes("tôm") || desc.includes("tôm") || name.includes("shrimp") || desc.includes("shrimp")) {
    return "seafood";
  }
  return "allergens";
};

export const getFoodImage = (dish) => {
  const name = (dish.dishName || "").toLowerCase();
  if (name.includes("avocado") || name.includes("bơ") || name.includes("salad")) {
    return "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80";
  }
  if (name.includes("chicken") || name.includes("gà") || name.includes("soup") || name.includes("súp") || name.includes("canh")) {
    return "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=600&q=80";
  }
  if (name.includes("juice") || name.includes("nước ép") || name.includes("nước uống") || name.includes("uống")) {
    return "https://images.unsplash.com/photo-1610970881699-44a5587caa90?auto=format&fit=crop&w=600&q=80";
  }
  if (name.includes("nấm") || name.includes("mushroom") || name.includes("nướng")) {
    return "https://images.unsplash.com/photo-1599021456807-25db0f974333?auto=format&fit=crop&w=600&q=80";
  }
  if (name.includes("tôm") || name.includes("shrimp") || name.includes("hải sản") || name.includes("seafood")) {
    return "https://images.unsplash.com/photo-1559737607-3578909a3636?auto=format&fit=crop&w=600&q=80";
  }
  return "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=600&q=80";
};

export const formatDateDisplay = (dateStr) => {
  if (!dateStr) return "";
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  } catch (e) {
    return dateStr;
  }
};
