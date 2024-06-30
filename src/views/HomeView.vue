<script setup>
import MainHeaderVue from "../components/MainHeader.vue";
import Footer from "@/components/Footer.vue";
import config from "../config";
import mainImage from "@/assets/images/home-main-image.jpeg";
import listOfVideos from '@/assets/images/ilustration/list-of-videos.png'
import { Divider } from 'ant-design-vue'
import asistantWithLaptop from '@/assets/images/ilustration/asistant-with-laptop.png'
import videoExample from '@/assets/images/ilustration/video-example.png'
import videoIntegration from '@/assets/images/ilustration/video-integration.png'
import scheduling from '@/assets/images/ilustration/scheduling.png'
import cloudService from '@/assets/images/ilustration/cloud-service.png'
import youtube from '@/assets/icon/company/youtube.svg'
import instagram from '@/assets/icon/company/instagram.png'
import linkedin from '@/assets/icon/company/linkedin.png'
import shopee from '@/assets/icon/company/shopee.png'
import tiktok from '@/assets/icon/company/tiktok.png'
import twitch from '@/assets/icon/company/twitch.png'
import twitter from '@/assets/icon/company/twitter.png'
import facebook from '@/assets/icon/facebook.png'
import { ref } from "vue";
import icon from '@/assets/icon/streampeg-rectangle.png'
import SvgIcon from '@jamescoyle/vue-icon'
import {
  mdiServer,
  mdiMulticast,
  mdiCurrencyUsd,
  mdiAccountHardHatOutline,
  mdiFolderPlay
} from '@mdi/js'

import { useHead } from 'unhead'
useHead({
    meta: [
        { name: 'description', content: 'StreamPEG adalah solusi streaming berbasis cloud yang mendukung YouTube, Facebook, Instagram, Shopee, Twitch, TikTok, Twitter, dan LinkedIn. Mulai streaming dengan mudah dan efisien untuk menjangkau audiens Anda di berbagai platform.' },
        { name: 'keywords', content: 'StreamPEG, streaming berbasis cloud, YouTube streaming, Facebook streaming, Instagram streaming, Shopee streaming, Twitch streaming, TikTok streaming, Twitter streaming, LinkedIn streaming, multi-platform streaming, streaming efisien, streaming mudah, solusi streaming, distribusi konten' }
    ],
})

const superiorities = ref([
  {
    title: "<div class='text-red-500'>Mudah dan Cepat</div>",
    description: "Unggah file video Anda dan langsung siarkan ke YouTube, Facebook, Instagram, Shopee, Twitch, Tiktok, Twitter, ataupun LinkedIn dengan hanya beberapa klik.",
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
    description: "memudahkan distribusi konten Anda langsung ke berbagai platform seperti YouTube, Facebook, Instagram, Shopee, Twitch, TikTok, Twitter, dan LinkedIn.",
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

const supportedPlatforms = [
  { icon: youtube, name: "YouTube" },
  { icon: facebook, name: "Facebook" },
  { icon: instagram, name: "Instagram" },
  { icon: shopee, name: "Shopee" },
  { icon: twitch, name: "Twitch" },
  { icon: tiktok, name: "Tiktok" },
  { icon: twitter, name: "Twitter" },
  { icon: linkedin, name: "LinkedIn" }
]

const features = ref([
  {
    name: "Multistream",
    value: "Ya",
    icon: mdiMulticast
  },
  {
    name: "Penyimpanan Cloud",
    value: "5GB",
    icon: mdiServer
  },
  {
    name: "Harga",
    value: "Rp. 3,4722 perMenit perStream",
    icon: mdiCurrencyUsd,
  },
  {
    name: "Demo",
    value: "Gratis saldo Rp 15.000 untuk pengguna baru",
    icon: mdiAccountHardHatOutline
  },
  {
    name: "Media Streaming",
    value: "File Video",
    icon: mdiFolderPlay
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
              Gerbang Anda Menuju Streaming Tanpa Batas
            </div>
            <div class="subslogan">
              Nikmati streaming tanpa hambatan dengan teknologi cloud mutakhir
              kami.
            </div>
            <router-link to="/signup">
              <button
                class="bg-black text-white rounded-lg py-2 px-3 mt-5 hover:bg-gray-800 ease-in-out duration-100">Mulai
                Sekarang</button>
            </router-link>
          </div>
          <div class="right">
            <img :src="mainImage" :alt="config.app.name" :title="config.app.name" class="rounded-lg image shadow-2xl" />
          </div>
        </div>
      </div>
    </div>
    <div class="small-container target-market mt-20 gap-20">
      <div class="text">
        <div class="title">Buat Dunia Anda, Biarkan Kami yang Bekerja!</div>
        <div class="desc mt-10">Anda Tipe Kreator Seperti Apa? Apakah Anda seorang Gamer, Musisi, Podcaster atau lainnya
          - Kami akan membantu Anda menggapai potensi penuh dan membuat konten yang selalu Anda impikan.</div>
      </div>
      <div>
        <img :src="listOfVideos" alt="list of videos" />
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
    <div class="small-container mt-10">
      <Divider>Fitur Yang Kami Tawarkan</Divider>
    </div>
    <div class="features-container small-container mw-7/12">
      <div class="feature-item" v-for="(feature, i) in features" :key="i" :id="i">
        <div class="feature-title">
          <SvgIcon class="feature-icon" :path="feature.icon" type='mdi'></SvgIcon>
          <div class="feature-text">{{ feature.name }}</div>
        </div>
        <div class="feature-value">{{ feature.value }}</div>
      </div>
    </div>
    <div class="gogogo small-container flex align-items-center mt-10">
      <div class="left-text w-fit text-black text-3xl w-full bg-red flex gap-2 align-items-center">Go live in <div class="text-red-500 line-through">Minutes</div>Seconds.</div>
      <div class="icons flex p-2 ml-auto mr-0 align-items-center gap-0.5">
        <div class="platform" v-for="(platform, i) in supportedPlatforms" :key="i">
          <img :src="platform.icon" :alt="platform.name" class="platform-image w-12" :title="platform.name" />
        </div>
      </div>
    </div>
    <div class="level-up bg-black py-10">
      <div class="small-container">
        <div class="text text-white">
          <img :alt="config.app.name" :src="icon" class="w-12"/>
          <div class="title text-2xl mt-4">Tingkatkan Level Konten Anda</div>
          <div class="desc text-xl mt-1">Dengan {{ config.app.name }} - Solusi Streaming Cloud Terbaik untuk Kreator Konten Profesional.</div>
        </div>
      </div>
    </div>
  </div>
  <Footer></Footer>
</template>
