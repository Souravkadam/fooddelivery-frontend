const NETWORK_MESSAGE = "Cannot reach the server. Check your connection and try again.";

export const isNetworkError = (error) =>
  !error?.response && (error?.code === "ERR_NETWORK" || error?.message === "Network Error");

export const getErrorMessage = (error, fallback = "Something went wrong. Please try again.") => {
  if (isNetworkError(error)) return NETWORK_MESSAGE;
  const data = error?.response?.data;
  if (typeof data === "string" && data.trim()) return data;
  return data?.message || data?.error || fallback;
};

export const logError = (context, error) => {
  console.error(`[${context}]`, error?.response?.data ?? error?.message ?? error);
};
