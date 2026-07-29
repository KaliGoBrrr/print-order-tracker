<script setup lang="ts">
import { useAuthStore } from "../../stores/authStore";
import { useRouter, useRoute } from "vue-router";

const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();

if (!authStore.isStaff && !authStore.isAdmin) {
  router.push("/");
}
</script>

<template>
  <div class="admin-dashboard">
    <aside class="admin-sidebar">
      <div class="sidebar-header">
        <h3>{{ authStore.isAdmin ? 'Quản Trị Hệ Thống' : 'Xử Lý Đơn Hàng' }}</h3>
      </div>
      <nav class="sidebar-nav">
        <router-link v-if="authStore.isAdmin" to="/admin/users" :class="{ active: route.path.includes('/admin/users') }">
          👥 Quản lý Nhân viên
        </router-link>
        <router-link to="/admin/orders" :class="{ active: route.path.includes('/admin/orders') }">
          📦 Danh sách Đơn hàng
        </router-link>
      </nav>
    </aside>

    <main class="admin-main">
      <router-view />
    </main>
  </div>
</template>

<style scoped>
.admin-dashboard {
  display: flex;
  gap: 2rem;
  min-height: calc(100vh - 80px);
}

.admin-sidebar {
  width: 250px;
  background: var(--surface-card);
  border: 1px solid var(--surface-border);
  border-radius: 16px;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.sidebar-header h3 {
  margin: 0;
  color: var(--text-color);
  font-size: 1.25rem;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.sidebar-nav a {
  padding: 0.75rem 1rem;
  border-radius: 8px;
  color: var(--text-color-secondary);
  text-decoration: none;
  font-weight: 500;
  transition: all 0.2s ease;
}

.sidebar-nav a:hover {
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-color);
}

.sidebar-nav a.active {
  background: var(--primary-color);
  color: white;
}

.admin-main {
  flex: 1;
  background: var(--surface-card);
  border: 1px solid var(--surface-border);
  border-radius: 16px;
  padding: 2rem;
}

@media (max-width: 768px) {
  .admin-dashboard {
    flex-direction: column;
  }
  .admin-sidebar {
    width: 100%;
  }
}
</style>
