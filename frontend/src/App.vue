<script setup lang="ts">
import { useAuthStore } from "./stores/authStore";
import { useRouter } from "vue-router";

const authStore = useAuthStore();
const router = useRouter();

const handleLogout = () => {
  authStore.logout();
  router.push("/login");
};
</script>

<template>
  <div class="app-layout">
    <nav v-if="authStore.isAuthenticated" class="navbar">
      <div class="nav-brand">
        🚀 <span>RAKSUL</span> Print Tracker
      </div>
      <div class="nav-user">
        <span class="user-info">
          Xin chào, <strong>{{ authStore.user?.name }}</strong>
          <span :class="['role-tag', authStore.isAdmin ? 'tag-admin' : (authStore.isStaff ? 'tag-staff' : 'tag-customer')]">
            {{ authStore.isAdmin ? "👑 ADMIN" : (authStore.isStaff ? "🛠️ STAFF" : "👤 CUSTOMER") }}
          </span>
          <router-link v-if="authStore.isAdmin || authStore.isStaff" to="/admin" class="btn-admin">
            {{ authStore.isAdmin ? "💻 Admin Panel" : "🛠️ Staff Panel" }}
          </router-link>
        </span>
        <button @click="handleLogout" class="btn-logout">Đăng Xuất</button>
      </div>
    </nav>

    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>
