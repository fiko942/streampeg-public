<script setup>
import { defineProps, watch, defineEmits, ref } from 'vue'
import { Drawer, message, Divider } from 'ant-design-vue'
import request from '@/utils/request';
import FileIcon from 'file-icons-vue'
import formatBytes from '@/utils/formatBytes';
import moment from 'moment-timezone'
import 'moment/locale/id'

const props = defineProps(['alias', 'open'])
const detail = ref(null)
const emits = defineEmits(['close'])

watch(props, () => {
    if (props.open && props.alias) {
        request('/storage/fileInformation', "POST", { alias: props.alias })
            .then(data => {
                detail.value = data
            })
            .catch(err => {
                console.error(err.message || err)
                message.error(`Failed for load file information: ${err.message || err}`)
            })
    } else {
        detail.value = null
    }
})
</script>

<template>
    <Drawer :open="open" @close="emits('close')" title="Informasi File" placement="right">
        <div v-if="detail !== null">
            <!-- filename with the icon -->
             <div class="flex gap-2">
                <FileIcon :name="detail.filename.original" :width="30" :height="30" />
                <div class="text text-sm font-bold text-gray-600">{{ detail.filename.original }}</div>
             </div>
             <Divider />
             <div class="informations flex-col flex gap-3">
                <div class="information">
                    <div class="name text-xs text-gray-500 font-bold">Tipe</div>
                    <div class="value text-xs font-bold text-gray-600">{{ detail.mimeType }}</div>
                </div>
                <div class="information">
                    <div class="name text-xs text-gray-500 font-bold">Ukuran</div>
                    <div class="value text-xs font-bold text-gray-600">{{ formatBytes(detail.size, 1) }}</div>
                </div>
                <div class="information">
                    <div class="name text-xs text-gray-500 font-bold">Diupload</div>
                    <div class="value text-xs font-bold text-gray-600">{{ moment(detail.uploaded * 1000).format('MMMM, D YYYY HH:mm') }}</div>
                </div>
             </div>
        </div>
    </Drawer>
</template>

<script>    import formatBytes from '@/utils/formatBytes';


export default {
    name: "FileInformation",
    props: {
        alias: {
            type: String,
            required: true
        },
        open: { type: Boolean, required: true }
    }
}
</script>