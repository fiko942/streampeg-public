<script setup>
    import DashboardContainer from '../container/index.vue'
    import { ref, onMounted, onUnmounted } from 'vue'
    import emptyBox from '@/assets/images/ilustration/empty-box.png'
    import config from '@/config'
    import CreateTaskDialog from './CreateTaskDialog.vue'

    const tasks = ref([])
    const createTaskOpen = ref(false)
    const handleTaskClose = () => createTaskOpen.value = false
</script>

<template>
    <CreateTaskDialog 
        :open="createTaskOpen"
        @closed="handleTaskClose"
        ></CreateTaskDialog>
    <DashboardContainer>
        <!-- If tasks is empty -->
        <div v-if="tasks.length < 1" class="w-fit mt-20 mx-auto"> 
            <img :src="emptyBox" alt="Empty task" class="w-60 ml-8" />
            <div class="text-lg w-fit text-center mx-auto mt-2">Anda belum mempunyai tugas</div>
            <p class="text-sm text-center">Buat tugas untuk memulainya</p>
            <button class="bg-black text-white mt-5 flex mx-auto px-3 py-1 rounded-lg shadow-xl hover:bg-gray-700" @click="() => createTaskOpen = true">Buat Tugas</button>
        </div>
    </DashboardContainer>
</template>