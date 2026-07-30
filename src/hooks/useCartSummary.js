import { useContext } from "react";
import { StoreContext } from "../context/StoreContext";
import { calculateCartTotal } from "../util/CartUtil";

// Cart items currently in the cart plus their price breakdown.
export const useCartSummary = () => {
  const { foodList, quantities } = useContext(StoreContext);
  const cartItems = foodList.filter((food) => quantities[food.id] > 0);
  return { cartItems, quantities, ...calculateCartTotal(cartItems, quantities) };
};
