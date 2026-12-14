<script setup lang="ts">
import { ref, onMounted } from 'vue';
import api from '../../services/api';
import { formatDate, getOrderImage, type Order } from '../../types';

const orders = ref<Order[]>([]);
const loading = ref(true);

const fetchOrders = async () => {
  try {
    const response = await api.get('/admin/orders');
    orders.value = response.data;
  } catch (error) {
    alert("Không thể tải danh sách đơn hàng");
  } finally {
    loading.value = false;
  }
};

const updateStatus = async (id: number, newStatus: string) => {
  try {
    await api.put(`/admin/orders/${id}`, { status: newStatus });
    await fetchOrders();
  } catch (error: any) {
    alert(error.response?.data?.error || "Lỗi cập nhật trạng thái");
  }
};

const deleteOrder = async (id: number) => {
  if (!confirm("Bạn có chắc chắn muốn xóa vĩnh viễn đơn hàng này?")) return;
  try {
    await api.delete(`/orders/${id}`);
    await fetchOrders();
  } catch (error: any) {
    alert(error.response?.data?.error || "Lỗi xóa đơn hàng");
  }
};

onMounted(fetchOrders);
</script>

<template>
  <div class="orders-management">
    <div class="header">
      <h2>Quản lý Đơn hàng toàn hệ thống</h2>
    </div>

    <div v-if="loading" class="loading">Đang tải dữ liệu...</div>
    
    <table v-else class="admin-table">
      <thead>
        <tr>
          <th>Mã ĐH</th>
          <th>Khách hàng</th>
          <th>Sản phẩm in</th>
          <th>Số lượng</th>
          <th>Trạng thái</th>
          <th>Ngày đặt</th>
          <th>Hành động</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="order in orders" :key="order.id">
          <td>#{{ order.id }}</td>
          <td>
            <div class="customer-info">
              <strong>{{ order.user?.name }}</strong>
              <small>{{ order.user?.email }}</small>
            </div>
          </td>
          <td>
            <div class="product-info">
              <a v-if="getOrderImage(order)" :href="getOrderImage(order)" target="_blank" title="Xem thiết kế">
                <img :src="getOrderImage(order)" class="thumbnail" />
              </a>
              <span>{{ order.title }}</span>
            </div>
          </td>
          <td>{{ order.quantity }}</td>
          <td>
            <span :class="['status-badge', order.status === 'DONE' ? 'completed' : order.status.toLowerCase()]">
              {{ order.status === 'DONE' ? 'COMPLETED' : order.status }}
            </span>
          </td>
          <td>{{ formatDate(order.createdAt || order.created_at) }}</td>
          <td>
            <div class="actions">
              <button 
                v-if="order.status === 'PENDING'"
                @click="updateStatus(order.id, 'PRINTING')" 
                class="btn-action printing"
              >
                Duyệt In
              </button>
              <button 
                v-if="order.status === 'PRINTING'"
                @click="updateStatus(order.id, 'COMPLETED')" 
                class="btn-action completed"
              >
                Hoàn thành
              </button>
              <button 
                @click="deleteOrder(order.id)" 
                class="btn-action delete"
              >
                Xóa
              </button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.orders-management {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.header h2 {
  margin: 0;
  color: var(--text-color);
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
  vertical-align: middle;
}

.admin-table th {
  background: rgba(255, 255, 255, 0.05);
  font-weight: 600;
  color: var(--text-color-secondary);
}

.customer-info {
  display: flex;
  flex-direction: column;
}
.customer-info small {
  color: var(--text-color-secondary);
}

.product-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.thumbnail {
  width: 40px;
  height: 40px;
  border-radius: 6px;
  object-fit: cover;
}

.status-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.85rem;
  font-weight: 600;
}
.status-badge.pending { background: rgba(234, 179, 8, 0.1); color: #eab308; }
.status-badge.printing { background: rgba(59, 130, 246, 0.1); color: #3b82f6; }
.status-badge.completed { background: rgba(16, 185, 129, 0.1); color: #10b981; }

.actions {
  display: flex;
  gap: 0.5rem;
}

.btn-action {
  border: none;
  padding: 0.4rem 0.75rem;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.85rem;
}

.btn-action.printing {
  background: rgba(59, 130, 246, 0.2);
  color: #3b82f6;
}

.btn-action.completed {
  background: rgba(16, 185, 129, 0.2);
  color: #10b981;
}

.btn-action.delete {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
}
</style>
