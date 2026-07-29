import { createRouter, createWebHistory } from "vue-router";
import LoginView from "../views/LoginView.vue";
import OrdersView from "../views/OrdersView.vue";
import { useAuthStore } from "../stores/authStore";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      redirect: "/orders",
    },
    {
      path: "/login",
      name: "login",
      component: LoginView,
    },
    {
      path: "/orders",
      name: "orders",
      component: OrdersView,
      meta: { requiresAuth: true },
    },
    {
      path: "/admin",
      component: () => import("../views/admin/AdminDashboard.vue"),
      meta: { requiresAuth: true, requiresStaffOrAdmin: true },
      children: [
        { path: "", redirect: () => {
            const authStore = useAuthStore();
            return authStore.isAdmin ? "/admin/users" : "/admin/orders";
        }},
        { path: "users", name: "admin-users", component: () => import("../views/admin/UsersManagement.vue"), meta: { requiresAdmin: true } },
        { path: "orders", name: "admin-orders", component: () => import("../views/admin/OrdersManagement.vue") }
      ]
    }
  ],
});

// Navigation Guard bảo vệ route yêu cầu đăng nhập
router.beforeEach((to, _from, next) => {
  const authStore = useAuthStore();
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next("/login");
  } else if (to.meta.requiresAdmin && !authStore.isAdmin) {
    next("/");
  } else if (to.meta.requiresStaffOrAdmin && !authStore.isStaff && !authStore.isAdmin) {
    next("/");
  } else if (to.path === "/login" && authStore.isAuthenticated) {
    if (authStore.isAdmin || authStore.isStaff) {
      next("/admin");
    } else {
      next("/orders");
    }
  } else {
    next();
  }
});

export default router;
