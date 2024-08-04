<script setup>
import request from '@/utils/request'
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const check = () => {
    const hash = $cookies.get('session')
    if(hash) {
        request('/session/isValid', 'POST', { session: hash }).then(({valid}) => {
            if(valid) {
                router.push('/app')
            }
        }).catch(err => {})
    }
}

onMounted(check)
</script>
<template></template>