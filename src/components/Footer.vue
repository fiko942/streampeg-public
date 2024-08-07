<style src="@/styles/Footer.scss"></style>

<script setup>
import icon from "@/assets/icon/streampeg-rectangle.png"
import config from '@/config'
import {ref} from 'vue'
import Icon from '@jamescoyle/vue-icon'
import {
    mdiFacebook,
    mdiWhatsapp,
    mdiEmail
} from '@mdi/js'
import ContactFloating from '@/components/ContactFloating.vue'

const contacts = ref([
    {name: "Facebook", icon: mdiFacebook, url: 'https://web.facebook.com/StreamPEG/'},
    {name: "WhatsApp", icon: mdiWhatsapp, url: 'https://wa.me/6281255444932'},
    {name: "Email", icon: mdiEmail, url: 'mailto:tobellord@gmail.com'}   
])
</script>
<template>

    <div class="footer-main-component py-8">
        <div class="footer-container flex gap-6">
            <!-- Left -->
            <div class="flex flex-col w-fit">
                <!-- App -->
                <div class="flex items-center gap-2">
                    <img :src="icon" :alt="config.app.name" :title="config.app.name" class="w-12" />
                    <div class="text-xl font-bold">{{ config.app.name }}</div>
                </div>
                <div class="text-gray-600 font-medium text-lg mt-2">Solusi untuk Streaming Cloud</div>
                <div class="contacts flex gap-3 flex-wrap mt-2">
                    <div class="contact" v-for="(contact, i) in contacts" :key="i">
                        <a :href="contact.url" target="_blank">
                            <Icon class="icon" :path="contact.icon" type="mdi" size='30'></Icon>
                        </a>
                    </div>
                </div>
            </div>
            <div class="link-containers flex gap-10">
                <div class="link-container">
                    <div class="title font-bold text-gray-500">{{ config.app.name }}</div>
                    <div class="links flex flex-col mt-2 font-semibold text-gray-800">
                        <router-link to="/about" class="hover:text-gray-500">Tentang</router-link>
                        <router-link to="/faq" class="hover:text-gray-500">Pertanyaan Umum</router-link>
                        <router-link to="/terms" class="hover:text-gray-500">Ketentuan</router-link>
                        <router-link to="/terms#privacy-policy" class="hover:text-gray-500">Privasi</router-link>
                        <router-link to="/meet-our-team" class="hover:text-gray-500">Temui Tim Kami</router-link>
                    </div>
                </div>
                <div class="link-container">
                    <div class="title font-bold text-gray-500">Integrasi</div>
                    <div class="links flex flex-col mt-2 font-semibold text-gray-800">
                        <router-link to="/app/api" class="hover:text-gray-500">API</router-link>
                        <a href="https://api-docs.streampeg.com" target="_blank" class="hover:text-gray-500">Dokumentasi API</a>
                    </div>
                </div>
            </div>
        </div>
    </div>
    <ContactFloating />
</template>