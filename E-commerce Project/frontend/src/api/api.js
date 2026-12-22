import axios from "axios";

// Base URL of your Django API (set in .env as VITE_API_URL)
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

// "http://127.0.0.1:8000" - used to build full image URLs
export const API_ORIGIN = API_URL.replace(/\/api\/?$/, "");

// ---- Auth endpoints: change these if your backend uses different paths ----
const LOGIN_PATH = "/token/"; // SimpleJWT default, expects {username, password}
const REGISTER_PATH = "/register/"; // expects {username, email, password}

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

// DRF returns a plain array, or {results: [...]} when pagination is on.
const toList = (data) => (Array.isArray(data) ? data : data.results || []);

export const getProducts = async () => {
  const response = await api.get("/products/");
  return toList(response.data);
};

export const getProductById = async (id) => {
  const response = await api.get(`/products/${id}/`);
  return response.data;
};

export const loginUser = async (username, password) => {
  const response = await api.post(LOGIN_PATH, { username, password });
  return response.data; // { access, refresh }
};

export const registerUser = async (username, email, password) => {
  const response = await api.post(REGISTER_PATH, { username, email, password });
  return response.data;
};

// Turns a DRF error response into one readable sentence.
export const getErrorMessage = (err, fallback = "Something went wrong. Please try again.") => {
  const data = err?.response?.data;
  if (!data) return err?.request ? "Cannot reach the server. Is Django running?" : fallback;
  if (typeof data === "string") return fallback;
  if (data.detail) return data.detail;
  const first = Object.entries(data)[0];
  if (first) {
    const [field, msg] = first;
    return `${field}: ${Array.isArray(msg) ? msg[0] : msg}`;
  }
  return fallback;
};

export default api;
