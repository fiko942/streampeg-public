<script setup>
    import { onMounted, onUnmounted, ref } from 'vue'
    import request from '@/utils/request';
    import formatRupiah from '@/utils/formatRupiah';

    const int = ref(null)
    const balance = ref(0)

    const refreshBalance = () => {
        request('/balance/get')
            .then(data => {
                balance.value = data
            })
            .catch(console.error)
    }

    onMounted(() => {
        refreshBalance()
        int.value = setInterval(refreshBalance, 25000)
    })

    onUnmounted(() => clearInterval(int.value))
</script>

<template>
    <div class="bg-yellow-100 px-2 rounded-lg flex items-center gap-2">
        <router-link to='/app/balance?target=deposit'>
            <div class="text text-xs font-bold text-yellow-900 py-1 hover:underline cursor-pointer">{{ formatRupiah(balance) }}</div>
        </router-link>
    </div>
</template>