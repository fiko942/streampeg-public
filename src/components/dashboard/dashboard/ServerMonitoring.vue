<script setup>
  import {onMounted, ref, watch, onUnmounted} from 'vue'
  import moment from 'moment-timezone'
  import request from '@/utils/request.js'
  import {
    Chart as ChartJS,
    Title,
    Tooltip,
    Legend,
    BarElement,
    CategoryScale,
    LinearScale,
  } from 'chart.js'
  import { Bar } from 'vue-chartjs'

  ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale)

  const refreshInterval = ref(null)
  const data = ref([])

  onMounted(() => {
    refreshInterval.value = setInterval(() => {
        refresh()
    }, 15000)
  })

  onUnmounted(() => {
    if(refreshInterval.value) {
      clearInterval(refreshInterval.value)
      refreshInterval.value = null
    }
  })

  watch(data, () => {
    console.log(data.value.map(x => x.usedCpu))
  })

  const refresh = () => {
    request('/device/performanceReports?days=1')
        .then(x => data.value = x)
        .catch(err => console.error(err))
  }

  refresh()

</script>

<template>
    <div class="w-full">
      <Bar :data="{
      labels: data.map(x => moment(x.at*1000).format('DD MMMM HH:mm')),
      datasets: [
          {
            label: 'CPU Usage',
            backgroundColor: '#f87979',
            data: data.map(x => x.usedCpu),
          }
      ]
    }" :options="{responsive: true, maintainAspectRatio: true}" />
    </div>
      <Bar :data="{
      labels: data.map(x => moment(x.at*1000).format('DD MMMM HH:mm')),
      datasets: [
          {
            label: 'Memory Usage',
            backgroundColor: 'green',
            data: data.map(x => x.memory.percentage),
          }
      ]
    }" :options="{responsive: true, maintainAspectRatio: true, cutout: 64}" />
  <Bar :data="{
      labels: data.map(x => moment(x.at*1000).format('DD MMMM HH:mm')),
      datasets: [
          {
            label: 'DISK Usage',
            backgroundColor: 'orange',
            data: data.map(x => x.disk.percentage),
          }
      ]
    }" :options="{responsive: true, maintainAspectRatio: true, cutout: 64}" />
  <Bar :data="{
      labels: data.map(x => moment(x.at*1000).format('DD MMMM HH:mm')),
      datasets: [
          {
            label: 'Network Usage',
            backgroundColor: 'purple',
            data: data.map(x => x.networkUsage),
          }
      ]
    }" :options="{responsive: true, maintainAspectRatio: true, cutout: 64}"  />
</template>