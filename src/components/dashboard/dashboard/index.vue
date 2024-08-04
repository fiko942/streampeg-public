<script setup>
import Container from '@/components/dashboard/container/index.vue'
import request from '@/utils/request.js'
import { onMounted, ref, onUnmounted } from 'vue'
import formatRupiah from '@/utils/formatRupiah.js'
import config from '@/config'
import Icon from '@jamescoyle/vue-icon'
import {
  mdiServer,
  mdiCash
} from '@mdi/js'
import ServerMonitoring from './ServerMonitoring.vue'
import TodayStat from './TodayStat.vue'

const userDetail = ref(null)
const refreshInterval = ref(null)
const profile = ref(null)

const refresh = () => {
  request('/session/userDashboardData', 'GET')
      .then(data => {
        userDetail.value = data
      })
      .catch(err => console.error(err.message))
}

const getProfile = () => {
  request('/user/profile', 'POST')
      .then(data => {
        profile.value = data
      }).catch(err => console.error(err.message || err))
}

onMounted(() => {
  refresh()
  getProfile()

  refreshInterval.value = setInterval(refresh, 15000)
})

onUnmounted(() => clearInterval(refreshInterval.value))
</script>

<template>
    <Container>
        <div v-if="userDetail !== null" class="px-6 mt-5 text-gray-600">
          Hai <b>{{ userDetail.name }}</b>, selamat datang di {{ config.app.name }}
        </div>
        <div class="flex flex-wrap justify-center gap-2 mt-9 mb-9" v-if="userDetail !== null">
          <div class="bg-white relative basis-1/2 lg:basis-1/4 xl:basis-1/5 p-4 rounded-2xl shadow-3xl hover:shadow-2xl duration-100 ease-in-out">
            <div class="flex items-center w-full">
              <div class="font-bold text-green-700">Tugas Berjalan</div>
            </div>
            <div class="flex items-center w-full mt-4">
              <Icon type="mdi" :path="mdiServer"  class="text-green-700" />
              <div class="text-green-700 font-bold ml-2 text-lg">{{ userDetail.runningTask }}x</div>
            </div>
            <p class="mt-1 text-sm text-green-600">{{ userDetail.runningTask }} tugas sedang berjalan.</p>
          </div>
          <div class="bg-white relative basis-1/2 lg:basis-1/4 xl:basis-1/5 p-4 rounded-2xl shadow-3xl hover:shadow-2xl duration-100 ease-in-out">
            <div class="flex items-center w-full">
              <div class="font-bold text-orange-700">Tugas Pending</div>
            </div>
            <div class="flex items-center w-full mt-4">
              <Icon type="mdi" :path="mdiServer"  class="text-orange-700" />
              <div class="text-orange-700 font-bold ml-2 text-lg">{{ userDetail.scheduledTask }}x</div>
            </div>
            <p class="mt-1 text-sm text-orange-600">{{ userDetail.scheduledTask }} tugas sedang menunggu waktu penjadwalan untuk dimulai.</p>
          </div>
          <div class="bg-white relative basis-1/2 lg:basis-1/4 xl:basis-1/5 p-4 rounded-2xl shadow-3xl hover:shadow-2xl duration-100 ease-in-out">
            <div class="flex items-center w-full">
              <div class="font-bold text-yellow-600">Saldo</div>
            </div>
            <div class="flex items-center w-full mt-4">
              <Icon type="mdi" :path="mdiCash"  class="text-yellow-600" />
              <div class="text-yellow-600 font-bold ml-2 text-lg">{{ formatRupiah(userDetail.balance) }}</div>
            </div>
            <p class="mt-1 text-sm text-yellow-500">Anda telah menghabiskan saldo sebanyak <b class="whitespace-nowrap">{{ formatRupiah(userDetail.expensesToday) }}</b> hari ini.</p>
            <div class="flex items-center w-full mt-2 gap-2">
              <router-link to="/app/balance?target=deposit" class="text-sm hover:underline bg-yellow-700 py-0.5 text-white px-2 rounded-lg">Deposit</router-link>
              <router-link to="/app/balance" class="text-sm hover:underline text-white px-2 rounded-lg border-2 border-yellow-700 text-yellow-700">Lihat Detil</router-link>
            </div>
          </div>
        </div>
        <TodayStat v-if="profile  && profile.status === 4004" />
        <ServerMonitoring v-if="profile && profile.status === 4004" />
    </Container>
</template>