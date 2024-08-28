<script setup>
    import DashboardContainer from '../container/index.vue'
    import { ref, onMounted, onUnmounted } from 'vue'
    import emptyBox from '@/assets/images/ilustration/empty-box.png'
    import config from '@/config'
    import CreateTaskDialog from './CreateTaskDialog.vue'
    import { io } from 'socket.io-client'
    import cookies from 'vue-cookies'
    import Icon from '@jamescoyle/vue-icon'
    import youtube from '@/assets/icon/youtube.png'
    import facebook from '@/assets/icon/facebook.png'
    import custom from '@/assets/icon/custom.png'
    import {
      mdiInformationOutline,
      mdiServerNetworkOutline,
      mdiPlus,
      mdiRestart,
      mdiTrashCan
    } from '@mdi/js'
    import {
      Divider,
      Tooltip,
      message,
    } from 'ant-design-vue'
    import moment from 'moment-timezone'
    import 'moment/locale/id'
    import request from '@/utils/request.js'

    const tasks = ref([])
    const createTaskOpen = ref(false)
    const handleTaskClose = () => createTaskOpen.value = false
    const startLoading = ref(false)
    const isDeveloper = ref(false)

    const socket = io(config.api.base, {
      reconnectionDelay: 5000,
      auth: {
        session: cookies.get('session'),
        type: "task-list-page"
      },
      rejectUnauthorized: false,
    })

    onMounted(() => {
      checkIsDeveloper()
      socket.connect({
        rejectUnauthorized: false
      })

      socket.on('all-items', _tasks => {
        tasks.value = _tasks
      })

      socket.on('new-task', task => tasks.value = [task, ...tasks.value])

      socket.on('update-task', detail => {
        const i = tasks.value.findIndex(x => x.alias === detail.alias)
        if(i>=0) {
          tasks.value[i] = detail
        }
      })
    })

    const checkIsDeveloper = () => {
      request('/user/isDeveloper')
        .then((data) => {
          const { state } = data
          isDeveloper.value = state
        })
        .catch(() => {})
    }

    onUnmounted(() => {
      try {
        socket.disconnect()
      } catch(err) { console.error(err.message || err) }
    })

    const startLive = (alias) => {
      request('/task/start', 'POST', { alias })
          .then(data => {})
          .catch(err => message.error(err.message ? err.message : err))
          .finally(() => startLoading.value = false)
    }

    const stopLive = (alias) => {
      request('/task/stop', 'POST', { alias }).catch(err => console.error(err.message ? err.message : err))
    }

    const restartLive = alias => {
      request('/task/restart', 'POST', { alias }).then(() => {}).catch(err => console.error(err.message ? err.message : err))
    }

    const removeLive = (alias) => {
      if(window.confirm('Anda yakin ingin menghapus tugas ini?')) {
        request('/task/remove', 'POST', { alias }).then(() => {
          tasks.value = tasks.value.filter(x => x.alias !== alias)
        }).catch(err => {
          message.error(err.message ? err.message : err)
        })
      }
    }

    const getPlatformIcon = key => {
      if(key === 'FACEBOOK') {
        return facebook
      } else if(key === 'YOUTUBE') {
        return youtube
      } else {
        return custom
      }
    }
</script>

