// src/router/index.js or index.ts (Vue 3 + Vite + Vue Router 4)
import { createRouter, createWebHistory } from 'vue-router'

// Import routes
import appRoutes from '@/router/app-layout'
import authRoutes from '@/router/auth'

const routes = [
  appRoutes,
  authRoutes
]

// Only in development: dynamically load docs routes
// if (import.meta.env.MODE !== 'production') {
//   const docsRoutes = await import('lego-framework-vue3/src/router/docs-layout')
//   routes.push(docsRoutes.default)
// }

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

// Global navigation guards
router.beforeResolve((to, from, next) => {
  if (to.name) {
    // You can add progress bar start logic here
  }
  next()
})

router.afterEach(() => {
  // Add logic like stopping progress bar if needed
})

export default router
