import { API_BASE_URL } from "./contants";

export const authHeader = (token) => ({ Authorization: `Bearer ${token}` });

export const authConfig = (token) => ({ headers: authHeader(token) });

export const endpoint = (path) => `${API_BASE_URL}${path}`;

export const request = async (action, call) => {
  try {
    return await call();
  } catch (error) {
    console.error(`${action} failed:`, error.response?.data || error.message || error);
    throw error;
  }
};