<template>
    <CreateTaskDialog 
        :open="createTaskOpen"
        @closed="handleTaskClose"
        ></CreateTaskDialog>
    <DashboardContainer>
        <!-- If tasks is empty -->
        <div v-if="tasks.length < 1" class="w-fit mt-20 mx-auto"> 
            <img :src="emptyBox" alt="Empty task" class="w-60 ml-8" />
            <div class="text-lg w-fit text-center mx-auto mt-2">Anda belum mempunyai tugas</div>
            <p class="text-sm text-center">Buat tugas untuk memulainya</p>
            <button class="bg-black text-white mt-5 flex mx-auto px-3 py-1 rounded-lg shadow-xl hover:bg-gray-700" @click="() => createTaskOpen = true">Buat Tugas</button>
        </div>
        <div class="tasks flex flex-wrap justify-center gap-2 mt-9 mb-9" v-if="tasks.length > 0">
          <div v-for="task in tasks" :key="task.alias" :id="task.alias"
            class="bg-white relative basis-1/2 lg:basis-1/4 xl:basis-1/5 p-4 rounded-2xl shadow-3xl hover:shadow-2xl duration-100 ease-in-out"
          >
            <div class="head flex items-center gap-2">
              <Icon type="mdi" :path="mdiServerNetworkOutline" class="text-gray-800" :size="18" />
              <div class="title text-sm text-gray-800 max-w-full overflow-hidden text-ellipsis">{{ task.name }}</div>
            </div>
            <Divider class="mt-1.5 mb-1.5" />
            <ul>
              <li>
                <div class="flex items-center gap-1 text-sm">
                  <div class="name text-gray-500">Jadwalkan: </div>
                  <div class="value text-gray-800">{{ task.schedule.enabled ? moment(task.schedule.time * 1000).tz('Asia/Jakarta').format('MMMM, D YYYY HH:mm') : 'Tidak' }}</div>
                </div>
              </li>
              <li>
                <div class="flex items-center gap-1 text-sm">
                  <div class="name text-gray-500">Jumlah Video: </div>
                  <div class="value text-gray-800">{{ task.file.aliases.length }}</div>
                </div>
              </li>
              <li>
                <div class="flex items-center gap-1 text-sm">
                  <div class="name text-gray-500 whitespace-nowrap">Dibuat Pada: </div>
                  <div class="value text-gray-800 whitespace-nowrap">{{ moment(task.created * 1000).tz('Asia/Jakarta').format('MMMM, D YYYY HH:mm') }}</div>
                </div>
              </li>
              <li>
                <div class="flex items-center gap-1 text-sm">
                  <div class="name text-gray-500">ID Proses: </div>
                  <div class="value text-gray-800">{{ task.pid || "-" }}</div>
                </div>
              </li>
              <li>
                <div class="flex items-center gap-1 text-sm">
                  <div class="name text-gray-500">Acak: </div>
                  <div :class="`value text-${task.file.shuffle ? `green` : 'red'}-800 bg-${task.file.shuffle ? `green` : 'red'}-200 font-bold px-2 rounded-lg`">{{ task.file.shuffle ? 'Ya' : 'Tidak' }}</div>
                </div>
              </li>
              <li>
                <div class="flex items-center gap-1 text-sm">
                  <div class="name text-gray-500">Infinite Loop: </div>
                  <div :class="`value text-${task.infiniteLoop ? `green` : 'red'}-800 bg-${task.infiniteLoop ? `green` : 'red'}-200 font-bold px-2 rounded-lg`">{{ task.infiniteLoop ? 'Ya' : 'Tidak' }}</div>
                </div>
              </li>
              <li>
                <div class="flex items-center gap-1 text-sm">
                  <div class="name text-gray-500 whitespace-nowrap">Stream Key: </div>
                  <div class="value text-gray-800 max-w-72 text-ellipsis whitespace-nowrap overflow-hidden">{{ task.streamKey }}</div>
                </div>
              </li>
              <li>
                <div class="flex items-center gap-1 text-sm">
                  <div class="name text-gray-500 whitespace-nowrap">Platform: </div>
                  <div class="value text-gray-800 max-w-72 text-ellipsis whitespace-nowrap gap-1 overflow-hidden flex items-center">
                    <img :src="getPlatformIcon(task.platformKey)" class="w-4" />
                    <div v-if="task.platformKey === 'CUSTOM'" class="font-bold text-gray-600 whitespace-nowrap max-w-full overflow-hidden text-ellipsis">{{ task.platformUrl }}</div>
                  </div>
                </div>
              </li>
              <li>
                <div class="flex items-center gap-1 text-sm">
                  <div class="name text-gray-500">Status: </div>
                  <div class="value text-gray-800 flex items-center gap-1">
                    <div class="p-1 rounded-lg" :style="`background: ${task.status.color}`"></div>
                    <Tooltip :title="task.status.message" :arrow="false">
                      <div class="font-semibold cursor-default hover:underline" :style="`color: ${task.status.color}`">{{ task.status.title }}</div>
                    </Tooltip>
                  </div>
                </div>
              </li>
              <li v-if="isDeveloper">
                <div class="flex items-center gap-1 text-sm">
                  <div class="name text-gray-500">Creator: </div>
                  <div class="value text-gray-800 flex text-xs items-center gap-1">
                    {{ task.user.email }} ({{ task.user.id }})
                  </div>
                </div>
              </li>
              <li>
                <div class="flex items-start gap-1 text-sm">
                  <div class="name text-gray-500">Files: </div>
                  <div class="value text-gray-800 flex text-xs items-center gap-1 ml-1">
                      <ul style="list-style:none;" class="mt-[2px]">
                        <li v-for="fileName, i in task.file.names" class="max-w-[170px] whitespace-nowrap overflow-hidden text-ellipsis">{{ i + 1 }}. {{ fileName }}</li>
                      </ul>
                  </div>
                </div>
              </li>
              <li>
                <div class="flex items-center gap-1 text-sm">
                  <div class="name text-gray-500">Auto Stop: </div>
                  <div class="value text-gray-800 flex items-center gap-1">
                    {{ task.autoStopAt === null ? '-' : moment(task.autoStopAt * 1000).format('MMMM, D YYYY HH:mm') }}
                  </div>
                </div>
              </li>
            </ul>
            <Divider class="mt-1.5 mb-1.5" />
            <div class="actions w-fit ml-auto mr-0 gap-2 flex items-center" v-if="task.statusKey !== 'restarting'">
              <button v-if="task.statusKey === 'stopped'">
                <Tooltip title="Hapus" :arrow="false">
                  <Icon type="mdi" :path="mdiTrashCan" class="text-gray-600" @click="removeLive(task.alias)" />
                </Tooltip>
              </button>
              <button v-if="task.statusKey === 'stopped'">
                <Tooltip title="Resart" :arrow="false">
                  <Icon type="mdi" :path="mdiRestart" class="text-gray-600" @click="restartLive(task.alias)" />
                </Tooltip>
              </button>
              <button v-if="task.statusKey === 'stopped'" class="px-3 py-1 rounded-lg bg-blue-500 text-white hover:bg-blue-400" :disabled="startLoading" @click="startLive(task.alias)">Mulai</button>
              <button v-if="task.statusKey === 'running'" class="px-3 py-1 rounded-lg bg-red-500 text-white hover:bg-red-400" :disabled="startLoading" @click="stopLive(task.alias)">Hentikan</button>
            </div>
          </div>
        </div>
      <button class="bg-blue-600 rounded-3xl p-2 text-white fixed bottom-4 right-4 shadow-3xl hover:bg-blue-500 z-20" v-if="tasks.length > 0" @click="createTaskOpen = true">
        <Icon type="mdi" :path="mdiPlus" />
      </button>
    </DashboardContainer>
</template>