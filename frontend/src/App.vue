<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useAuthStore } from "./stores/authStore";
import { useRouter } from "vue-router";
import api from "./services/api";

const authStore = useAuthStore();
const router = useRouter();

const backendType = ref<"nodejs" | "ror" | "loading" | "offline">("loading");
const backendLabel = ref("Đang kiểm tra BE...");

const fetchBackendInfo = async () => {
  try {
    const res = await api.get("/health");
    const data = res.data || {};
    if (data.backend === "ror" || /rails/i.test(data.message || "")) {
      backendType.value = "ror";
      backendLabel.value = data.label || "Ruby on Rails";
    } else {
      backendType.value = "nodejs";
      backendLabel.value = data.label || "Node.js";
    }
  } catch {
    backendType.value = "offline";
    backendLabel.value = "Backend Offline";
  }
};

onMounted(() => {
  fetchBackendInfo();
});

const handleLogout = () => {
  authStore.logout();
  router.push("/login");
};
</script>

<template>
  <div class="app-layout">
    <nav v-if="authStore.isAuthenticated" class="navbar">
      <div class="nav-left">
        <div class="nav-brand">
          🚀 Print Tracker
        </div>
        <span :class="['backend-badge', `badge-${backendType}`]">
          BE: {{ backendLabel }}
        </span>
      </div>
      <div class="nav-user">
        <span class="user-info">
          Xin chào, <strong>{{ authStore.user?.name }}</strong>
          <span :class="['role-tag', authStore.isAdmin ? 'tag-admin' : (authStore.isStaff ? 'tag-staff' : 'tag-customer')]">
            {{ authStore.isAdmin ? "👑 ADMIN" : (authStore.isStaff ? "🛠️ STAFF" : "👤 CUSTOMER") }}
          </span>
          <router-link v-if="authStore.isAdmin" to="/admin" class="btn-admin">
            💻 Admin Panel
          </router-link>
        </span>
        <button @click="handleLogout" class="btn-logout">Đăng Xuất</button>
      </div>
    </nav>

    <div v-else class="backend-badge-floating">
      <span :class="['backend-badge', `badge-${backendType}`]">
        BE: {{ backendLabel }}
      </span>
    </div>

    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>
