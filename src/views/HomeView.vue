<script setup>
import MainHeaderVue from "../components/MainHeader.vue";
import config from "../config";
import mainImage from "@/assets/images/home-main-image.jpeg";
import listOfVideos from '@/assets/images/ilustration/list-of-videos.png'
</script>

<style lang="sass" src="@/styles/Home.scss"></style>

<template>
  <MainHeaderVue></MainHeaderVue>
  <div class="home-page">
    <div class="bg-gradient">
      <div class="small-container py-40">
        <div class="flex-main gap-3 first">
          <div class="left">
            <div class="slogan">
              Gerbang Anda ke Streaming YouTube Tanpa Batas
            </div>
            <div class="subslogan">
              Nikmati streaming tanpa hambatan dengan teknologi cloud mutakhir
              kami.
            </div>
            <router-link to="/signup">
              <button 
              class="bg-black text-white rounded-lg py-2 px-3 mt-5 hover:bg-gray-800 ease-in-out duration-100">Mulai Sekarang</button>
            </router-link>
          </div>
          <div class="right">
            <img :src="mainImage" :alt="config.app.name" :title="config.app.name" 
              class="rounded-lg image shadow-2xl"
            />
          </div>
        </div>
      </div>
    </div>
    <div class="small-container target-market mt-20 gap-20"> 
      <div class="text">
        <div class="title">Buat Dunia Anda, Biarkan Kami yang Bekerja!</div>
        <div class="desc mt-10">Anda Tipe Kreator Seperti Apa? Apakah Anda seorang Gamer, Musisi, Podcaster atau lainnya - Kami akan membantu Anda menggapai potensi penuh dan membuat konten yang selalu Anda impikan.</div>
      </div>
      <div>
        <img
         :src="listOfVideos"
         alt="list of videos"
        />
      </div>
    </div>
  </div>
</template>
