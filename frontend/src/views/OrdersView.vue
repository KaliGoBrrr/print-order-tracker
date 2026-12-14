<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useAuthStore } from "../stores/authStore";
import api from "../services/api";
import { formatDate, getOrderImage, type Order } from "../types";

const authStore = useAuthStore();
const orders = ref<Order[]>([]);
const isLoading = ref(true);
const errorMessage = ref("");
const showModal = ref(false);

// Form tạo đơn mới
const newTitle = ref("");
const newQuantity = ref(10);
const isSubmitting = ref(false);

// Xử lý ảnh Cloudinary
const imageFile = ref<File | null>(null);
const imagePreview = ref<string>("");
const isUploadingImage = ref(false);

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement;
  if (target.files && target.files[0]) {
    imageFile.value = target.files[0];
    imagePreview.value = URL.createObjectURL(target.files[0]);
  }
};

const uploadToCloudinary = async (): Promise<string | null> => {
  if (!imageFile.value) return null;
  
  isUploadingImage.value = true;
  const formData = new FormData();
  formData.append("file", imageFile.value);
  formData.append("upload_preset", "print_order");

  try {
    const response = await fetch("https://api.cloudinary.com/v1_1/n41mjd78/image/upload", {
      method: "POST",
      body: formData,
    });
    const data = await response.json();
    return data.secure_url;
  } catch (error) {
    console.error("Lỗi upload ảnh:", error);
    return null;
  } finally {
    isUploadingImage.value = false;
  }
};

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

  let finalImageUrl = "";
  if (imageFile.value) {
    const uploadedUrl = await uploadToCloudinary();
    if (uploadedUrl) {
      finalImageUrl = uploadedUrl;
    } else {
      alert("Lỗi tải ảnh lên. Vui lòng thử lại!");
      isSubmitting.value = false;
      return;
    }
  }

  try {
    await api.post("/orders", {
      title: newTitle.value,
      quantity: newQuantity.value,
      imageUrl: finalImageUrl,
      image_url: finalImageUrl
    });
    newTitle.value = "";
    newQuantity.value = 10;
    imageFile.value = null;
    imagePreview.value = "";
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

const deleteOrder = async (orderId: number) => {
  if (!confirm("Bạn có chắc chắn muốn hủy/xóa đơn hàng này?")) return;
  try {
    await api.delete(`/orders/${orderId}`);
    await fetchOrders();
  } catch (error: any) {
    alert(error.response?.data?.error || "Lỗi khi xóa đơn hàng");
  }
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case "PENDING": return { text: "🕒 Chờ xử lý", class: "badge-pending" };
    case "PRINTING": return { text: "🖨️ Đang in ấn", class: "badge-printing" };
    case "COMPLETED":
    case "DONE":
      return { text: "✅ Hoàn thành", class: "badge-done" };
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
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="order in orders" :key="order.id">
            <td><strong>#{{ order.id }}</strong></td>
            <td>
              <div style="display: flex; align-items: center; gap: 12px;">
                <a v-if="getOrderImage(order)" :href="getOrderImage(order)" target="_blank" title="Xem thiết kế">
                  <img :src="getOrderImage(order)" style="width: 48px; height: 48px; border-radius: 6px; object-fit: cover; border: 1px solid rgba(255,255,255,0.1);" />
                </a>
                <span>{{ order.title }}</span>
              </div>
            </td>
            <td>{{ order.quantity }} cái</td>
            <td v-if="authStore.isStaff">{{ order.user?.name || `ID #${order.userId ?? order.user_id ?? "?"}` }}</td>
            <td>{{ formatDate(order.createdAt || order.created_at) }}</td>
            <td>
              <span :class="['status-badge', getStatusBadge(order.status).class]">
                {{ getStatusBadge(order.status).text }}
              </span>
            </td>
            <td>
              <div style="display: flex; gap: 8px; align-items: center;">
                <select 
                  v-if="authStore.isStaff"
                  :value="order.status === 'DONE' ? 'COMPLETED' : order.status" 
                  @change="(e) => handleStatusChange(order.id, (e.target as HTMLSelectElement).value)"
                  class="status-select"
                >
                  <option value="PENDING">🕒 Chờ xử lý</option>
                  <option value="PRINTING">🖨️ Đang in ấn</option>
                  <option value="COMPLETED">✅ Hoàn thành</option>
                </select>
                <button 
                  v-if="authStore.isStaff || order.status === 'PENDING'" 
                  @click="deleteOrder(order.id)" 
                  class="btn-delete-order"
                >
                  {{ authStore.isStaff ? "Xóa" : "Hủy Đơn" }}
                </button>
              </div>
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
            <input v-model="newTitle" type="text" placeholder="Ví dụ: 100 Áo thun sự kiện công ty" required />
          </div>
          <div class="form-group">
            <label>Bản thiết kế (Hình ảnh mẫu in)</label>
            <input type="file" accept="image/*" @change="handleFileSelect" />
            <div v-if="imagePreview" style="margin-top: 10px; border-radius: 8px; overflow: hidden; max-width: 200px; border: 1px solid var(--surface-border);">
              <img :src="imagePreview" alt="Preview" style="width: 100%; display: block;" />
            </div>
          </div>
          <div class="form-group">
            <label>Số lượng cần in</label>
            <input v-model="newQuantity" type="number" min="1" required />
          </div>
          <div class="modal-actions">
            <button type="button" @click="showModal = false" class="btn-cancel">Hủy</button>
            <button type="submit" class="btn-primary" :disabled="isSubmitting">
              {{ isSubmitting ? (isUploadingImage ? "Đang up ảnh..." : "Đang gửi...") : "Xác Nhận Đặt In" }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
