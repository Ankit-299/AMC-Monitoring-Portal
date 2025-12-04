import React, { createContext, useContext, useState, useEffect } from "react";
import { User, UserRole } from "@/types";

// ---------------- CONTEXT TYPES ----------------
interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, role: UserRole) => Promise<boolean>;
  logout: () => void;
  signup: (userData: Partial<User>, password: string) => Promise<boolean>;
  getAllUsers: () => Promise<User[]>;
  isLoading: boolean;
  isOnline: boolean;
}

// ---------------- CREATE CONTEXT ----------------
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ---------------- GET ALL USERS ----------------
const fetchAllUsers = async (): Promise<User[]> => {
  try {
    const token = localStorage.getItem("token");

    const res = await fetch("http://localhost:5000/api/auth/users", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: token ? `Bearer ${token}` : "",
      },
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("Failed to fetch users:", data);
      return [];
    }

    return data.users || [];
  } catch (err) {
    console.error("Error fetching users:", err);
    return [];
  }
};

// ---------------- PROVIDER ----------------
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);

  // Load user from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) setUser(JSON.parse(storedUser));

    setIsLoading(false);

    // Internet status detection
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);

    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);

    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  // ---------------- LOGIN ----------------
  const login = async (
    email: string,
    password: string,
    _role: UserRole
  ): Promise<boolean> => {
    setIsLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setIsLoading(false);
        return false;
      }

      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("token", data.token);

      setUser(data.user);
      setIsLoading(false);
      return true;
    } catch (err) {
      console.error("Login failed:", err);
      setIsLoading(false);
      return false;
    }
  };

  // ---------------- SIGNUP ----------------
  const signup = async (
    userData: Partial<User>,
    password: string
  ): Promise<boolean> => {
    setIsLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: userData.name,
          email: userData.email,
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setIsLoading(false);
        return false;
      }

      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("token", data.token);

      setUser(data.user);
      setIsLoading(false);
      return true;
    } catch (err) {
      console.error("Signup failed:", err);
      setIsLoading(false);
      return false;
    }
  };

  // ---------------- LOGOUT ----------------
  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    sessionStorage.clear();
  };

  // PROVIDE EVERYTHING
  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        signup,
        getAllUsers: fetchAllUsers,
        isLoading,
        isOnline,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// ---------------- CUSTOM HOOK ----------------
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
