<script setup>
import rectangleIcon from '@/assets/icon/streampeg-rectangle.png'
import config from '../config'
import { onBeforeMount, onBeforeUnmount, ref } from 'vue'

const isTop = ref(window.scrollY < 50)

const handleScroll = (e) => {
    isTop.value = window.scrollY < 50
}

onBeforeMount(() => {
 window.addEventListener('scroll', handleScroll)
}) 

onBeforeUnmount(() => {
    window.removeEventListener('scroll', handleScroll)
})
</script>

<style lang="sass" src="@/styles/MainHeader.scss"></style>

<template>
    <div class="main-header-element ease-in-out duration-100" :data-istop="isTop">
        <div class="header">
            <router-link to='/'>
                <div class="app">
                    <img :src="rectangleIcon" alt="" class="icon">
                    <div class="name ease-in-out duration-100">{{ config.app.name }}</div>
                </div>
            </router-link>
            <div class="right">
                <router-link to='/login'>
                    <button 
                        class="bg-stone-200 py-2 px-4 font-bold rounded-md hover:bg-stone-300 ease-in-out duration-100"
                    >Log in</button>
                </router-link>
                <router-link to='/signup'>
                    <button
                        class="bg-black py-2 px-4 font-bold rounded-md hover:bg-gray-800 text-white ease-in-out duration-100"
                    >Sign up</button>
                </router-link>
            </div>
        </div>
    </div>
</template>