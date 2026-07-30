const PLACEHOLDER_BASE = "https://placehold.co";

export const foodPlaceholder = (size, text = "Food") =>
  `${PLACEHOLDER_BASE}/${size}/ff6b35/white?text=${encodeURIComponent(text)}`;

export const handleImageError = (size, text) => (event) => {
  event.target.onerror = null;
  event.target.src = foodPlaceholder(size, text);
};
