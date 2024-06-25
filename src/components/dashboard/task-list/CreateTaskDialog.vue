<script setup>
    import { Modal, Input, Checkbox, DatePicker, InputNumber, message, Alert } from 'ant-design-vue'
    import { ref, watch, defineEmits } from 'vue'
    import validator from 'validator'
    import FileChooser from './FileChooser.vue'
    import request from '@/utils/request.js'
    
    const name = ref('')
    const scheduling = ref(false)
    const schedule = ref(null) // date object of schedule
    const files = ref([])
    const chooseFileOpen = ref(false)
    const shuffleFile = ref(false)
    const repeatFile = ref(1)
    const streamKey = ref('')
    const loading = ref(false)
    const emits = defineEmits(['closed'])

    const errors = ref({
        name: 'Nama terlalu pendek',
        schedule: null,
        file: 'Pilih file terlebih dahulu',
        streamKey: 'Wajib diisi'
    })

    watch(streamKey, () => {
      errors.value.streamKey = streamKey.value.trim().length < 1 ? 'Wajib diisi' : null
    })

    watch([files.value, shuffleFile, repeatFile], () => {
      if(repeatFile.value === null || repeatFile.value < 1) { errors.value.file = 'Ulangi tidak valid' }
      else if(files.value.length < 1) { errors.value.file = 'Pilih file terlebih dahulu' }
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
        repeatFile: repeatFile.value,
        aliases: files.value,
        streamKey: streamKey.value,
      }).then(() => {
        emits('closed')
      }).catch(err => {
        message.error(err.message ? err.message : err)
      }).finally(() => {
        loading.value = false
      })
    }
</script>

<template>
    <Modal :open="open"
      title="Buat Tugas"
      centered
      :width='500'
      cancelText="Batal"
      okText="Buat"
      :onCancel="() => this.$emit('closed')"
       :okButtonProps="{ disabled: Object.values(errors).findIndex(x => typeof x === 'string') >= 0 || loading }"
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
                    <div>
                        <div class="text-xs text-gray-400">Ulangi</div>
                        <InputNumber
                            :keyboard="true"
                            :min="1"
                            class="mt-1"
                            :value="repeatFile"
                            @change="e => repeatFile = e"
                        />
                    </div>
                    <button class="bg-gray-300 rounded-lg px-3 py-1 hover:bg-gray-400" @click="chooseFileOpen = true">Pilih File ({{ files.length }})</button>
                </div>
                <p v-if="errors.file" class="text-xs text-red-700">{{ errors.file }}</p>
            </div>
            <div class="flex flex-col">
                <div class="w-fit flex text-sm font-bold mb-1 text-gray-600">Streamkey</div>
                <div class="flex items-end gap-3">
                    <Input
                        class="flex items-center w-full"
                        placeholder="Streamkey"
                        :value="streamKey"
                        @change="e => streamKey = e.target.value"
                    />
                </div>
                <p v-if="errors.streamKey" class="text-xs text-red-700">{{ errors.streamKey }}</p>
            </div>
        </div>
    </Modal>
</template>