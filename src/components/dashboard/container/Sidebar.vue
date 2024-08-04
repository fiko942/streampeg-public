<script setup>
    import { ref, onMounted, onUnmounted } from 'vue'
    import Icon from '@jamescoyle/vue-icon'
    import {
        mdiViewDashboard ,
        mdiServerNetwork,
        mdiClouds,
        mdiCash,
        mdiCodeBlockBraces
    } from '@mdi/js'
    import {
        Menu,
        MenuItem
    } from 'ant-design-vue'
    import { useRouter, useRoute } from 'vue-router'

    const router = useRouter()
    const route = useRoute()

    const activeMenu = ref([route.path])
    const screenWidth = ref(window.innerWidth)

    const handleResize = () => screenWidth.value = window.innerWidth

    onMounted(() => window.addEventListener('resize', handleResize))
    onUnmounted(() => window.removeEventListener('resize', handleResize))

    const handleKeyChange = (e) => {
        activeMenu.value = [e]
        router.push(e)
    }
</script>

<template>
    <div class="bg-white px-2 py-2 shadow-2xl sidebar-dashboard-element">
        <Menu v-model:selectedKeys="activeMenu" mode="inline"
            @select="e => handleKeyChange(e.key)"
            :inlineCollapsed="screenWidth < 800"
        >
            <MenuItem key="/app">
                <template #icon>
                    <Icon type="mdi" :path="mdiViewDashboard" />
                </template>
                Dashboard
            </MenuItem>
            <MenuItem key="/app/task-list">
                <template #icon>
                    <Icon type="mdi" :path="mdiServerNetwork" />
                </template>
                Daftar Tugas
            </MenuItem>
            <MenuItem key="/app/cloud-storage">
                <template #icon>
                    <Icon type="mdi" :path="mdiClouds" />
                </template>
                Penyimpanan Cloud
            </MenuItem>
            <MenuItem key="/app/balance">
              <template #icon>
                <Icon type="mdi" :path="mdiCash " />
              </template>
              Balance
            </MenuItem>
            <MenuItem key="/app/api">
              <template #icon>
                <Icon type="mdi" :path="mdiCodeBlockBraces " />
              </template>
              API
            </MenuItem>
        </Menu>
    </div>
</template>