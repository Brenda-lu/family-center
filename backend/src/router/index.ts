import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/main/dashboard'
    },
    {
      path: '/login',
      component: () => import('@/views/login/login.vue')
    },
    {
      path: '/main',
      component: () => import('@/views/main/main.vue'),
      redirect: '/main/dashboard',
      children: [
        {
          path: 'dashboard',
          component: () => import('@/views/main/dashboard/dashboard.vue'),
          meta: { title: '工作台' }
        },
        {
          path: 'dishes',
          component: () => import('@/views/main/dishes/dishes.vue'),
          meta: { title: '菜谱管理' }
        },
        {
          path: 'families',
          component: () => import('@/views/main/families/families.vue'),
          meta: { title: '家庭管理' }
        },
        {
          path: 'express',
          component: () => import('@/views/main/express/express.vue'),
          meta: { title: '快递记录' }
        },
        {
          path: 'logs',
          component: () => import('@/views/main/logs/logs.vue'),
          meta: { title: '操作日志' }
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
  const token = localStorage.getItem('qp_admin_token')
  if (to.path.startsWith('/main') && !token) {
    return '/login'
  }
  if (to.path === '/login' && token) {
    return '/main/dashboard'
  }
})

export default router
