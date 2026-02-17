import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: () => {
      return localStorage.getItem('hasVisitedBefore') ? '/home' : '/welcome'
    }
  },
  {
    path: '/welcome',
    name: 'Welcome',
    meta: { noPadding: true },
    component: () => import('../views/WelcomePage.vue'),
    beforeEnter: (to, from, next) => {
      // Проверяем, заходил ли пользователь ранее на сайт
      if (localStorage.getItem('hasVisitedBefore')) {
        // Если да, перенаправляем на домашнюю страницу
        next('/home')
      } else {
        // Если нет, показываем welcome страницу
        next()
      }
    }
  },
  {
    path: '/catalog-participants',
    name: 'catalog-participants',
    component: () => import('../views/PartnersPage.vue')
  },
  {
    path: '/catalog-participants/:id',
    name: 'participant',
    component: () => import(/* webpackChunkName: "partner" */ '../views/PartnerPage.vue')
  },
  {
    path: '/catalog-discounts',
    name: 'catalog-discounts',
    component: () => import('../views/DiscountsPage.vue')
  },
  {
    path: '/catalog-discounts/:id',
    name: 'discount-page',
    component: () => import(/* webpackChunkName: "discount" */ '../views/DiscountPage.vue')
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('../views/HomePage.vue'),
    meta: { noPadding: true, noHeaderFooter: true }
  },
  {
    path: '/program',
    name: 'program',
    component: () => import('../views/ProgramPage.vue')
  },
  {
    path: '/quests',
    name: 'Quests',
    component: () => import('../views/QuestsPage.vue')
  },
  {
    path: '/faq',
    name: 'Faq',
    component: () => import('../views/FaqPage.vue')
  },
  {
    path: '/authorization',
    name: 'Authorization',
    component: () => import('../views/AuthorizationPage.vue')
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/RegisterPage.vue')
  },
  {
    path: '/verification',
    name: 'Verification',
    component: () => import('../views/VerificationPage.vue')
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('../views/ProfilePage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/activities',
    name: 'Activity main',
    component: () => import('../views/ActivitiesPage.vue')
  },
  {
    path: '/activity/:id',
    name: 'Activity',
    component: () => import('../views/ActivityPage.vue')
  },
  {
    path: '/stand/:id',
    name: 'Stand',
    component: () => import('../views/StandPage.vue')
  },
  {
    path: '/map',
    name: 'Map',
    component: () => import(/* webpackChunkName: "map" */ '../views/MapPage.vue')
  },
  {
    path: '/my-route',
    name: 'My route',
    component: () => import('../views/MyRoutePage.vue')
  },
  {
    path: '/404',
    name: 'PageNotFound',
    component: () => import('../views/PageNotFound.vue')
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/404'
  }
]

// Настройка предзагрузки для критических маршрутов
const criticalRoutes = ['Home', 'Welcome', 'Map', 'discount-page']

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }

    if (from.name === to.name && from.path !== to.path) {
      return false
    }

    if (to.hash) {
      return {
        el: to.hash,
        behavior: 'smooth'
      }
    }
    return { top: 0, behavior: 'smooth' }
  },
  routes
})

// Предварительная загрузка критических маршрутов при бездействии
if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
  window.requestIdleCallback(() => {
    criticalRoutes.forEach((routeName) => {
      const route = routes.find((r) => r.name === routeName)
      if (route && route.component) {
        route.component()
      }
    })
  })
}

let isNavigationPending = false
let isFirstNavigation = true

router.beforeEach((to, from, next) => {
  if (isFirstNavigation || from.path === '/welcome') {
    isFirstNavigation = false
    isNavigationPending = false
    const token = localStorage.getItem('access_token')
    const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)

    if (requiresAuth && !token) {
      next('/authorization')
    } else {
      next()
    }
    return
  }

  if (isNavigationPending) {
    return next(false)
  }

  isNavigationPending = true

  const token = localStorage.getItem('access_token')
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)

  if (requiresAuth && !token) {
    isNavigationPending = false
    next('/authorization')
  } else {
    next()
  }
})

router.afterEach(() => {
  isNavigationPending = false
})

router.onError((error) => {
  console.error('Ошибка навигации:', error)
  isNavigationPending = false
})

export default router
