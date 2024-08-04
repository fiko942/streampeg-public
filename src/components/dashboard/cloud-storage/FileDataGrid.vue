<script setup>
import { onMounted, onUnmounted, ref, defineEmits } from 'vue'
import {
    Table,
    Tooltip,
    Dropdown,
    Modal,
    message
} from "ant-design-vue"
import FileIcon from 'file-icons-vue'
import Icon from '@jamescoyle/vue-icon'
import {
    mdiAccountMultiple,
    mdiDotsVertical,
    mdiOpenInNew,
    mdiDownload,
    mdiShareVariantOutline,
    mdiInformationOutline,
    mdiTrashCan,
    mdiRestore 
} from '@mdi/js'
import moment from 'moment-timezone'
import config from '@/config'
import Cookies from 'vue-cookies'
import request from '@/utils/request'

const emits = defineEmits(['onLoadMore', 'onShare', 'onFileInformation', 'removeFile', 'refresh'])

const columns = [
    {
        title: "Name",
        key: "name",
    },
    {
        title: "Upload",
        key: "uploaded",
        fixed: 'right',
        align: 'right',
        width: 250
    },
    {
        title: "",
        key: "action",
        fixed: 'right',
        align: 'right',
        width: 50,
    }
]

const screenSize = ref({width: window.innerWidth, height: window.innerHeight})

const handleResize = () => {
    screenSize.value = {width: window.innerWidth, height: window.innerHeight}
}

const handleTableScroll = (e) => {
    let maxScroll = e.target.scrollHeight - e.target.clientHeight
      let currentScroll = e.target.scrollTop
      if (currentScroll === maxScroll) {
        emits('onLoadMore')
      }
}

onMounted(() => {
    window.addEventListener('resize', handleResize)
    document.querySelector('.ant-table-body').addEventListener('scroll', handleTableScroll)
})
onUnmounted(() => {
    window.removeEventListener('resize', handleResize)
    try {
        document.querySelector('.ant-table-body').removeEventListener('scroll', handleTableScroll)
    } catch(err) {}
})

const openPreview = alias => {
    const url = `${config.api.base}/storage/preview/${alias}?h=${Cookies.get('session')}`
    window.open(url, '_blank')
}

const download = alias => {
    const url = `${config.api.base}/storage/download/${alias}`
    window.location.href = url
}

const deletePermanently = r => {
    
    Modal.confirm({
        title: "Konfirmasi",
        content: `Anda yakin ingin menghapus file "${r.originalName}" secara permanen ?`,
        okText: "Ya",
        cancelText: "Batal",
        onOk() {
            setTimeout(() => {
              emits('refresh', r.alias)
            }, 2000)
            request('/storage/remove', 'POST', { aliases: [r.alias] })
            .then(() => {

            })
            .catch(err => {
              message.error(err.message ? err.message : err)
            })
        }
    })
}
</script>

<template>
    <Table v-if="files.length > 0" class="mt-4 file-data-grid" :dataSource="files" :columns="columns" rowKey="alias" :pagination="false"
            :scroll="{ y: screenSize.height - 195, x: screenSize.height -1000 }"
            size="small"
        >
        <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'name'">
                <div class="file flex items-center gap-2">
                    <FileIcon :name="record.originalName" width="30" height="30" />
                    <div class="name font-semibold text-sm text-gray-700">{{ record.originalName }}</div>
                    <Tooltip title="Shared" :arrow="false"
                        v-if="record.publicAccess"
                    >
                        <Icon type="mdi" :path="mdiAccountMultiple" class="text-gray-500 text-xs" :size="19" />
                    </Tooltip>
                </div>
            </template>
            <template v-else-if="column.key === 'uploaded'">
                <div class="whitespace-nowrap flex text-gray-600 w-fit ml-auto mr-0">
                    {{ moment(record.created * 1000).fromNow() }} • {{ moment(record.created * 1000).format('MMMM, D YYYY') }}
                </div>
            </template>
            <template v-else-if="column.key === 'action'">
                <Dropdown>
                    <button class="hover:bg-gray-200 rounded-xl text-gray-700">
                        <Icon type="mdi" :path="mdiDotsVertical" :size="19" />
                    </button>
                    <template #overlay>
                        <div class="flex flex-col bg-white px-3 py-2 shadow-2xl rounded-lg" v-if="folder === 'my_drive'">
                            <div class="item rounded-lg hover:bg-gray-300 px-3 py-1 cursor-pointer flex items-center gap-1"
                                @click="() => openPreview(record.alias)"
                            >
                                <Icon :path="mdiOpenInNew" type="mdi" :size="18" />
                                <div class="text text-sm">Preview</div>
                            </div>
                            <div class="item rounded-lg hover:bg-gray-300 px-3 py-1 cursor-pointer flex items-center gap-1" @click="download(record.alias)">
                                <Icon :path="mdiDownload" type="mdi" :size="18" />
                                <div class="text text-sm">Unduh</div>
                            </div>
                            <div class="item rounded-lg hover:bg-gray-300 px-3 py-1 cursor-pointer flex items-center gap-1" @click="emits('onShare', record.alias)">
                                <Icon :path="mdiShareVariantOutline" type="mdi" :size="18" />
                                <div class="text text-sm">Bagikan</div>
                            </div>
                            <div class="item rounded-lg hover:bg-gray-300 px-3 py-1 cursor-pointer flex items-center gap-1" @click="emits('onFileInformation', record.alias)">
                                <Icon :path="mdiInformationOutline" type="mdi" :size="18" />
                                <div class="text text-sm">Informasi File</div>
                            </div>
                            <div class="item rounded-lg hover:bg-gray-300 px-3 py-1 cursor-pointer flex items-center gap-1" @click="emits('changeFolder', record.alias, 'trash')">
                                <Icon :path="mdiTrashCan" type="mdi" :size="18" />
                                <div class="text text-sm">Pindahkan ke <b>Trash</b></div>
                            </div>
                        </div>
                        <div class="flex flex-col bg-white px-3 py-2 shadow-2xl rounded-lg" v-else-if="folder === 'trash'">
                            <div class="item rounded-lg hover:bg-gray-300 px-3 py-1 cursor-pointer flex items-center gap-1"
                                @click="() => emits('changeFolder', record.alias, 'my_drive')"
                            >
                                <Icon :path="mdiRestore" type="mdi" :size="18" />
                                <div class="text text-sm">Kembalikan</div>
                            </div>
                            <div class="item rounded-lg bg-red-100 hover:bg-red-200 px-3 py-1 cursor-pointer flex items-center gap-1" @click="deletePermanently(record)">
                                <Icon :path="mdiTrashCan" type="mdi" :size="18" />
                                <div class="text text-sm">Hapus Permanen</div>
                            </div>
                        </div>
                    </template>
                </Dropdown>
            </template>
        </template>
    </Table>
</template>

<script>
export default {
    name: 'FileDataGrid',
    props: {
        files: {
            type: Array,
            required: true
        },
        folder: { type: String, required: true }
    }
}
</script>