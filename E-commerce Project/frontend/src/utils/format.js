import { API_ORIGIN } from "../api/api";

// Change the currency code here (e.g. "PKR", "EUR") if you need to.
const CURRENCY = "USD";

export const formatPrice = (value) =>
  Number(value || 0).toLocaleString("en-US", {
    style: "currency",
    currency: CURRENCY,
  });

// Django may return "/media/x.jpg" or a full URL. Make both work.
export const getImageUrl = (image) => {
  if (!image) return null;
  if (image.startsWith("http")) return image;
  return `${API_ORIGIN}${image.startsWith("/") ? "" : "/"}${image}`;
};
