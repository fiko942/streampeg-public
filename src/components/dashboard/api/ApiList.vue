<script setup>
import { defineProps, ref, defineEmits, watch, onMounted } from "vue";
import moment from "moment-timezone";
import { useClipboard } from "@vueuse/core";
import resetApiKey from "@/utils/resetApiKey";
import { message, Progress, Switch } from "ant-design-vue";
import setApiActiveState from "@/utils/setApiActiveState";

const hiddenDisplayedSecretKey = "****-****-****-****";
const props = defineProps(["api"]);
const displayedSecretKey = ref(hiddenDisplayedSecretKey);
const { copy, copied } = useClipboard();
const emit = defineEmits(['refresh'])

const reseting = ref(false);
const activeLoading = ref(false)
const percentageUsage = ref(0)

const calculatePercentageUsage = () => {
  percentageUsage.value = Math.round((props.api.usage / props.api.limit) * 100)
}

const showHideToggle = () => {
  displayedSecretKey.value === hiddenDisplayedSecretKey
    ? (displayedSecretKey.value = props.api.secretKey)
    : (displayedSecretKey.value = hiddenDisplayedSecretKey);
};

watch(props, () => {
    showHideToggle()
    showHideToggle()
    calculatePercentageUsage()
})

const reset = () => {
  if (window.confirm("Apakah anda yakin ingin melakukan reset api key ?")) {
    reseting.value = true;
    resetApiKey(props.api.id)
      .then((data) => {
        reseting.value = false;
        message.info('API key telah direset')
        emit('refresh')
    })
      .catch((err) => {
        message.error(err.message || err);
        reseting.value = false;
      })
      .finally(() => (reseting.value = false));
  }
};

const handleActiveChange = (state) => {
  const id = props.api.id
  console.log({state, id})
  activeLoading.value = true
  setApiActiveState(id, state)
  .then(() => {
    emit('refresh')
  })
  .finally(() => {
    activeLoading.value = false
  })
  .catch(err => {
    message.error(err.message ? err.message : err)
  })
}

onMounted(calculatePercentageUsage)
</script>

<template>
  <div
    class="bg-white shadow-lg rounded-3xl px-5 py-3 hover:shadow-xl duration-100 ease-in-out"
  >
    <div class="flex">
      <div class="w-full">
        <div class="text-xl text-gray-800 font-bold">
          {{ api.label }}
        </div>
      </div>
      <div>
        <div class="whitespace-nowrap text-gray-600 text-sm">
          {{ moment(api.created * 1000).format("dddd, D MMMM YYYY") }}
        </div>
      </div>
    </div>
    <div class="flex items-center mt-2">
      <span>Secret KEY: {{ displayedSecretKey }}</span>
      <div class="flex items-center ml-4 gap-2">
        <div
          @click="showHideToggle"
          class="cursor-pointer text-blue-500 text-sm hover:underline"
        >
          {{
            displayedSecretKey === hiddenDisplayedSecretKey ? "Show" : "Hide"
          }}
        </div>
        <div
          class="cursor-pointer text-blue-500 text-sm hover:underline"
          @click="copy(api.secretKey)"
        >
          {{ copied ? "Copied!" : "Copy" }}
        </div>
        <div
          class="cursor-pointer text-red-500 text-sm hover:underline"
          @click="reset"
          v-if="!reseting"
        >
          Reset
        </div>
      </div>
    </div>
    <Progress :percent="percentageUsage" :format="() => `${api.stats.usage}/${api.stats.limit} Usage`" 
        class="w-11/12"
      />
    <!-- <div class="flex items-center gap-3">
      <div class="font-bold text-lg text-gray-500">Active: </div> -->
      <!-- <Switch :checked="api.active" @change="handleActiveChange" 
        :disabled="activeLoading"
      /> -->
    <!-- </div> -->
  </div>
</template>

<script>
export default {
  props: ["api"],
  emits: ['refresh']
};
</script>
