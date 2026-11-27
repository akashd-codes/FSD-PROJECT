
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5001";

export const apiRequest = async (endpoint, options = {}) => {
  const token =
    window.localStorage.getItem("codepilot_token") ||
    window.sessionStorage.getItem("codepilot_token");

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await response.json();

  if (response.status === 401) {
    window.localStorage.removeItem("codepilot_token");
    window.sessionStorage.removeItem("codepilot_token");
    window.localStorage.removeItem("codepilot_user");
    window.sessionStorage.removeItem("codepilot_user");

    window.location.href = "/login";

    throw new Error("Session expired. Please log in again.");
  }

  if (!response.ok) {
    throw new Error(data.message || "API request failed");
  }

  return data;
};
