<script setup>
import MainHeaderVue from "../components/MainHeader.vue";
import config from '@/config'
import Footer from '@/components/Footer.vue'
import { useHead } from 'unhead'

useHead({
    meta: [
        { name: 'description', content: 'Pelajari lebih lanjut tentang StreamPEG, solusi streaming berbasis cloud yang mendukung YouTube, Facebook, Instagram, Shopee, Twitch, TikTok, Twitter, dan LinkedIn. Temukan bagaimana kami membantu kreator konten untuk menjangkau audiens mereka di berbagai platform.' },
        { name: 'keywords', content: 'Tentang StreamPEG, StreamPEG, solusi streaming, streaming berbasis cloud, YouTube streaming, Facebook streaming, Instagram streaming, Shopee streaming, Twitch streaming, TikTok streaming, Twitter streaming, LinkedIn streaming, distribusi konten, kreator konten, multi-platform streaming' }
    ],
})
</script>

<template>
  <MainHeaderVue />
  <div class="about-page pb-10">
    <div class="bg-gradient pt-16 w-full py-16">
      <div class="small-container">
        <b class="text-center text-gray-900 flex w-fit mx-auto text-2xl [text-shadow:_0_1px_0_rgb(0_0_0_/_40%)]" >Hi, We are {{ config.app.name }}</b>
        <p class="text-center [text-shadow:_0_1px_0_rgb(0_0_0_/_40%)] text-gray-600 font-bold text-lg mt-4">Kami menyediakan Layanan Live Streaming YouTube berbasis cloud dengan berbagai variasi teknologi computing yang didesain sesuai kebutuhan Anda.</p>
      </div>
    </div>
    <div class="glance small-container mt-9">
      <div class="title text-center text-3xl font-bold text-gray-800">Sekilas tentang {{ config.app.name }}</div>
      <p class="text-gray-600 text-center text-sm mt-3">{{ config.app.name }} merupakan YouTube Live Cloud Provider #1 di Indonesia, menawarkan berbagai layanan unggul dengan Data Center terbaik. Komitmen kami adalah mendukung percepatan kualitas digitalisasi untuk mengoptimalkan efektifitas dan skalabilitas dari para customer kami dalam melakukan live streaming.</p>
    </div>
    <div class="flex small-container mt-32">
      <div class="left flex flex-col gap-10">
        <div class="item">
          <div class="title text-3xl font-bold">Visi</div>
          <p class="mt-4 text-gray-700">Menjadi platform streaming cloud terdepan yang memfasilitasi kreator konten di seluruh dunia untuk berbagai karya mereka dengan mudah, efisien, dan berkualitas tinggi, serta mendorong inovasi dalam dunia streaming digital.
          </p>
        </div>
        <div class="item">
          <div class="title text-3xl font-bold">Misi</div>
          <p class="mt-4 text-gray-700">Di {{ config.app.name }}, misi kami adalah memberdayakan para konten kreator dengan teknologi streaming cloud yang inovatif dan mudah digunakan.
            Kami berkomitmen untuk menyediakan solusi streaming yang andal, dan efisien, dan berkualitas tinggi sehingga Anda dapat fokus pada hal yang paling penting: menciptakan dan membagikan konten yang menakjubkan kepada audiens Anda. Kami percaya bahwa
            setiap konten kreator berhak memiliki alat terbaik untuk mengekspresikan diri mereka dan mencapai potensi penuh mereka.
          </p>
        </div>
      </div>
    </div>
  </div>
  <Footer></Footer>
</template>

<style src="@/styles/About.scss"></style>