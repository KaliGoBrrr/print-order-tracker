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
  ],
});

// Navigation Guard bảo vệ route yêu cầu đăng nhập
router.beforeEach((to, _from, next) => {
  const authStore = useAuthStore();
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next("/login");
  } else if (to.path === "/login" && authStore.isAuthenticated) {
    next("/orders");
  } else {
    next();
  }
});

export default router;
