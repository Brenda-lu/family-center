import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/main'
    },
    {
      path: '/login',
      component: () => import('@/views/login/login.vue')
    },
    {
      path: '/main',
      component: () => import('@/views/main/main.vue'),
      children: [
        {
          path: '/main/system',
          component: () => import('@/views/main/system/system.vue')
        }
      ]
    },
    {
      path: '/:pathMatch(.*)*',
      component: () => import('@/views/404/404.vue')
    }
  ]
})

router.beforeEach((to) => {
  const token = '123'
  if (to.path.startsWith('/main') && !token) {
    return '/login'
  }
})

export default router
