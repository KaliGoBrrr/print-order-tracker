import { defineStore } from "pinia";
import { ref, computed } from "vue";
import api from "../services/api";

export interface User {
  id: number;
  email: string;
  name: string;
  role: "CUSTOMER" | "STAFF" | "ADMIN";
}

export const useAuthStore = defineStore("auth", () => {
  const token = ref<string | null>(localStorage.getItem("token"));
  const user = ref<User | null>(JSON.parse(localStorage.getItem("user") || "null"));

  const isAuthenticated = computed(() => !!token.value);
  const isStaff = computed(() => user.value?.role === "STAFF");
  const isAdmin = computed(() => user.value?.role === "ADMIN");

  const setAuthData = (newToken: string, newUser: User) => {
    token.value = newToken;
    user.value = newUser;
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));
  };

  const logout = () => {
    token.value = null;
    user.value = null;
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  const login = async (email: string, password: string): Promise<void> => {
    const response = await api.post("/auth/login", { email, password });
    setAuthData(response.data.token, response.data.user);
  };

  const register = async (email: string, password: string, name: string, role: string): Promise<void> => {
    const response = await api.post("/auth/register", { email, password, name, role });
    setAuthData(response.data.token, response.data.user);
  };

  return { token, user, isAuthenticated, isStaff, isAdmin, login, register, logout };
});
