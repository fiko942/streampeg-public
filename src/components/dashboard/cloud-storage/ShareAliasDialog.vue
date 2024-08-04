<script setup>
    import { Dropdown, Modal, message } from 'ant-design-vue'
    import { defineEmits, ref, watch } from 'vue'
    import request from '@/utils/request';
    import Icon from '@jamescoyle/vue-icon'
    import { mdiLock, mdiEarth, mdiMenuDown, mdiLink   } from '@mdi/js'
    import { useClipboard } from '@vueuse/core'
import config from '@/config';
    
    const loading = ref(false)
    const detail = ref(null)
    const updateLoading = ref(false)

    const { copy } = useClipboard()

    const emits = defineEmits(['onClose', 'onPublicAccess'])
    const props = defineProps({
        open: {
            type: Boolean,
            required: true
        },
        alias: { type: String, required: true }
    })


    const getDetail = () => {
        loading.value = true
        request('/storage/shareDetail', 'POST', { alias: props.alias})
            .then((data) => {
                detail.value = data
            })
            .catch(err => console.error(err.message))
            .finally(() => loading.value = false)
    }

    watch([props], () => {
        if(props.open) {
            getDetail()
        } else {
            loading.value = false
            detail.value = null
        }
    })

    const changePublicAccess = (state) => {
        request('/storage/changePublicAccess', 'POST', {
            alias: props.alias,
            state
        }).then(() => {
            getDetail()
            emits('onPublicAccess', props.alias, state)
        }).catch(err => console.error(err.message || err))
    }
</script>

<template v-if="open">
    <Modal :open="open" @cancel="() => emits('onClose')"
        :title="`Share '${detail ? detail.filename : '-'}'`"
        centered
        :width="550"
        class="share-alias-dialog"
        :ok-button-props="{style: 'display: none'}"
        :cancel-button-props="{ style: 'display: none' }"
    >
        <div v-if="detail !== null">
            <div class="mt-4 font-bold text-gray-600 text-sm">Akses Umum</div>
            <div class="flex items-center mt-4 gap-2 w-full hover:bg-gray-100 p-2 rounded-lg">
                <div :class="`bg-gray-200 flex w-fit p-2 rounded-xl${detail.publicAccess ? ' bg-blue-300' : ''}`">
                    <Icon type='mdi' :path="detail.publicAccess ? mdiEarth : mdiLock" />
                </div>
                <div class="info">
                    <Dropdown :trigger="['click']">
                        <button class="flex items-center gap-1 hover:bg-gray-300 rounded-lg px-2" :disabled="updateLoading">
                            <div class="text">{{ detail.publicAccess ? 'Siapapun yang memiliki url' : 'Terbatas' }}</div>    
                            <Icon type="mdi" :path="mdiMenuDown" />
                        </button>
                        <template #overlay>
                            <div class="bg-white rounded-lg shadow-3xl px-2 py-2">
                                <button class="hover:bg-gray-100 w-full text-left px-2 py-1 rounded-lg" @click="changePublicAccess(false)" :disabled="updateLoading">
                                    <div class="text">Terbatas</div>
                                </button>
                                <button class="hover:bg-gray-100 w-full text-left px-2 py-1 rounded-lg" @click="changePublicAccess(true)" :disabled="updateLoading">
                                    <div class="text">Siapapun yang memiliki url</div>
                                </button>
                            </div>
                        </template>
                    </Dropdown>
                    <div class="desc text-xs text-gray-500 ml-2">{{ detail.publicAccess ? 'Siapapun yang memiliki akses internet dapat mengakses file ini' : 'Hanya yang memiliki akses yang dapat membuka file ini' }}</div>
                </div>
            </div>
            <div class="actions w-full flex items-center mt-5">
                <button class="flex items-center gap-2 py-1 px-4 rounded-2xl border-2 hover:bg-blue-100" @click="() => {
                    message.info('Url telah disalin')
                    const url = `${config.api.base}/storage/dl?share=${detail.aliasShare}&utm=share`
                    copy(url)
                }" v-if="detail.publicAccess">
                    <Icon type="mdi" :path="mdiLink" :size="25" class="text-blue-800" />
                    <div class="text text-blue-800">Salin Url</div>
                </button>

                <div class="right w-fit flex-items-center ml-auto mr-0">
                    <button class="flex items-center gap-2 py-1 px-4 rounded-2xl border-2 bg-blue-800" @click="emits('onClose')">
                        <div class="text text-white">Selesai</div>
                    </button>
                </div>
            </div>
        </div>
    </Modal>
</template>

<script>
export default {
    name: 'ShareAliasDialog',
    props: {
        alias: {
            type: String,
            required: true
        },
        open: {
            type: Boolean,
            required: true
        }
    }
}
</script>