// ------------------------------
// 🔥 API BASE URL (FINAL & CORRECT)
// ------------------------------
export const API_BASE_URL = "http://localhost:5000/api";

// ------------------------------
// Request config
// ------------------------------
interface RequestConfig extends RequestInit {
  timeout?: number;
}

// ------------------------------
// Custom fetch wrapper
// ------------------------------
export class ApiError extends Error {
  constructor(
    public message: string,
    public status: number,
    public data?: any,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const apiRequest = async <T>(
  endpoint: string,
  config: RequestConfig = {},
): Promise<T> => {
  const { timeout = 10000, ...fetchConfig } = config;

  const user = localStorage.getItem("user");
  const token = user ? JSON.parse(user).token : null;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  const url = `${API_BASE_URL}${endpoint}`;

  const headers = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...fetchConfig.headers,
  };

  try {
    const response = await fetch(url, {
      ...fetchConfig,
      headers,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new ApiError(err.message || response.statusText, response.status);
    }

    if (
      response.headers.get("content-type")?.includes("application/json")
    ) {
      return await response.json();
    }

    return {} as T;
  } catch (error) {
    clearTimeout(timeoutId);

    if (error instanceof Error && error.name === "AbortError") {
      throw new ApiError("Request timeout", 408);
    }
    throw error;
  }
};

// ------------------------------
// Generic API
// ------------------------------
export const api = {
  get: <T>(endpoint: string, config?: RequestConfig) =>
    apiRequest<T>(endpoint, { ...config, method: "GET" }),

  post: <T>(endpoint: string, data?: any, config?: RequestConfig) =>
    apiRequest<T>(endpoint, {
      ...config,
      method: "POST",
      body: JSON.stringify(data),
    }),

  put: <T>(endpoint: string, data?: any, config?: RequestConfig) =>
    apiRequest<T>(endpoint, {
      ...config,
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: <T>(endpoint: string, config?: RequestConfig) =>
    apiRequest<T>(endpoint, { ...config, method: "DELETE" }),
};
