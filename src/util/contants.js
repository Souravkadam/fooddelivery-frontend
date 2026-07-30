// Config is supplied at build time via VITE_* env vars. Never hardcode keys or
// production URLs here — everything in this bundle is public.
const readEnv = (name, devFallback = "") => {
  const value = import.meta.env[name];
  if (value) return value;
  if (import.meta.env.DEV) return devFallback;
  console.error(`[config] Missing required environment variable: ${name}`);
  return "";
};

export const RAZORPAY_KEY = readEnv("VITE_RAZORPAY_KEY");
export const API_BASE_URL = readEnv("VITE_API_BASE_URL", "http://localhost:8080/api");
