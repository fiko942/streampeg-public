<script setup>
  import Container from '@/components/dashboard/container/index.vue'
  import { ref } from 'vue'
  import {
    Tabs,
    TabPane,
    Empty
  } from 'ant-design-vue'
  import formatRupiah from '@/utils/formatRupiah.js'
  import Icon from '@jamescoyle/vue-icon'
  import {
    mdiCashPlus,
    mdiCashMinus
  } from '@mdi/js'

  const filters = ref([
    {
      name: "Semua",
      key: "all"
    },
    {
      name: "Uang Keluar",
      key: "expense"
    },
    {
      name: "Uang Masuk",
      key: "income"
    }
  ])
  const activeFilter = ref('all')
  const page = ref(0)
  const income = ref(0)
  const expense = ref(0)

  const data = ref([])
</script>

<template>
  <Container>
    <div class="flex items-center">
      <div></div>

      <Tabs class="w-fit mx-auto flex mt-2">
        <TabPane v-for="filter in filters" :key="filter.key" :id="filter.key" :tab="filter.name"></TabPane>
      </Tabs>

      <div class="flex items-center w-fit ml-auto mr-2 gap-4">
        <div class="px-3 py-1 flex items-center gap-2 bg-red-100 border-red-400 border-2 rounded-lg">
          <Icon :path="mdiCashMinus" type="mdi" class="text-red-800" />
          <div class="text-red-800">{{ formatRupiah(expense) }}</div>
        </div>
        <div class="px-3 py-1 flex items-center gap-2 bg-green-100 border-green-400 border-2 rounded-lg">
          <Icon :path="mdiCashPlus" type="mdi" class="text-green-800" />
          <div class="text-green-800">{{ formatRupiah(income) }}</div>
        </div>
      </div>
    </div>
    <div v-if="data.length < 1" class="flex items-center w-fit mt-32 mx-auto">
      <Empty description="Tidak ada transaksi" />
    </div>
    <div v-else-if="data.length > 0">

    </div>
  </Container>
</template>