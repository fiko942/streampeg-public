<script setup>
  import Container from '@/components/dashboard/container/index.vue'
  import {onMounted, ref, watch} from 'vue'
  import {
    Tabs,
    TabPane,
    Empty,
    Button
  } from 'ant-design-vue'
  import formatRupiah from '@/utils/formatRupiah.js'
  import Icon from '@jamescoyle/vue-icon'
  import {
    mdiCashPlus,
    mdiCashMinus
  } from '@mdi/js'
  import request from '@/utils/request.js'
  import moment from 'moment-timezone'
  import DepositDialog from './DepositDialog.vue'

  onMounted(() => {
    const params = new URL(document.location).searchParams
    if(params.has('target') && params.get('target') === 'deposit') {
      depositOpen.value = true
    }
  })

  const filters = ref([
    {
      name: "Semua",
      key: "all"
    },
    {
      name: "Saldo Keluar",
      key: "expense"
    },
    {
      name: "Saldo Masuk",
      key: "income"
    }
  ])
  const activeFilter = ref('all')
  const page = ref(0)
  const income = ref(0)
  const expense = ref(0)
  const data = ref([])
  const loading = ref(false)
  const depositOpen = ref(false)
  const hasMore = ref(true)

  const getData = () => {
    loading.value = true
    request('/balance/transactionHistory', 'POST', {
      page: page.value,
      type: activeFilter.value
    })
        .then(items => {
          data.value = [...items, ...data.value].sort((b, a) => a.at - b.at)
          hasMore.value = items.length > 0
        })
        .catch(err => console.error(err.message || err))
        .finally(() => loading.value = false)
  }

  watch(activeFilter, () => {
    data.value = []
    page.value = 0
    getData()
  })

  onMounted(getData)

  const loadMore = () => {
    page.value++
    getData()
  }
</script>

<template>
  <DepositDialog :open="depositOpen"
    @close="depositOpen = false"
  />
  <Container>
    <div class="flex items-center">
      <!--   Deposit section   -->
      <div class="pl-4">
        <Button class="" @click="depositOpen = true">Deposit</Button>
      </div>

      <Tabs class="w-fit mx-auto flex mt-2" :activeKey="activeFilter" @change="e => activeFilter = e" :disabled="loading">
        <TabPane v-for="filter in filters" :key="filter.key" :id="filter.key" :tab="filter.name"></TabPane>
      </Tabs>

<!--      <div class="flex items-center w-fit ml-auto mr-4 gap-4">
        <div class="px-3 py-1 flex items-center gap-2 bg-red-100 border-red-400 border-2 rounded-lg">
          <Icon :path="mdiCashMinus" type="mdi" class="text-red-800" />
          <div class="text-red-800">{{ formatRupiah(expense) }}</div>
        </div>
        <div class="px-3 py-1 flex items-center gap-2 bg-green-100 border-green-400 border-2 rounded-lg">
          <Icon :path="mdiCashPlus" type="mdi" class="text-green-800" />
          <div class="text-green-800">{{ formatRupiah(income) }}</div>
        </div>
      </div>-->
    </div>
    <div v-if="data.length < 1" class="flex items-center w-fit mt-32 mx-auto">
      <Empty description="Tidak ada transaksi" />
    </div>
    <div v-else-if="data.length > 0" class="flex flex-col gap-1 mx-auto w-fit mt-4">
      <div class="bg-white rounded-lg shadow-3xl px-2 py-1" v-for="item in data" style="width: 300px; max-width: 100%">
        <div class="font-bold text-sm text-gray-600">{{ item.title }}</div>
        <p class="text-xs text-gray-500">{{ item.description }}</p>
        <div class="flex items-center w-full mt-3">
          <div class="text-xs text-gray-400">{{ moment(item.at * 1000).tz('Asia/Jakarta').format('MMMM, D YYYY HH:mm') }}</div>
          <div :class="`flex w-fit ml-auto mr-0 text-xs ${item.amount < 1 ? 'text-red-500' : 'text-green-500'}`">{{ formatRupiah(item.amount) }}</div>
        </div>
      </div>
    </div>
    <Button class="flex mx-auto w-fit mt-4" :disabled="loading" v-if="hasMore" :loading="loading" @click="loadMore()">Muat lainnya</Button>
  </Container>
</template>