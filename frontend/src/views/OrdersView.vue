<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useAuthStore } from "../stores/authStore";
import api from "../services/api";

const authStore = useAuthStore();
const orders = ref<any[]>([]);
const isLoading = ref(true);
const errorMessage = ref("");
const showModal = ref(false);

// Form tạo đơn mới
const newTitle = ref("");
const newQuantity = ref(10);
const isSubmitting = ref(false);

const fetchOrders = async () => {
  isLoading.value = true;
  errorMessage.value = "";
  try {
    const response = await api.get("/orders");
    orders.value = response.data;
  } catch (error: any) {
    errorMessage.value = "Không thể tải danh sách đơn hàng. Vui lòng kiểm tra lại.";
  } finally {
    isLoading.value = false;
  }
};

const handleCreateOrder = async () => {
  if (!newTitle.value || newQuantity.value <= 0) return;
  isSubmitting.value = true;
  try {
    await api.post("/orders", {
      title: newTitle.value,
      quantity: newQuantity.value,
    });
    newTitle.value = "";
    newQuantity.value = 10;
    showModal.value = false;
    await fetchOrders();
  } catch (error: any) {
    alert(error.response?.data?.error || "Lỗi khi tạo đơn hàng");
  } finally {
    isSubmitting.value = false;
  }
};

const handleStatusChange = async (orderId: number, newStatus: string) => {
  try {
    await api.patch(`/orders/${orderId}/status`, { status: newStatus });
    await fetchOrders();
  } catch (error: any) {
    alert("Lỗi khi cập nhật trạng thái");
  }
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case "PENDING": return { text: "🕒 Chờ xử lý", class: "badge-pending" };
    case "PRINTING": return { text: "🖨️ Đang in ấn", class: "badge-printing" };
    case "DONE": return { text: "✅ Hoàn thành", class: "badge-done" };
    default: return { text: status, class: "" };
  }
};

onMounted(() => {
  fetchOrders();
});
</script>

<template>
  <div class="orders-container">
    <div class="orders-header">
      <div>
        <h2>📦 Bảng Quản Lý Đơn Đặt In</h2>
        <p v-if="authStore.isStaff">Bạn đang xem toàn bộ đơn hàng của xưởng (Quyền STAFF)</p>
        <p v-else>Danh sách các đơn đặt hàng in ấn của bạn</p>
      </div>
      <button v-if="!authStore.isStaff" @click="showModal = true" class="btn-primary">
        + Tạo Đơn In Mới
      </button>
    </div>

    <div v-if="isLoading" class="loading-spinner">Đang tải dữ liệu đơn hàng...</div>
    <div v-else-if="errorMessage" class="alert-error">{{ errorMessage }}</div>
    <div v-else-if="orders.length === 0" class="empty-state">
      <p>📭 Chưa có đơn hàng nào.</p>
      <button v-if="!authStore.isStaff" @click="showModal = true" class="btn-secondary">Đặt in ngay</button>
    </div>
    
    <div v-else class="table-wrapper">
      <table class="orders-table">
        <thead>
          <tr>
            <th>Mã đơn</th>
            <th>Tên sản phẩm / Thiết kế</th>
            <th>Số lượng</th>
            <th v-if="authStore.isStaff">Khách đặt</th>
            <th>Ngày đặt</th>
            <th>Trạng thái</th>
            <th v-if="authStore.isStaff">Thao tác xưởng</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="order in orders" :key="order.id">
            <td><strong>#{{ order.id }}</strong></td>
            <td>{{ order.title }}</td>
            <td>{{ order.quantity }} cái</td>
            <td v-if="authStore.isStaff">{{ order.user?.name || `ID #${order.userId}` }}</td>
            <td>{{ new Date(order.createdAt).toLocaleDateString("vi-VN") }}</td>
            <td>
              <span :class="['status-badge', getStatusBadge(order.status).class]">
                {{ getStatusBadge(order.status).text }}
              </span>
            </td>
            <td v-if="authStore.isStaff">
              <select 
                :value="order.status" 
                @change="(e) => handleStatusChange(order.id, (e.target as HTMLSelectElement).value)"
                class="status-select"
              >
                <option value="PENDING">🕒 Chờ xử lý</option>
                <option value="PRINTING">🖨️ Đang in ấn</option>
                <option value="DONE">✅ Hoàn thành</option>
              </select>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal Tạo Đơn Mới -->
    <div v-if="showModal" class="modal-overlay" @click.self="showModal = false">
      <div class="modal-card">
        <h3>📝 Tạo Đơn Đặt In Sản Phẩm</h3>
        <form @submit.prevent="handleCreateOrder">
          <div class="form-group">
            <label>Tên sản phẩm cần in (Áo thun, Bảng hiệu, Namecard...)</label>
            <input v-model="newTitle" type="text" placeholder="Ví dụ: 100 Áo thun sự kiện RAKSUL" required />
          </div>
          <div class="form-group">
            <label>Số lượng cần in</label>
            <input v-model="newQuantity" type="number" min="1" required />
          </div>
          <div class="modal-actions">
            <button type="button" @click="showModal = false" class="btn-cancel">Hủy</button>
            <button type="submit" class="btn-primary" :disabled="isSubmitting">
              {{ isSubmitting ? "Đang gửi..." : "Xác Nhận Đặt In" }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
