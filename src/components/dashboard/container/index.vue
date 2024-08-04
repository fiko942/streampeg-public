<script setup>
    import icon from '@/assets/icon/streampeg-rectangle.png'
    import config from '@/config'
    import Sidebar from './Sidebar.vue'
    import {useRouter} from 'vue-router'
    import { ref, watch, onMounted } from 'vue'
    import request from '@/utils/request.js'
    import cookies from 'vue-cookies'
    import Profile from './Profile.vue'
    import Balance from './Balance.vue'
    import ContactFloating from '@/components/ContactFloating.vue'

    const registredValidate = () => {
      request('/session/isValid', 'POST', {
        session: cookies.get('session')
      }).then(data => {
        if(!data.valid) {
          window.location.href = '/login'
        }
      }).catch(err => console.error(err))
    }

    const currentPath = ref(null)

    onMounted(() => {
      currentPath.value = window.location.pathname
    })

    const router = useRouter()
    router.afterEach((to, from, next) => {
      currentPath.value = to.fullPath
    })

    watch(currentPath, () => {
      registredValidate()
    })

</script>

<style src="@/styles/DashboardContainer.scss"></style>

<template>
    <div class="dashboard-container-element">
        <div class="heading bg-white px-4 py-2 shadow-xl flex">
            <div class="left">
                <router-link class="app flex items-center gap-2 w-fit" to="/app">
                    <img :src="icon" :alt="config.app.name" class="icon w-8">
                    <div class="text text-lg">{{ config.app.name }}</div>
                </router-link>
            </div>
            <div class="right flex items-center w-fit ml-auto mr-0 gap-3">
                <Balance />
                <Profile  />
            </div>
        </div>
        <div class="flex-content flex">
            <Sidebar />
            <div class="right-main-content">
                <slot></slot>
            </div>
        </div>
    </div>
    <ContactFloating />
</template>