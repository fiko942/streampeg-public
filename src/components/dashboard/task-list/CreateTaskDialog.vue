<script setup>
    import { Modal, Input, Checkbox, DatePicker, InputNumber, message, Alert } from 'ant-design-vue'
    import { ref, watch, defineEmits, defineProps } from 'vue'
    import validator from 'validator'
    import FileChooser from './FileChooser.vue'
    import request from '@/utils/request.js'
    import youtube from '@/assets/icon/youtube.png'
    import facebook from '@/assets/icon/facebook.png'
    import custom from '@/assets/icon/custom.png'
    import dayjs from 'dayjs'
    import formatSecondsToIndonesian from '@/utils/formatSecondsToIndonesian.js'
    
    const name = ref('')
    const scheduling = ref(false)
    const schedule = ref(null) // date object of schedule
    const files = ref([])
    const chooseFileOpen = ref(false)
    const shuffleFile = ref(false)
    const streamKey = ref('')
    const loading = ref(false)
    const emits = defineEmits(['closed'])
    const props = defineProps(['open'])
    const infiniteLoop = ref(false)
    const platforms = ref([
      { name: "YouTube", url: "rtmp://a.rtmp.youtube.com/live2/", icon: youtube, key: "YOUTUBE" },
      { name: "Facebook", url: "rtmps://live-api-s.facebook.com:443/rtmp/", icon: facebook, key: "FACEBOOK" },
      { name: "Custom", url: "", icon: custom, key: "CUSTOM" }
    ])


    const platformKey = ref('YOUTUBE')
    const platformUrl = ref(platforms.value[0].url)
    const autoStopAt = ref(null)
    const estDurationText = ref(null)
    const estDurationTextInterval = ref(null)
    const catchCreateCauseDiffStop = ref(false)

    const intervalEstDurationText = () => {
      if(autoStopAt.value) {
        const startTime = (scheduling.value === false ? dayjs().unix() : schedule.value === null ? null : schedule.value.unix())
        const endTime = autoStopAt.value.unix()
        if(startTime === null) { 
          estDurationText.value = null
          return
        }

        const diff = endTime - startTime
        catchCreateCauseDiffStop.value = diff < 1
        estDurationText.value = 'Est. Durasi: ' + formatSecondsToIndonesian(diff)
      } else {
        estDurationText.value = null
        catchCreateCauseDiffStop.value = false
      }
    }

    watch(props, () => {
      if(props.open) {
        intervalEstDurationText()
        estDurationTextInterval.value = setInterval(intervalEstDurationText, 1000)
      } else {
        if(estDurationTextInterval.value) {
          clearInterval(estDurationTextInterval.value)
        }
      }
    })

    watch(platformKey, () => {
      const i = platforms.value.findIndex(x => x.key === platformKey.value)
      if(i>=0) {
        platformUrl.value = platforms.value[i].url
      }
    })

    watch([platformKey, platformUrl, streamKey], () => {
      const valid = validator.isURL(platformUrl.value, { protocols: ['rtmp', 'rtmps'] })
      errors.value.streamUrl = valid ? null : 'Url tidak valid'
    })
    
    watch(platformKey, () => {
      const item = platforms.value.find(x => x.key === platformKey.value)
      platformUrl.value = item.url
    })

    const errors = ref({
        name: 'Nama terlalu pendek',
        schedule: null,
        file: 'Pilih file terlebih dahulu',
        streamKey: 'Wajib diisi',
        streamUrl: null
    })

    watch(streamKey, () => {
      errors.value.streamKey = streamKey.value.trim().length < 1 ? 'Wajib diisi' : null
    })

    watch([files.value, shuffleFile], () => {
      if(files.value.length < 1) { errors.value.file = 'Pilih file terlebih dahulu' }
      else { errors.value.file = null }
    })

    watch([name, schedule, scheduling], () => {
        errors.value.name = validator.isEmpty(name.value.trim()) ? 'Nama terlalu pendek' : null
        if(scheduling.value) {
            if(schedule.value === null) {
                errors.value.schedule = 'Silahkan atur waktu'
            } else {
                errors.value.schedule = null
            }
        } else {
            errors.value.schedule = null
        }
    })

    const createTask = () => {
      loading.value = true
      request('/task/create', 'POST', {
        name: name.value.trim(),
        schedule: scheduling.value ? schedule.value.unix() : null,
        shuffleFile: shuffleFile.value,
        aliases: files.value,
        streamKey: streamKey.value,
        infiniteLoop: infiniteLoop.value,
        platformKey: platformKey.value,
        platformUrl: platformUrl.value,
        autoStopAt: autoStopAt.value === null ? null : autoStopAt.value.unix()
      }).then(() => {
        emits('closed')
      }).catch(err => {
        message.error(err.message ? err.message : err)
      }).finally(() => {
        loading.value = false
      })
    }

    const handleAutoStopToggle = () => {
      if(autoStopAt.value === null) {
        autoStopAt.value = dayjs().add(11, 'hours').add(30, 'minutes')
      } else {
        autoStopAt.value = null
      }
    }
