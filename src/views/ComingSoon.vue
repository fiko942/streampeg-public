<script setup>
  import MainHeader from '@/components/MainHeader.vue'
  import Footer from '@/components/Footer.vue'
  import config from '@/config'
  import logo from '@/assets/icon/streampeg-rectangle.png'
  import { useHead } from 'unhead'

  useHead({
      meta: [
          { name: 'description', content: 'StreamPEG segera hadir! Solusi streaming berbasis cloud yang mendukung YouTube, Facebook, Instagram, Shopee, Twitch, TikTok, Twitter, dan LinkedIn. Tetap terhubung untuk pembaruan dan peluncuran resmi.' },
          { name: 'keywords', content: 'StreamPEG coming soon, segera hadir StreamPEG, solusi streaming berbasis cloud, YouTube streaming, Facebook streaming, Instagram streaming, Shopee streaming, Twitch streaming, TikTok streaming, Twitter streaming, LinkedIn streaming, peluncuran StreamPEG, pembaruan StreamPEG' }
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
      <p class="mt-5 text-gray-600">Halaman ini sedang pembangunan dan belum tersedia, silahkan coba beberapa saat lagi.</p>
      <router-link to="/" class="flex w-fit mx-auto">
        <button class="text-center w-fit mx-auto flex mt-5 bg-purple-800 text-white rounded-lg px-3 py-1">Halaman Utama</button>
      </router-link>
    </div>
  </div>
  <Footer />
</template>

<style src="@/styles/ComingSoon.scss"></style>
