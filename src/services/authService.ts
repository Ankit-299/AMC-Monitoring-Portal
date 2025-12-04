import { User } from "@/types";
import { api, ApiError } from "./api";

// Request types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
  role: string;
}

// ------------------------------
// Auth Service (Backend Routes EXACT)
// ------------------------------
export const authService = {
  // LOGIN
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    try {
      const response = await api.post<LoginResponse>(
        "/auth/login",
        credentials,
      );

      // store
      localStorage.setItem("token", response.token);
      localStorage.setItem("user", JSON.stringify(response.user));

      return response;
    } catch (error: any) {
      throw new Error(error.message || "Login failed");
    }
  },

  // SIGNUP
  signup: async (data: SignupRequest): Promise<LoginResponse> => {
    try {
      const response = await api.post<LoginResponse>(
        "/auth/register",
        data,
      );

      localStorage.setItem("token", response.token);
      localStorage.setItem("user", JSON.stringify(response.user));

      return response;
    } catch {
      throw new Error("Signup failed");
    }
  },

  // LOGOUT
  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },
};
