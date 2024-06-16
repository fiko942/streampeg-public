<script setup>
import MainHeaderVue from "../components/MainHeader.vue";
import config from "../config";
import mainImage from "@/assets/images/home-main-image.jpeg";
import listOfVideos from '@/assets/images/ilustration/list-of-videos.png'
import { Divider } from 'ant-design-vue'
import asistantWithLaptop from '@/assets/images/ilustration/asistant-with-laptop.png'
import videoExample from '@/assets/images/ilustration/video-example.png'
import videoIntegration from '@/assets/images/ilustration/video-integration.png'
import scheduling from '@/assets/images/ilustration/scheduling.png'
import cloudService from '@/assets/images/ilustration/cloud-service.png'
import { ref } from "vue";

const superiorities = ref([
  {
    title: "<div class='text-red-500'>Mudah dan Cepat</div>",
    description: "Unggah file video Anda dan langsung siarkan ke YouTube dengan hanya beberapa klik.",
    image: asistantWithLaptop,
    reversed: false
  },
  {
    title: "Kualitas Streaming <div class='text-orange-400'>Optimal</div>",
    description: "Nikmati kualitas streaming terbaik dengan teknologi cloud mutakhir kami.",
    image: videoExample,
    reversed: true
  },
  {
    title: "Integrasi YouTube <div class='text-blue-500'>Tanpa Hambatan</div>",
    description: "StreamPEG terintegrasi langsung dengan YouTube untuk memudahkan distribusi konten Anda.",
    image: videoIntegration,
    reversed: false
  },
  {
    title: "Pengaturan Penjadwalan <div class='text-orange-500'>Fleksibel</div>",
    description: "Jadwalkan streaming Anda sesuai kebutuhan dan biarkan kami yang menangani sisanya.",
    image: scheduling,
    reversed: true
  },
  {
    title: "Layanan Berbasis <div class='text-pink-500'>Cloud</div>",
    description: "Nikmati kemudahan mengelola langsung dari cloud, sehingga Anda bisa menutup perangkat tanpa menghentikan aktivitas streaming Anda.",
    image: cloudService,
    reversed: false
  }
])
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
    <div class="small-container">
      <Divider>Keunggulan Yang Kami Tawarkan</Divider>
      <div class="superiorities-container">
        <div class="superiority" v-for="superiority in superiorities" :data-isreverse="superiority.reversed">
          <div class="text">
            <div class="title" v-html="superiority.title"></div>
            <div class="description">{{ superiority.description }}</div>
          </div>  
          <img :src="superiority.image" :alt="superiority.title" class="ilustration rounded-lg shadow-sm">
        </div>
      </div>
    </div>
  </div>
</template>
