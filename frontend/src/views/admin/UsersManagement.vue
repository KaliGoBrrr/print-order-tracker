<script setup lang="ts">
import { ref, onMounted } from 'vue';
import api from '../../services/api';

const users = ref<any[]>([]);
const loading = ref(true);

const newUser = ref({
  name: '',
  email: '',
  password: '',
  role: 'CUSTOMER'
});
const showModal = ref(false);

const fetchUsers = async () => {
  try {
    const response = await api.get('/admin/users');
    users.value = response.data;
  } catch (error) {
    alert("Không thể tải danh sách người dùng");
  } finally {
    loading.value = false;
  }
};

const createUser = async () => {
  try {
    await api.post('/admin/users', newUser.value);
    showModal.value = false;
    newUser.value = { name: '', email: '', password: '', role: 'CUSTOMER' };
    await fetchUsers();
  } catch (error: any) {
    alert(error.response?.data?.error || "Lỗi tạo tài khoản");
  }
};

const deleteUser = async (id: number) => {
  if (!confirm("Bạn có chắc chắn muốn xóa tài khoản này?")) return;
  try {
    await api.delete(`/admin/users/${id}`);
    await fetchUsers();
  } catch (error: any) {
    alert(error.response?.data?.error || "Lỗi xóa tài khoản");
  }
};

onMounted(fetchUsers);
</script>

<template>
  <div class="users-management">
    <div class="header">
      <h2>Quản lý Nhân viên & Khách hàng</h2>
      <button @click="showModal = true" class="btn-create">+ Tạo Tài Khoản</button>
    </div>

    <div v-if="loading" class="loading">Đang tải dữ liệu...</div>
    
    <table v-else class="admin-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Tên</th>
          <th>Email</th>
          <th>Phân quyền</th>
          <th>Ngày tạo</th>
          <th>Hành động</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="user in users" :key="user.id">
          <td>#{{ user.id }}</td>
          <td>{{ user.name }}</td>
          <td>{{ user.email }}</td>
          <td>
            <span :class="['role-badge', user.role === 'ADMIN' ? 'admin' : (user.role === 'STAFF' ? 'staff' : 'customer')]">
              {{ user.role }}
            </span>
          </td>
          <td>{{ new Date(user.createdAt).toLocaleDateString('vi-VN') }}</td>
          <td>
            <button @click="deleteUser(user.id)" class="btn-delete">Xóa</button>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- Modal Tạo Tài Khoản -->
    <div v-if="showModal" class="modal-overlay">
      <div class="modal">
        <h3>Tạo Tài Khoản Mới</h3>
        <form @submit.prevent="createUser" class="modal-form">
          <div class="form-group">
            <label>Tên</label>
            <input v-model="newUser.name" type="text" required />
          </div>
          <div class="form-group">
            <label>Email</label>
            <input v-model="newUser.email" type="email" required />
          </div>
          <div class="form-group">
            <label>Mật khẩu</label>
            <input v-model="newUser.password" type="password" required />
          </div>
          <div class="form-group">
            <label>Phân quyền</label>
            <select v-model="newUser.role">
              <option value="CUSTOMER">👤 Khách hàng (CUSTOMER)</option>
              <option value="STAFF">🛠️ Nhân viên (STAFF)</option>
              <option value="ADMIN">👑 Quản trị viên (ADMIN)</option>
            </select>
          </div>
          <div class="modal-actions">
            <button type="button" @click="showModal = false" class="btn-cancel">Hủy</button>
            <button type="submit" class="btn-save">Tạo mới</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.users-management {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header h2 {
  margin: 0;
  color: var(--text-color);
}

.btn-create {
  background: var(--primary-color);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}

.admin-table {
  width: 100%;
  border-collapse: collapse;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 12px;
  overflow: hidden;
}

.admin-table th,
.admin-table td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid var(--surface-border);
}

.admin-table th {
  background: rgba(255, 255, 255, 0.05);
  font-weight: 600;
  color: var(--text-color-secondary);
}

.role-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.85rem;
  font-weight: 600;
}

.role-badge.admin {
  background: rgba(168, 85, 247, 0.1);
  color: #a855f7;
}

.role-badge.staff {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.role-badge.customer {
  background: rgba(59, 130, 246, 0.1);
  color: #3b82f6;
}

.btn-delete {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.2);
  padding: 0.25rem 0.75rem;
  border-radius: 6px;
  cursor: pointer;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: var(--surface-card);
  padding: 2rem;
  border-radius: 16px;
  width: 100%;
  max-width: 400px;
  border: 1px solid var(--surface-border);
}

.modal h3 {
  margin-top: 0;
  margin-bottom: 1.5rem;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group input,
.form-group select {
  padding: 0.75rem;
  border-radius: 8px;
  border: 1px solid var(--surface-border);
  background: rgba(0, 0, 0, 0.2);
  color: var(--text-color);
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1rem;
}

.btn-cancel {
  background: transparent;
  color: var(--text-color-secondary);
  border: none;
  cursor: pointer;
}

.btn-save {
  background: var(--primary-color);
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
}
</style>
