import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import config from '@/config'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../views/HomeView.vue'),
      meta: {
        title: "Home"
      }
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('../views/AboutView.vue'),
      meta: {
        title: "About"
      }
    }
  ]
})

router.beforeEach((to, from, next) => {
  window.document.title =(to.meta && to.meta.title ? to.meta.title : 'Home') + " - " + config.app.name
  next()
})

export default router
