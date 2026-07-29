<script setup lang="ts">
import { ref } from "vue";
import { useAuthStore } from "../stores/authStore";
import { useRouter } from "vue-router";

const authStore = useAuthStore();
const router = useRouter();

const isLoginMode = ref(true);
const email = ref("");
const password = ref("");
const name = ref("");
const role = ref("CUSTOMER");
const errorMessage = ref("");
const isLoading = ref(false);

const handleSubmit = async () => {
  errorMessage.value = "";
  isLoading.value = true;
  try {
    if (isLoginMode.value) {
      await authStore.login(email.value, password.value);
    } else {
      await authStore.register(email.value, password.value, name.value, role.value);
    }
    router.push("/orders");
  } catch (error: any) {
    errorMessage.value = error.response?.data?.error || "Có lỗi xảy ra, vui lòng thử lại!";
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <div class="auth-container">
    <div class="auth-card">
      <div class="brand-header">
        <h1>🚀 RAKSUL Print Tracker</h1>
        <p>Hệ thống quản lý đơn đặt in ấn thế hệ mới</p>
      </div>

      <div class="tab-buttons">
        <button :class="{ active: isLoginMode }" @click="isLoginMode = true">Đăng Nhập</button>
        <button :class="{ active: !isLoginMode }" @click="isLoginMode = false">Đăng Ký</button>
      </div>

      <form @submit.prevent="handleSubmit" class="auth-form">
        <div v-if="errorMessage" class="alert-error">{{ errorMessage }}</div>

        <div v-if="!isLoginMode" class="form-group">
          <label>Họ và Tên</label>
          <input v-model="name" type="text" placeholder="Ví dụ: Nguyễn Văn A" required />
        </div>

        <div class="form-group">
          <label>Email</label>
          <input v-model="email" type="email" placeholder="example@raksul.com" required />
        </div>

        <div class="form-group">
          <label>Mật khẩu</label>
          <input v-model="password" type="password" placeholder="••••••••" required />
        </div>

        <div v-if="!isLoginMode" class="form-group">
          <label>Vai trò hệ thống</label>
          <select v-model="role">
            <option value="CUSTOMER">👤 Khách hàng (Đặt in sản phẩm)</option>
            <option value="STAFF">🛠️ Staff / Quản lý xưởng (Xử lý đơn)</option>
          </select>
        </div>

        <button type="submit" class="btn-primary" :disabled="isLoading">
          {{ isLoading ? "Đang xử lý..." : isLoginMode ? "Đăng Nhập Ngay" : "Tạo Tài Khoản" }}
        </button>
      </form>
    </div>
  </div>
</template>
