<script setup>
  import Icon from '@jamescoyle/vue-icon'
  import {mdiAccountCircle} from '@mdi/js'
  import { Dropdown, Divider } from 'ant-design-vue'
  import cookie from 'vue-cookies'
  import { useRouter } from 'vue-router'
  import { ref, onMounted } from 'vue'
  import request from '@/utils/request.js'

  const router = useRouter()
  const profile = ref(null)

  onMounted(() => {
    request('/user/profile', 'POST')
        .then(data => {
          profile.value = data
        })
        .catch(err => console.error(err.message || err))
  })

  const logout = () => {
    cookie.remove('session')
    router.push('/login')
  }
</script>

<template>
  <Dropdown>
    <Icon type="mdi" :path="mdiAccountCircle"></Icon>
    <template #overlay>
      <div  class="bg-white shadow-3xl px-5 py-3 rounded-xl">
        <div class="name font-bold text-sm text-gray-700" v-if="profile !== null">{{profile.name}}</div>
        <div class="email text-xs text-gray-500 font-italic" v-if="profile !== null">{{profile.email}}</div>
        <Divider class="my-2" />
        <div class="flex flex-col gap-2">
          <button @click="logout()" class="bg-gray-100 px-3 py-1 rounded-lg w-full text-left hover:bg-purple-200 hover:text-purple-800">Logout</button>
        </div>
      </div>
    </template>
  </Dropdown>
</template>