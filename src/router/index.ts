import { createRouter, createWebHistory } from 'vue-router'
import TodoView from '../views/TodoView.vue'
import SpendingView from '../views/SpendingView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      alias: '/todo',
      name: 'todo',
      component: TodoView,
    },
    {
      path: '/spending',
      alias: '/about',
      name: 'spending',
      component: SpendingView,
    },
  ],
})

export default router
