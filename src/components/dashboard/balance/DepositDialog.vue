<script setup>
  import {
    Modal,
    Input,
    Alert
  } from 'ant-design-vue'
  import { defineEmits, defineProps, watch, ref, onMounted } from 'vue'
  import formatRupiah from '@/utils/formatRupiah.js'
  import extractNumber from '@/utils/extractNumbers.js'
  import request from '@/utils/request.js'

  const emits = defineEmits(['close'])
  const props = defineProps(['open'])
  const errors = ref({
    amount: 'Minimal Deposit: ' + formatRupiah(75000)
  })

  const amount = ref(formatRupiah(0))
  const loading = ref(false)
  const error = ref(null)
  const transactions = ref([])
  const midtransClientKey = ref('Mid-client--D1CkA4NJpEV_trY')
  const midtransScript = ref(null)

  watch(amount, () => {
    // Validasi error terlalu rendah
    const v = extractNumber(amount.value)
    errors.value.amount = v < 75000 ? 'Minimal Deposit: ' + formatRupiah(75000) : null
  })

  const putSrcSnapMidtrans = () => {
    const src = 'https://app.midtrans.com/snap/snap.js'
    const script = document.createElement('script')
    script.src = src
    script.setAttribute('data-client-key', midtransClientKey.value)
    script.async = true
    document.body.appendChild(script)
    midtransScript.value = script
  }

  watch(props, () => {
    if(props.open) {
      refreshTransactions()
      putSrcSnapMidtrans()
    } else {
      if(midtransScript.value) { document.body.removeChild(midtransScript.value) }
    }
  })

  const refreshTransactions = () => {
    request('/balance/transactions', 'GET')
        .then(data => {
          console.log(data)
          transactions.value = data
        })
        .catch(err => console.error(err.message || err))
  }

  const deposit = () => {
    loading.value = true
    error.value = null
    request('/balance/deposit', 'POST', { amount: extractNumber(amount.value) })
        .then(data => {
          refreshTransactions()
          amount.value = formatRupiah(0)
        })
        .catch(err => error.value = err.message ? err.message : err)
        .finally(() => loading.value = false)
  }

  const cancelTransaction = (id) => {
    request('/balance/cancelTransaction', 'POST', { id })
        .then(() => {
          refreshTransactions()
        }).catch(err => console.error(err.message || err))
  }

  const removeTransaction = id => {
    request('/balance/removeTransaction', 'POST', { id })
        .then(() => {
          refreshTransactions()
        }).catch(err => console.error(err.message || err))
  }

  const pay = token => {
    window.snap.pay(token)
  }
</script>

<template>
  <Modal :open="open" @cancel="emits('close')"
    centered="1"
    :width="300"
    title="Deposit"
   cancelText="Batal"
   okText="Deposit"
   :okButtonProps="{ disabled: Object.values(errors).filter(x => x !== null).length > 0, loading: loading }"
   @ok="deposit()"
  >
    <!--  Transactions  -->
    <div v-if="transactions.length > 0" class="flex flex-col gap-1 mb-4">
      <div v-for="transaction in transactions" :key="transaction.token" :id="transaction.token" class="flex items-center w-full hover:bg-gray-300 px-1">
        <div class="flex items-center w-full font-bold text-green-600">{{ formatRupiah(transaction.amount) }}</div>
        <div class="flex items-center w-fit ml-auto mr-0 gap-1" v-if="transaction.status === 'waiting_payment'">
          <button class="px-3 bg-red-500 text-white hover:bg-red-400" @click="cancelTransaction(transaction.id)">Batal</button>
          <button class="px-3 bg-green-600 text-white hover:bg-green-500" @click="pay(transaction.token)">Bayar</button>
        </div>
        <div class="flex items-center w-fit ml-auto mr-0 gap-1" v-else>
          <button class="px-3 bg-red-500 text-white hover:bg-red-400" @click="removeTransaction(transaction.id)">Hapus</button>
        </div>
      </div>
    </div>
    <div>
      <Alert :message="error" v-if="error" type="error" class="mb-4"></Alert>
      <div class="text-sm text-gray-700">Nominal</div>
      <Input type="text" :value="amount" @change="e => amount = formatRupiah(extractNumber(e.target.value))" />
      <div v-if="errors.amount" class="text-red-600 text-xs">{{ errors.amount }}</div>
    </div>
  </Modal>
</template>

<script>
export default {
  props: {
    open: {
      type: Boolean,
      required: true
    }
  }
}
</script>