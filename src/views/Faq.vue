<script setup>
import MainHeaderVue from "../components/MainHeader.vue";
import config from '@/config'
import Footer from '@/components/Footer.vue'
import { ref } from 'vue'
import {
  Collapse,
  CollapsePanel,
  Space
} from 'ant-design-vue'
import { useHead } from 'unhead'

useHead({
    meta: [
        { name: 'description', content: 'Temukan jawaban untuk pertanyaan umum tentang StreamPEG, solusi streaming berbasis cloud yang mendukung YouTube, Facebook, Instagram, Shopee, Twitch, TikTok, Twitter, dan LinkedIn. Pelajari cara menggunakan platform kami dan manfaat yang ditawarkan.' },
        { name: 'keywords', content: 'StreamPEG FAQ, pertanyaan umum StreamPEG, solusi streaming, streaming berbasis cloud, YouTube streaming, Facebook streaming, Instagram streaming, Shopee streaming, Twitch streaming, TikTok streaming, Twitter streaming, LinkedIn streaming, cara menggunakan StreamPEG, manfaat StreamPEG, bantuan streaming' }
    ],
})

const items = ref([
  {
    q: "Apa itu Cloud atau Komputasi Awan ?",
    a: "Cloud adalah suatu konsep mengkombinasikan teknologi komputer dan teknologi berbasis internet dalam meningkatkan dan fleksibilitas layanan yang disesuaikan oleh pengguna dalam memenuhi kebutuhannya. Teknologi Komputer dinilai dapat berdampak besar terhadap efektif dan efisiensi suatu pekerjaan. Cloud menyediakan berbagai macam teknologi informasi yang merupakan abstraksi dan infrastruktur yang kompleks."
  },
  {
    q: "Berapa harga dari live streaming berbasis cloud ini ?",
    a: 'Harga layanan StreamPEG adalah Rp 3,4 per menit per live. Anda hanya akan dikenakan biaya untuk waktu live streaming yang aktif. Jika proses streaming tidak berjalan, saldo Anda tidak akan terpotong.'
  },
  {
    q: "Apa benefit yang saya dapatkan ketika mendaftar pertama kali?",
    a: "saat mendaftar pertama kali di StreamPEG, Anda akan mendapatkan storage sebesar 150MB untuk menyiapkan file video Anda, dan juga saldo sebesar Rp 15.000 untuk melakukan percobaan terhadap software kami. Namun benefit ini hanya didapatkan jika Anda terdeteksi sebagai pengguna aktif dan bukan untuk digunakan sebagai spam terhadap software kami. Kami mengharapkan penggunaan sesuai dengan kebijakan kami untuk memberikan pengalaman yang optimal kepada semua pengguna."
  },
  {
    q: "Bagaimana cara meningkatkan kapasitas penyimpanan (storage) saya ?",
    a: "Anda dapat meningkatkan kapasitas penyimpanan storage Anda di StreamPEG dengan cara melakukan deposit atau topup saldo ke akun Anda. Setelah Anda melakukan deposit, secara otomatis kapasitas penyimpanan Anda akan ter-upgrade menjadi 5GB."
  }
])
const activeKey = ref()
</script>

<template>
  <MainHeaderVue />
  <div class="faq-page pb-10">
    <div class="bg-gradient pt-16 w-full py-16">
      <div class="small-container">
        <b class="text-center text-gray-900 flex w-fit mx-auto text-2xl [text-shadow:_0_1px_0_rgb(0_0_0_/_40%)]" >Tanya Jawab Pertanyaan Umum</b>
        <p class="text-center [text-shadow:_0_1px_0_rgb(0_0_0_/_40%)] text-gray-600 font-bold text-lg mt-4">Semua tentang hal-hal dasar yang akan membantu Anda untuk memahami dan memanfaatkan layanan yang ditawarkan oleh {{ config.app.name }}.</p>
      </div>
    </div>
    <div class="small-container">
      <div class="title text-lg text-gray-600 text-center font-bold mt-10">Tanya Jawab</div>
      <Space direction="vertical" class="mt-7">
        <Collapse :activeKey="activeKey" @change="e => activeKey = e" collapsible="header" v-for="(item, i) in items">
          <CollapsePanel :key="i" :header="item.q">
            <p class="text-gray-700">{{ item.a }}</p>
          </CollapsePanel>
        </Collapse>
      </Space>
    </div>
  </div>
  <Footer></Footer>
</template>

<style src="@/styles/Faq.scss"></style>