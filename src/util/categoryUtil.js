export const isSameCategory = (a, b) =>
  (a || "").toLowerCase() === (b || "").toLowerCase();

export const getFoodCategories = (foodList) => [
  ...new Set(foodList.map((food) => food.category).filter(Boolean)),
];
