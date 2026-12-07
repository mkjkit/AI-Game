
import axios from "axios";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000/api/v1";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach the stored JWT access token to authenticated requests.
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      // Public authentication endpoints must not receive a previously stored
      // access token. An expired or wrong-type JWT in this header is rejected
      // by DRF authentication before the login/refresh view is reached.
      const requestPath = (config.url || "").split("?")[0];
      const isPublicAuthEndpoint = [
        "/auth/token/",
        "/auth/token/refresh/",
        "/auth/password-reset/",
        "/auth/password-reset/confirm/",
      ].some((endpoint) => requestPath.endsWith(endpoint));

      if (!isPublicAuthEndpoint) {
        const token = sessionStorage.getItem("access_token");

        // Preserve an explicit token supplied by the caller. During login,
        // /auth/me/ is called with the freshly issued access token before it
        // is saved in sessionStorage; never replace it with an older token.
        if (!config.headers.Authorization && token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;

