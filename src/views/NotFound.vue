<script setup>
  import MainHeader from '@/components/MainHeader.vue'
  import Footer from '@/components/Footer.vue'
  import config from '@/config'
  import logo from '@/assets/icon/streampeg-rectangle.png'
  import { useHead } from 'unhead'

  useHead({
      meta: [
          { name: 'description', content: 'Maaf, halaman yang Anda cari tidak dapat ditemukan. Silakan periksa kembali URL atau kembali ke halaman utama StreamPEG untuk menemukan konten yang Anda cari.' },
      ],
  })
</script>

<template>
  <MainHeader></MainHeader>
  <div class="w-full bg-gradient min-h-svh pt-32">
    <div class="py-10 px-20 bg-white mx-auto w-[600px] max-w-full rounded-xl shadow-3xl">
      <div class="flex items-center gap-5">
        <img :title="config.app.name" :alt="config.app.name" :src="logo" class="w-16" />
        <div class="title text-2xl text-center font-bold">{{ config.app.name }}</div>
      </div>
      <p class="mt-5 text-gray-600 text-center">Halaman yang Anda cari tidak ditemukan.</p>
      <router-link to="/" class="flex w-fit mx-auto">
        <button class="text-center w-fit mx-auto flex mt-5 bg-purple-800 text-white rounded-lg px-3 py-1">Halaman Utama</button>
      </router-link>
    </div>
  </div>
  <Footer />
</template>

<style src="@/styles/ComingSoon.scss"></style>
