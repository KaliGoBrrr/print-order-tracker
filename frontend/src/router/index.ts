import { createRouter, createWebHashHistory } from "vue-router";
import LoginView from "../views/LoginView.vue";
import OrdersView from "../views/OrdersView.vue";
import { useAuthStore } from "../stores/authStore";

const router = createRouter({
  history: createWebHashHistory(),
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
      meta: { requiresAuth: true, requiresAdmin: true },
      children: [
        { path: "", redirect: "/admin/users" },
        { path: "users", name: "admin-users", component: () => import("../views/admin/UsersManagement.vue") },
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
  } else if (to.path === "/login" && authStore.isAuthenticated) {
    if (authStore.isAdmin) {
      next("/admin");
    } else {
      next("/orders");
    }
  } else {
    next();
  }
});

export default router;
