<script setup>
 import emptyBox from '@/assets/images/ilustration/empty-box2.png'
 import {
    Button
 } from 'ant-design-vue'
 import { defineProps, defineEmits } from 'vue'

 const emits = defineEmits(['create'])
</script>

<template>
    <div class="flex flex-col w-fit mx-auto mt-20">
        <img :src="emptyBox" alt="Empty" title="Empty" />
        <div class="text-center font-bold text-2xl mt-2">Whoops</div>
        <div class="text-center text-lg text-gray-800">Anda belum punya Secret API, silahkan buat terlebih dahulu</div>
        <Button type="primary" class="w-fit flex mx-auto mt-2" @click="emits('create')">Buat Secret API</Button>
    </div>
</template>

<script >
export default {
    emits: ['create']
}
</script>