<script setup>
  import { ref, onMounted, onUnmounted } from 'vue'
  import request from '@/utils/request.js'
  import formatRupiah from '@/utils/formatRupiah.js'

  const refreshInterval = ref(null)
  const data = ref(null)
  const refresh = () => {
    request('/task/getTotalDecimalTodayStat', 'GET')
        .then(_res => {
          data.value = _res
        })
        .catch(err => console.error(err))
  }

  onMounted(() => {
    refresh()

    refreshInterval.value = setInterval(refresh, 30000)
  })

  onUnmounted(() => clearInterval(refreshInterval.value))

</script>

<template>
  <div class="rounded-lg py-3 px-8 w-fit mx-auto my-4">
    <table>
      <thead>
        <tr>
          <th colspan="2" class="text-gray-700">Data Hari Ini</th>
        </tr>
      </thead>
      <tbody class="pt-4" v-if="data">
      <tr class="hover:bg-gray-300">
        <td class="text-gray-700 text-sm">Jumlah Tugas <b>Berjalan</b></td>
        <td class="text-gray-900 font-bold text-sm pl-4">{{ data ? 0 : data.tasks.running }}</td>
      </tr>
      <tr class="hover:bg-gray-300">
        <td class="text-gray-700 text-sm">Jumlah Tugas <b>Menunggu Jadwal</b></td>
        <td class="text-gray-900 font-bold text-sm pl-4">{{ data ? 0 : data.tasks.pending }}</td>
      </tr>
      <tr class="hover:bg-gray-300">
        <td class="text-gray-700 text-sm">Jumlah Tugas <b>Berhenti</b></td>
        <td class="text-gray-900 font-bold text-sm pl-4">{{ data.tasks.stopped }}</td>
      </tr>
      <tr class="hover:bg-gray-300">
        <td class="text-gray-700 text-sm">Jumlah Pengguna</td>
        <td class="text-gray-900 font-bold text-sm pl-4">{{ data.users }}</td>
      </tr>
      <tr class="hover:bg-gray-300">
        <td class="text-gray-700 text-sm">Jumlah Deposit</td>
        <td class="text-gray-900 font-bold text-sm pl-4">{{formatRupiah(data.deposit)}}</td>
      </tr>
      <tr class="hover:bg-gray-300">
        <td class="text-gray-700 text-sm">Jumlah Pengurangan Saldo Dari Tugas</td>
        <td class="text-gray-900 font-bold text-sm pl-4">{{formatRupiah(data.decreasedSaldoByTask)}}</td>
      </tr>
      </tbody>
    </table>
  </div>
</template>
