import axios from "axios";
import { authConfig, endpoint, request } from "../../util/apiRequest";

const ORDER_URL = endpoint("/orders");

export const fetchOrders = (token) =>
  request("Fetching orders", async () => (await axios.get(ORDER_URL, authConfig(token))).data);

export const createOrder = (orderData, token) =>
  request("Creating order", () =>
    axios.post(`${ORDER_URL}/create`, orderData, authConfig(token))
  );

export const verifyOrderPayment = (payment, token) =>
  request("Verifying payment", () =>
    axios.post(`${ORDER_URL}/verify`, payment, authConfig(token))
  );

export const deleteOrder = (orderId, token) =>
  request("Deleting order", () => axios.delete(`${ORDER_URL}/${orderId}`, authConfig(token)));
