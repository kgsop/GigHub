import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { authService } from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("token")));

  const clearAuth = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }, []);

  // Verify token & hydrate full user profile on mount if token exists
  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      const storedToken = localStorage.getItem("token");
      if (!storedToken) {
        if (active) setLoading(false);
        return;
      }
      try {
        const res = await authService.getProfile();
        if (active && res?.user) {
          const normalized = {
            ...res.user,
            id: res.user._id || res.user.id,
          };
          setUser(normalized);
          localStorage.setItem("user", JSON.stringify(normalized));
        }
      } catch {
        if (active) clearAuth();
      } finally {
        if (active) setLoading(false);
      }
    };

    hydrate();
    return () => {
      active = false;
    };
  }, [clearAuth]);

  // Listen for 401 unauthorized events from Axios interceptor
  useEffect(() => {
    const handleUnauthorized = () => {
      clearAuth();
    };
    window.addEventListener("gighub:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("gighub:unauthorized", handleUnauthorized);
    };
  }, [clearAuth]);

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    if (data?.token && data?.user) {
      localStorage.setItem("token", data.token);
      setToken(data.token);
      let fullUser = {
        ...data.user,
        id: data.user.id || data.user._id,
      };
      // Fetch full profile (skills, bio, createdAt) if available
      try {
        const profileRes = await authService.getProfile();
        if (profileRes?.user) {
          fullUser = {
            ...profileRes.user,
            id: profileRes.user._id || profileRes.user.id,
          };
        }
      } catch {
        // Fallback to login user object
      }
      localStorage.setItem("user", JSON.stringify(fullUser));
      setUser(fullUser);
      return fullUser;
    }
    return null;
  };

  const register = async (payload) => {
    const data = await authService.register(payload);
    return data;
  };

  const logout = useCallback(() => {
    clearAuth();
  }, [clearAuth]);

  const refreshProfile = useCallback(async () => {
    const res = await authService.getProfile();
    if (res?.user) {
      const normalized = {
        ...res.user,
        id: res.user._id || res.user.id,
      };
      setUser(normalized);
      localStorage.setItem("user", JSON.stringify(normalized));
      return normalized;
    }
    return null;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
