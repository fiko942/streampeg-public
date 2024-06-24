<script setup>
    import { Modal, Input, Checkbox, DatePicker, InputNumber } from 'ant-design-vue'
    import { ref, watch } from 'vue'
    import validator from 'validator'
    import FileChooser from './FileChooser.vue'
    
    const name = ref('')
    const scheduling = ref(false)
    const schedule = ref(null) // date object of schedule
    const files = ref([])
    const chooseFileOpen = ref(false)

    const errors = ref({
        name: 'Nama terlalu pendek',
        schedule: null
    })

    watch([name, schedule, scheduling], () => {
        errors.value.name = validator.isEmpty(name.value.trim()) ? 'Nama terlalu pendek' : null
        if(scheduling) {
            if(schedule.value === null) {
                errors.value.schedule = 'Silahkan atur waktu'
            } else {
                errors.value.schedule = null
            }
        } else {
            errors.value.schedule = null
        }
    })
</script>

<template>
    <Modal :open="open"
        title="Buat Tugas"
        centered
        :width='500'
        cancelText="Batal"
        okText="Buat"
        :onCancel="() => this.$emit('closed')"
    >
      <FileChooser :open="chooseFileOpen" :files="files"
        @close="chooseFileOpen = false"
      />
        <div class="flex flex-col gap-4 py-4">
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
                    <Checkbox>Acak</Checkbox>
                    <div>
                        <div class="text-xs text-gray-400">Ulangi</div>
                        <InputNumber
                            :keyboard="true"
                            :min="1"
                            class="mt-1"
                        />
                    </div>
                    <button class="bg-gray-300 rounded-lg px-3 py-1 hover:bg-gray-400" @click="chooseFileOpen = true">Pilih File</button>
                </div>
            </div>
            <div class="flex flex-col">
                <div class="w-fit flex text-sm font-bold mb-1 text-gray-600">Streamkey</div>
                <div class="flex items-end gap-3">
                    <Input
                        class="flex items-center w-full"
                        placeholder="Streamkey"
                    />
                </div>
            </div>
        </div>
    </Modal>
</template>