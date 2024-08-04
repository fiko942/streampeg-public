<style lang="scss" src="@/styles/Api.scss"></style>

<script setup>
  import Container from '@/components/dashboard/container/index.vue'
  import { ref } from 'vue'
  import LoadingComponent from './LoadingComponent.vue'
  import EmptyComponent from './EmptyComponent.vue';
  import createSecretAPIKey from '@/utils/createSecretAPIKey';
  import { message } from 'ant-design-vue'

  const loading = ref(false)
  const apis = ref([])

  const create = () => {
    createSecretAPIKey().then(() => {

    })
    .catch(err => {
      message.error(err.message || err)
    })
  }
</script>

<template>
    <Container>
      <LoadingComponent v-if="loading" />
      <EmptyComponent v-if="!loading && apis.length < 1" 
        @create="create"
      />
    </Container>
</template>
