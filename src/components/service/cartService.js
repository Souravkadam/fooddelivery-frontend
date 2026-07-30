import axios from "axios";
import { authConfig, endpoint, request } from "../../util/apiRequest";

const CART_URL = endpoint("/cart");

export const addToCart = (foodId, token) =>
  request("Adding to cart", async () =>
    (await axios.post(CART_URL, { foodId }, authConfig(token))).data
  );

export const removeQtyFromCart = (foodId, token) =>
  request("Removing from cart", async () =>
    (await axios.post(`${CART_URL}/remove`, { foodId }, authConfig(token))).data
  );

// Backend returns { id, userId, items: {...} }; items is null for a brand new cart.
export const getCartData = (token) =>
  request("Fetching cart", async () =>
    (await axios.get(CART_URL, authConfig(token))).data.items ?? {}
  );

export const clearCart = (token) =>
  request("Clearing cart", async () => (await axios.delete(CART_URL, authConfig(token))).data);
