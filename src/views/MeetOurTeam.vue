<script setup>
  import HeaderContainer from '@/components/MainHeader.vue'
  import Footer from '@/components/Footer.vue'
  import config from '@/config'
  import { ref } from 'vue'
  import wftimage from '@/assets/images/teams/wijifikoteren.png'
  import mutiaImage from '@/assets/images/teams/mutia.png'
  import rifkiImage from '@/assets/images/teams/rifki.png'
  import {
    mdiFacebook,
    mdiInstagram,
    mdiEmailOutline,
    mdiLinkedin
  } from '@mdi/js'
  import Icon from '@jamescoyle/vue-icon'
  import { useHead } from 'unhead'

  useHead({
      meta: [
          { name: 'description', content: 'Temui tim luar biasa di balik StreamPEG, solusi streaming berbasis cloud yang mendukung YouTube, Facebook, Instagram, Shopee, Twitch, TikTok, Twitter, dan LinkedIn. Kenali para profesional yang berdedikasi untuk memberikan layanan terbaik bagi Anda.' },
          { name: 'keywords', content: 'Meet Our Team StreamPEG, tim StreamPEG, solusi streaming berbasis cloud, YouTube streaming, Facebook streaming, Instagram streaming, Shopee streaming, Twitch streaming, TikTok streaming, Twitter streaming, LinkedIn streaming, profesional streaming, tim ahli, tentang kami StreamPEG' }
      ],
  })

  const teams = ref([
    {
      name: "Wiji Fiko Teren",
      roles: ['Founder', 'Programmer'],
      contacts: [
        { name: "LinkedIn", url: "https://www.linkedin.com/in/wiji-fiko-teren/", icon: mdiLinkedin },
        { name: "Facebook", url: "https://www.facebook.com/fiko.tobel/", icon: mdiFacebook },
        { name: "Email", url: "mailto:tobellord@gmail.com", icon: mdiEmailOutline },
        { name: "Instagram", url: "https://www.instagram.com/fikotobel/", icon: mdiInstagram }
      ],
      image: wftimage
    },
    {
      name: "Rhima Muthiya Qanita",
      roles: ['CS', 'Designer'],
      contacts: [
        { name: "Email", url: "mailto:rhimamuthiya396@gmail.com", icon: mdiEmailOutline },
      ],
      image: mutiaImage
    },
    {
      name: "Muchammad Rifqi Dzaki Arrafi",
      roles: ['Online Marketer'],
      contacts: [
        { name: "Instagram", icon: mdiInstagram, url: "https://www.instagram.com/rifkizakiar" },
      ],
      image: rifkiImage 
    }
  ])
</script>

<style src="@/styles/MeetOurTeam.scss" />

<template>
  <HeaderContainer />
    <div class="meet-our-team">
      <div class="bg-gradient h-[300px]">
        <div class="pt-32 small-container">
          <div class="title font-bold text-2xl text-center text-black">Hi, Kami adalah {{ config.app.name }}</div>
          <div class="desc text-center mt-4 font-bold text-gray-700">Kami menyediakan layanan streaming berbasis cloud yang dirancang khusus untuk kebutuhan live streaming di YouTube Anda.</div>
        </div>
      </div>
      <section class="mt-4 small-container">
        <div class="title text-gray-800 text-center text-lg">Kenali Tim Kami</div>
        <div class="desc text-gray-700 text-center text-sm mt-3">{{ config.app.name }} dengan tim luar biasa kami. Kami terus berusaha memberikan layanan terbaik untuk Anda</div>
        <div class="mx-auto p-4">
          <div class="teams grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div v-for="team in teams" :key="team.name" :id="team.name" class="bg-white rounded-lg shadow-3xl py-4 px-3 w-52 max-w-52">
              <img :src="team.image" :alt="team.name" class="w-full" :title="team.name" />
              <div class="name text-gray-700 font-bold mt-2 text-center">{{ team.name }}</div>
              <div class="roles flex gap-2 w-fit mx-auto mt-1">
                <div v-for="role in team.roles" class="text-xs bg-purple-900 text-white px-2 rounded-lg">{{ role }}</div>
              </div>
              <div class="medias flex items-center w-fit mx-auto mt-2 gap-1">
                <div v-for="contact in team.contacts">
                  <a :href="contact.url" target="_blank">
                    <Icon type="mdi" :path="contact.icon" class='text-gray-500' :size="20" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  <Footer />
</template>