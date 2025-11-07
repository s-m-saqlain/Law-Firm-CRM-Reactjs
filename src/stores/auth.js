import { create } from "zustand";
import api from "../services/auth";
import Cookies from "js-cookie";

export const useAuthStore = create((set, get) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  userRole: null,
  authLoading: true,

  login: async (email, password) => {
    try {
      const { data } = await api.post("/api/auth/session/login/", {
        email,
        password,
      });

      if (data.status) {
        const { access_token, refresh_token, data: user } = data;
        set({
          user,
          accessToken: access_token,
          refreshToken: refresh_token,
          isAuthenticated: true,
          userRole: user.role,
          authLoading: false,
        });

        Cookies.set("access_token", access_token, {
          secure: true,
          sameSite: "Strict",
        });
        Cookies.set("refresh_token", refresh_token, {
          secure: true,
          sameSite: "Strict",
        });
        Cookies.set("user", JSON.stringify(user), {
          secure: true,
          sameSite: "Strict",
        });
      }
      return data;
    } catch (error) {
      return {
        status: false,
        message:
          error.response?.data?.message || "Unable to connect to the server.",
      };
    }
  },

  getProfile: async () => {
    try {
      const token = Cookies.get("access_token");
      const { data } = await api.get("/api/auth/session/get_profile/", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (data.status) {
        set({
          user,
          isAuthenticated: true,
          userRole: user.role,
        });
        Cookies.set("user", JSON.stringify(data.data), {
          secure: true,
          sameSite: "Strict",
        });
      }
    } catch (error) {
      console.error("Profile fetch error:", error);
    }
  },

  logout: () => {
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      userRole: null,
    });
    Cookies.remove("access_token");
    Cookies.remove("refresh_token");
    Cookies.remove("user");
  },

  initializeAuth: () => {
    const token = Cookies.get("access_token");
    const userJson = Cookies.get("user");
    if (token && userJson) {
      try {
        const user = JSON.parse(userJson);
        set({
          user,
          accessToken: token,
          refreshToken: Cookies.get("refresh_token"),
          isAuthenticated: true,
          userRole: user.role,
          authLoading: false,
        });
      } catch (e) {
        get().logout();
      }
    } else {
      set({ authLoading: false });
    }
  },
}));
