<style src="file-icons-js/css/style.css"></style>
<style src="@/styles/CloudStorage.scss"></style>

<script setup>
import DashboardContainer from '../container/index.vue'
import { ref, watch } from 'vue'
import Icon from '@jamescoyle/vue-icon'
import {
    mdiTapeDrive,
    mdiTrashCan,
    mdiPlus,
    mdiFile,
    mdiFolder,
    mdiClose
} from '@mdi/js'
import { Progress, Dropdown, Menu, MenuItem, Input, Empty, message, Modal } from 'ant-design-vue'
import FormData from 'form-data'
import request from '@/utils/request'
import FileIcons from 'file-icons-vue'
import formatBytes from '@/utils/formatBytes'
import { useDebounce } from '@vueuse/core'
import FileDataGrid from './FileDataGrid.vue'
import ShareAliasDialog from './ShareAliasDialog.vue'
import FileInformation from './FileInformation.vue'

const folders = [
    { name: "My Drive", key: "my_drive", icon: mdiTapeDrive },
    { name: "Trash", key: "trash", icon: mdiTrashCan }
]
const activeFolder = ref("my_drive")
const inputUploadFileRef = ref(null)
const uploadFileObj = ref(null)

const uploadLoading = ref(false)
const showUploadProgress = ref(false)
const uploadPercentage = ref(0)
const loadFileLoading = ref(false)
const search = ref('')
const page = ref(0)
const storageStats = ref({ used: 0, limit: 0, usedPercentage: 100 })
const searchDebounced = useDebounce(search, 500)
const files = ref([])
const shareAliasSelect = ref(null)
const fileInformationAlias = ref(null)
const strokeColor = ref('red')
const uploadError = ref('Gagal Upload')

watch(showUploadProgress, () => {
    if(!showUploadProgress.value) {
        uploadFileObj.value = null
    }
})

watch(storageStats, () => {
    if(storageStats.value.usedPercentage >= 95) {
        strokeColor.value = 'red'
    } else if(storageStats.value.usedPercentage >= 80 && storageStats.value.usedPercentage < 95) {
        strokeColor.value = 'orange'
    } else {
        strokeColor.value = undefined
    }
})

const refreshStorageStats = () => {
    request('/storage/stats', 'GET')
        .then((data) => {
            storageStats.value = data.stats
        }).catch(err => console.error(err.message || err))
}

const refreshAll = () => {
  files.value = []
  page.value = 0
}

const refreshFiles = (_page) => {
    loadFileLoading.value = true
    request('/storage/files/' + activeFolder.value, 'POST', {
        search: search.value,
        page: _page ? _page : page.value
    }).then((data) => {
        for (const file of data.files) {
            const i = files.value.findIndex(x => x.alias == file.alias)
            if (i < 0) {
                files.value.push(file)
            }
        }
        files.value.sort((b, a) => a.created - b.created)
    }).catch(err => console.error(err.message || err))
        .finally(() => loadFileLoading.value = false)
}

watch([activeFolder, searchDebounced], () => {
    page.value = 0
    files.value = []
    refreshFiles()
})

watch([page], () => {
    refreshFiles()
})

refreshFiles()
refreshStorageStats()

watch([uploadFileObj], () => {
    // Upload the file
    if (uploadLoading.value) { return }
    if (uploadFileObj.value) {
        uploadError.value = null
        showUploadProgress.value = true
        uploadLoading.value = true
        const fd = new FormData()
        fd.append('file', uploadFileObj.value)
        request('/storage/UploadFile', "POST", fd, percent => {
            uploadPercentage.value = percent
        }).then(() => {
            refreshStorageStats()
            uploadPercentage.value = 100
            refreshFiles(0)
        }).catch(err => {
            console.error(err)
            uploadPercentage.value = 100
            uploadError.value = err.message ? err.message : err
        }).finally(() => uploadLoading.value = false)
    }
})

const handlePickFile = e => {
    const file = e.target.files[0]
    uploadFileObj.value = file ? file : null
}

const changeFolder = (alias, folder) => {
    request('/storage/changeFolder', 'POST', { alias, folder })
        .then(() => {
            files.value = files.value.filter(x => x.alias !== alias)
            message.info(`File telah berhasil dipindahkan ke ${folder === 'trash' ? 'Trash' : "My Drive"}`)
        }).catch(err => { console.error(err.message || err) })
}

const removeFileFromList = alias => {
    files.value = files.value.filter(x => x.alias !== alias)
    refreshStorageStats()
}

const handleEmptyTrash = () => {
    Modal.confirm({
        title: "Konfirmasi",
        centered: true,
        content: "Anda yakin ingin menghapus seluruh file di Trash secara permanen ?",
        onOk() {
            request('/storage/emptyTrash', 'POST')
                .then(() => {
                    refreshStorageStats()
                    files.value = []
                }).catch(err => {
                    message.error(err.message || err)
                })
        }
    })
}
</script>

