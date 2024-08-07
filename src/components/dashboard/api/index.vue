<style lang="scss" src="@/styles/Api.scss"></style>

<script setup>
  import Container from '@/components/dashboard/container/index.vue'
  import { onMounted, ref } from 'vue'
  import LoadingComponent from './LoadingComponent.vue'
  import EmptyComponent from './EmptyComponent.vue';
  import createSecretAPIKey from '@/utils/createSecretAPIKey';
  import { message } from 'ant-design-vue'
  import getApiList from '@/utils/getApiList';
  import {
    Alert,
    Button
  } from 'ant-design-vue'
  import ApiList from './ApiList.vue'

  const loading = ref(true)
  const apis = ref([])

  const create = () => {
    createSecretAPIKey().then(() => {
      refreshList()
    })
    .catch(err => {
      message.error(err.message || err)
    })
  }

  const refreshList = () => {
    getApiList()
      .then(data => {
        apis.value = data
        loading.value = false
      })
      .catch(err => message.error(err.message || err))
  }

  onMounted(() => {
    refreshList()
  })

</script>

<template>
    <Container>
      <LoadingComponent v-if="loading" />
      <EmptyComponent v-if="!loading && apis.length < 1" 
        @create="create"
      />
      <div v-if="!loading && apis.length > 0" class="mt-10 w-[900px] mx-auto">
        <div class="text-gray-600 font-bold text-2xl">Daftar Secret API Key</div>
        <div class="flex items-center w-full">
          <a href="https://api-docs.streampeg.com" target="_blank">
            <Button type="link">Lihat Dokumentasi</Button>
          </a>
          <Button class="ml-auto mr-0 w-fit" type="primary" @click="create">Buat Baru</Button>
        </div>
        <div class="items flex flex-col gap-4 mt-10">
          <ApiList v-for="(api, i) in apis" :key="i" :api="api" @refresh="refreshList" />
        </div>
      </div>
    </Container>
</template>
