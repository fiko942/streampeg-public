<script setup>
import { defineProps, defineEmits, ref, watch } from 'vue'
import {
    Modal,
    Empty,
    Row,
    Col,
    BadgeRibbon
} from 'ant-design-vue'
import request from "@/utils/request.js";
import FileIcon from 'file-icons-vue'

const emits = defineEmits(['close', 'selectChange'])
const props = defineProps(['open', 'files'])
const availableFiles = ref([])
const selectedFiles = ref([])

watch(props, () => {
  if(props.open) {
    selectedFiles.value = props.files
    // Load the available files
    request('/storage/typedFiles', 'POST', { types: ['video/mp4'], folder: 'my_drive' }).then(({files}) => {
      availableFiles.value = files
    }).catch(err => {
      console.log(err.message || err)
    })
  } else {
    availableFiles.value = []
    selectedFiles.value = []
  }
})

const toggleSelectFile = alias => {
  const i = selectedFiles.value.findIndex(x => x === alias)
  if(i < 0) {
    selectedFiles.value.push(alias)
  } else {
    selectedFiles.value.splice(i, 1)
  }
  emits('selectChange', selectedFiles.value)
}
</script>

<template>
  <Modal :open="open" @cancel="emits('close')"
    :centered="true"
    okText="Pilih"
    cancelText="Tutup"
     title="Pilih File"
     :okButtonProps="{ disabled: selectedFiles.length < 1, display: 'none', style: 'display: none;' }"
     :cancelButtonProps="{ type: 'primary' }"
     @ok="emits('select', selectedFiles)"
  >
    <div v-if="availableFiles.length < 1">
      <Empty description="Tidak ada file video dengan format .mp4" />
    </div>
    <div v-else-if="availableFiles.length > 0" class="files">
      <Row style="gap: 10px; max-height: 300px; overflow-y: auto">
        <Col :title="file.originalName" style="width: 140px; max-width: 145px" flex="auto" :class="`py-2 px-2 cursor-pointer rounded-lg ${selectedFiles.includes(file.alias) ? 'bg-blue-300 hover:bg-blue-200' : 'hover:bg-gray-200 bg-gray-300'}`" v-for="file in availableFiles" :key="file.alias" :id="file.alias"
             @click="toggleSelectFile(file.alias)"
        >
          <FileIcon :name="file.originalName" class="flex items-center w-fit mx-auto" :width="50" :height="50" />
          <div class="filename whitespace-nowrap max-w-full overflow-hidden overflow-ellipsis">{{ file.originalName }}</div>
        </Col>
      </Row>
    </div>
  </Modal>
</template>

<script>
export default {
    props: {
        files: { type: String, required: true },
        open: { type: Boolean, required: true }
    }
}
</script>