</script>

<template>
    <Modal :open="open"
      title="Buat Tugas"
      centered
      :width='500'
      cancelText="Batal"
      okText="Buat"
      :onCancel="() => emits('closed')"
       :okButtonProps="{ disabled: Object.values(errors).findIndex(x => typeof x === 'string') >= 0 || loading || catchCreateCauseDiffStop }"
       @ok="createTask()"
    >
      <FileChooser :open="chooseFileOpen" :files="files"
        @close="chooseFileOpen = false"
        @selectChange="_files => files = _files"
      />
        <div class="flex flex-col gap-4 py-4">
          <Alert message="Tugas hanya dapat dihapus pada saat berhenti, jika sedang berjalan / scheduling hal tersebut tidak dapat dilakukan." type="info"></Alert>
            <div class="flex flex-col">
                <div class="w-fit flex text-sm font-bold mb-1 text-gray-600">Nama Tugas</div>
                <Input 
                    placeholder='Nama Tugas'
                    :value="name"
                    @keyup="e => name = e.target.value"
                />
                <p v-if="errors.name" class="text-xs text-red-700">{{ errors.name }}</p>
            </div>
            <div class="flex flex-col">
                <div class="w-fit flex text-sm font-bold mb-1 text-gray-600">Penjadwalan</div>
                <div class="flex items-center gap-4">
                    <Checkbox
                        :checked="scheduling"
                        @change="e => scheduling = e.target.checked"
                    >Aktif</Checkbox>
                    <DatePicker
                        :showTime="true"
                        placeholder="Pilih Waktu"
                        :value="schedule"
                        @change="e => schedule = e"
                        :disabled="!scheduling"
                        class="w-full"
                    />
                </div>
                <p v-if="errors.schedule" class="text-xs text-red-700">{{ errors.schedule }}</p>
            </div>
            <div class="flex flex-col">
                <div class="w-fit flex text-sm font-bold mb-1 text-gray-600">File</div>
                <div class="flex items-end gap-3">
                    <Checkbox :checked="shuffleFile" @change="e => shuffleFile = e.target.checked">Acak</Checkbox>
                    <Checkbox :checked="infiniteLoop" @change="e => infiniteLoop = e.target.checked">Infinite Loop</Checkbox>
                    <button class="bg-gray-300 rounded-lg px-3 py-1 hover:bg-gray-400" @click="chooseFileOpen = true">Pilih File ({{ files.length }})</button>
                </div>
                <p v-if="errors.file" class="text-xs text-red-700">{{ errors.file }}</p>
            </div>
            <div class="flex flex-col">
              <div class="w-fit flex text-sm font-bold mb-1 text-gray-600">Auto Stop</div>
              <div class="flex items-start gap-4">
                <Checkbox :checked="autoStopAt !== null" @change="handleAutoStopToggle()" class="w-fit flex mt-1">Aktif</Checkbox>
                <div>
                  <DatePicker
                      :showTime="true"
                      placeholder="Pilih Waktu"
                      :value="autoStopAt"
                      @change="e => autoStopAt = e"
                      :disabled="autoStopAt === null"
                      class="w-full"
                  />
                  <div v-if="estDurationText !== null" :class="`text-${catchCreateCauseDiffStop ? 'red' : 'gray'}-500 text-xs mt-0.5`">{{ estDurationText }}</div>
                </div>
              </div>
            </div>
            <div class="flex flex-col">
                <div class="w-fit flex text-sm font-bold mb-1 text-gray-600">Lanjutan</div>
                <div class="flex items-center gap-2">
                  <div @click="() => {
                    platformKey = platform.key
                  }" v-for="platform in platforms" :id="platformUrl.key" :class="`flex items-center gap-2 cursor-pointer w-fit py-0.5 px-2  rounded-lg border-2 ${platformKey === platform.key ? 'bg-blue-200 border-blue-500' : 'bg-gray-100'}`">
                    <img :src="platform.icon" class="w-5" />
                    <div class="text-gray-500 font-bold">{{ platform.name  }}</div>
                  </div>
                </div>
                <div class="flex items-end gap-3 mt-2">
                    <Input
                        class="flex w-full"
                        placeholder="Stream Key"
                        :value="streamKey"
                        @change="e => streamKey = e.target.value"
                    />
                </div>
                <p v-if="errors.streamKey" class="text-xs text-red-700">{{ errors.streamKey }}</p>

                <div class="flex items-end gap-3 mt-2" v-if="platformKey === 'CUSTOM'">
                    <Input
                        class="flex w-full"
                        placeholder="Stream URL"
                        :value="platformUrl"
                        @change="e => platformUrl = e.target.value"
                    />
                </div>
                <p v-if="errors.streamUrl" class="text-xs text-red-700">{{ errors.streamUrl }}</p>
            </div>
        </div>
    </Modal>
</template>