<template>
    <DashboardContainer>
        <ShareAliasDialog :open="Boolean(shareAliasSelect)" @on-close="() => shareAliasSelect = null"
            :alias="shareAliasSelect" @onPublicAccess="(alias, state) => {
                const i = files.findIndex(x => x.alias === alias)
                if (i >= 0) {
                    files[i].publicAccess = state
                }
            }" />
        <FileInformation :alias="fileInformationAlias" :open="Boolean(fileInformationAlias)"
            @close="() => fileInformationAlias = null" />
        <!-- Input file upload -->
        <input type='file' ref="inputUploadFileRef" style="display: none" @change="handlePickFile" />
        <!-- Header -->
        <div class="flex w-full">
            <div class="py-4 px-8 w-fit">
                <!-- New button -->
                <Dropdown :trigger="['contextmenu', 'click']">
                    <button class="flex items-center gap-2  bg-white rounded-lg w-fit py-2 px-5 shadow-lg">
                        <Icon type="mdi" :path="mdiPlus" />
                        <div class="text">New</div>
                    </button>
                    <template #overlay>
                        <Menu>
                            <MenuItem @click="() => inputUploadFileRef.click()" :disabled="uploadLoading">
                            <div class="flex items-center gap-2">
                                <Icon type="mdi" :path="mdiFile" :size="18" class="text-gray-600" />
                                <div class="text text-gray-600">Upload File</div>
                            </div>
                            </MenuItem>
                        </Menu>
                    </template>
                </Dropdown>
                <!-- Folders -->
                <div class="folders flex flex-col mt-6">
                    <div :class="`folder flex items-center py-1 px-4 gap-2 rounded-2xl w-full cursor-pointer ${activeFolder === folder.key ? ' bg-blue-200' : 'hover:bg-gray-200'}`"
                        v-for="folder in folders" @click="() => activeFolder = folder.key">
                        <Icon type="mdi" :path="folder.icon" :size="17" />
                        <div class="name whitespace-nowrap text-sm">{{ folder.name }}</div>
                    </div>
                </div>
                <!-- Storage bar -->
                <div class="mt-4">
                    <Progress :percent="storageStats.usedPercentage" :showInfo="false" class="w-full" size="small" :stroke-color="strokeColor" />
                    <div class="text-xs text-gray-600 whitespace-nowrap">{{ formatBytes(storageStats.used, 1) }}
                        digunakan dari {{
                            formatBytes(storageStats.limit, 1) }}</div>
                </div>
                <!-- Empty trash -->
                 <div v-if="activeFolder === 'trash' && files.length > 0">
                    <button class="text-sm mt-4 text-gray-600 bg-gray-300 rounded-lg px-2 py-1 w-full text-left hover:bg-gray-200" @click="handleEmptyTrash()">Kosongkan <b>Trash</b></button>
                 </div>
            </div>
            <div class="w-full my-4 mx-3 bg-white rounded-xl py-2 px-4 ml-0 shadow-2xl pb-0 mb-0">
                <!-- Header -->
                <div class="flex items-center w-full">
                    <!-- Left of header -->
                    <div>
                        <Input placeholder="Cari" class="rounded-xl" :value="search"
                            @keyup="e => search = e.target.value" />

                    </div>
                    <!-- Right of header -->
                    <div class="flex items-center w-fit ml-auto mr-0">
                        <Icon :path="mdiFolder" type="mdi" class="text-gray-600" :size="18" />
                        <div class="text-sm font-light ml-1 text-gray-600">
                            {{ folders.find(x => x.key === activeFolder).name }}
                        </div>
                    </div>
                </div>

                <!-- If file is empty -->
                <Empty description="File Tidak Ada" class="mt-12 pb-10" v-if="files.length < 1" />
                <!-- Files data grid -->
                <FileDataGrid :files="files" v-if="files.length > 0" @onLoadMore="() => {
                    if (!loadFileLoading) { page += 1 }
                }" @onShare="alias => shareAliasSelect = alias"
                    @onFileInformation="alias => fileInformationAlias = alias"
                    @changeFolder="(alias, folder) => changeFolder(alias, folder)"
                    :folder="activeFolder"
                    @removeFile="alias => removeFileFromList(alias)"
                      @refresh="refreshAll()"
                    />
            </div>
        </div>
        <div class="flex items-center w-full py-4 px-8">
        </div>
        <!-- Right floating upload -->
        <div class="upload-float-progress fixed bg-white bottom-4 right-4 shadow-xl rounded-2xl overflow-hidden"
            style="width: 300px" v-if="showUploadProgress">
            <div class="flex items-center bg-blue-100 px-5 py-3">
                <div class="text-sm">{{ uploadLoading ? 'Mengupload 1 File ...' : 'Upload Selesai' }}</div>
                <div class="flex items-center gap-2 w-fit ml-auto mr-0" v-if="!uploadLoading">
                    <button @click="() => showUploadProgress = false">
                        <Icon type="mdi" :path="mdiClose" :size="20" />
                    </button>
                </div>
            </div>
            <div class="file flex items-center px-4 py-3" v-if="uploadFileObj !== null">
                <FileIcons :name="uploadFileObj.name" width="30" height="30" />
                <div class="info ml-2 text-gray-700 text-sm">
                    <div class="name whitespace-nowrap upload-filename">{{ uploadFileObj.name }}</div>
                </div>
                <Progress :percent="uploadPercentage" :data-loading="uploadLoading" type='circle'
                    class="upload-percentage-bar ml-auto mr-0" :format="''" :status="uploadError ? 'exception' : undefined" />
            </div>
            <div class="text-xs px-4 text-red-500 py-2" v-if="uploadError">{{ uploadError }}</div>
        </div>
        <!-- Left default folder -->
        <!-- End of left default folder -->
    </DashboardContainer>
</template>