import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/components/pages/HomePage.vue'),
  },
  {
    path: '/news',
    name: 'News',
    component: () => import('@/components/pages/News.vue'),
  },
  {
    path: '/news/:id',
    name: 'NewsDetail',
    component: () => import('@/components/pages/NewsDetail.vue'),
  },
  {
    path: '/admin',
    redirect: { name: 'AdminLogin' },
    children: [
      {
        path: 'login',
        name: 'AdminLogin',
        component: () => import('@/components/admin/Login.vue'),
      },
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/components/admin/Dashboard.vue'),
        meta: { requiresAuth: true },
        children: [
          { path: '', redirect: 'overview' },
          { path: 'overview', name: 'DashboardOverview', component: () => import('@/components/admin/tabs/OverviewTab.vue') },
          { path: 'news', name: 'DashboardNews', component: () => import('@/components/admin/tabs/NewsTab.vue') },
          { path: 'categories', name: 'DashboardCategories', component: () => import('@/components/admin/tabs/CategoriesTab.vue') },
          { path: 'users', name: 'DashboardUsers', component: () => import('@/components/admin/tabs/UsersTab.vue') },
          { path: 'settings', name: 'DashboardSettings', component: () => import('@/components/admin/tabs/SettingsTab.vue') },
        ]
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/components/pages/NotFound.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    return { top: 0 }
  },
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('access_token')

  if (to.meta.requiresAuth && !token) {
    return next({ name: 'AdminLogin' })
  }

  next()
})

export default router
