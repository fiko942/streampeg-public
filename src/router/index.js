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
        title: null
      }
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/Login.vue'),
      meta: {
        title: "Login",
      }
    },
    {
      path: '/signup',
      name: "Sign Up",
      component: () => import('../views/Signup.vue'),
      meta: {
        title: "Sign Up"
      }
    },
    {
      path: '/auth/emailVerificationResult',
      name: 'emailVerificationResult',
      component: () => import('../views/auth/emailVerificationResult.vue'),
      meta: { title: null }
    },
    {
      path: '/forgot-password',
      name: "Forgot Password",
      component: () => import('../views/ForgotPassword.vue'),
      meta: { title: "Lupa Password" }
    },
    {
      path: '/reset-password',
      name: 'Reset Password',
      component: () => import('../views/auth/ResetPassword.vue'),
      meta: { title: "Reset Password" }
    },
    {
      path: '/app',
      name: "Dashboard",
      component: () => import('../components/dashboard/dashboard/index.vue'),
      meta: { title: "Dashboard" },
    },
    {
      name: "Daftar Tugas",
      path: '/app/task-list',
      meta: { title: "Daftar Tugas" },
      component: () => import('../components/dashboard/task-list/index.vue')
    },
    {
      name: "Cloud Storage",
      path: '/app/cloud-storage',
      meta: { title: "Penyimpanan Cloud" },
      component: () => import('../components/dashboard/cloud-storage/index.vue')
    },
    {
      name: "Saldo",
      path: '/app/balance',
      meta: { title: "Saldo" },
      component: () => import('../components/dashboard/balance/index.vue'),
    },
    {
      name: "About",
      path: '/about',
      meta: { title: "Tentang" },
      component: () => import('../views/About.vue')
    },
    {
      name: "FAQ",
      path: "/faq",
      meta: { title: "Pertanyaan Umum" },
      component: () => import('../views/Faq.vue')
    },
    {
      name: "Terms",
      path: "/terms",
      meta: { title: "Ketentuan dan Kebijakan Layanan" },
      component: () => import('../views/Terms.vue')
    },
    {
      name: "Coming Soon",
      path: "/coming-soon",
      meta: { title: "Coming Soon" },
      component: () => import('../views/ComingSoon.vue')
    },
    {
      name: "Meet Our Team",
      path: "/meet-our-team",
      meta: { title: "Temui Tim Kami" },
      component: () => import('../views/MeetOurTeam.vue')
    },
    {
      name: "API",
      path: "/app/api",
      meta: { title: "API" },
      component: () => import('../components/dashboard/api/index.vue')
    },
    { 
      name: "Not Found",
      path: "/:pathMatch(.*)*",
      meta: { title: "Halaman Tidak Ditemukan" },
      component: () => import('../views/NotFound.vue')
    }
  ]
})

router.beforeEach((to, from, next) => {
  if(to.meta.title) {
    window.document.title =(to.meta && to.meta.title ? to.meta.title : 'Home') + " - " + config.app.name
  } else {
    window.document.title = config.app.name
  }
  next()
})

export default router
