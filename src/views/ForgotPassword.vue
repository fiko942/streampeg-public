<script setup>
import leftImage from '@/assets/images/ilustration/gamer-livestream.png'
import { reactive, ref, watch } from 'vue';
import icon from '@/assets/icon/streampeg-rectangle.png'
import config from '@/config'
import { Input, Alert } from 'ant-design-vue'
import Icon from '@jamescoyle/vue-icon'
import {
    mdiSend 
} from "@mdi/js"
import validator from 'validator'
import request from '@/utils/request';
import AuthenticatedRedirector from '@/components/AuthenticatedRedirector.vue'
import pinkCheckCircle from '@/assets/images/ilustration/pink-check-circle.png'
import { useHead } from 'unhead'

useHead({
    meta: [
        { name: 'description', content: 'Atur ulang kata sandi Anda di StreamPEG. Solusi streaming berbasis cloud yang mendukung YouTube, Facebook, Instagram, Shopee, Twitch, TikTok, Twitter, dan LinkedIn. Ikuti langkah-langkah mudah untuk memulihkan akses ke akun Anda.' },
        { name: 'keywords', content: 'StreamPEG lupa password, atur ulang kata sandi StreamPEG, pemulihan kata sandi StreamPEG, reset password, streaming berbasis cloud, YouTube streaming, Facebook streaming, Instagram streaming, Shopee streaming, Twitch streaming, TikTok streaming, Twitter streaming, LinkedIn streaming, pemulihan akun' }
    ],
})

const email = ref('')
const password = ref('')
const loginDisabled = ref(false)
const success = ref(false)
const errors = ref({
    email: "Email tidak valid",
    global: false
})

watch([email, password], ([email, password]) => {
    const validEmail = validator.isEmail(email.trim())
    errors.value.email = validEmail ? false : 'Email tidak valid'
    errors.value.global = false
})

const forgotPassword = () => {
    if(!errors.value.email && !loginDisabled.value) {
        errors.value.global = false
        loginDisabled.value = true
        request('/auth/forgotPassword', 'POST', { email: email.value }).then((data) => {
            success.value = true
        }).catch(err => errors.value.global = err.toString()).finally(() => loginDisabled.value = false)
    }
}
</script>

<style src="@/styles/Auth.scss"></style>
<template>
    <AuthenticatedRedirector />
    <div class="auth-container login">
        <div class="left-image-container" :style="reactive({
            backgroundImage: `url('${leftImage}')`
        })"></div>
        <div class="right-form py-10 px-4" v-if="success">
            <router-link to='/'>
                <img :src="icon" :alt="config.app.name" :title="config.app.name" class="icon w-12 mx-auto">
            </router-link>
            <div class="text-center text-2xl mt-2 font-light">Lupa Password</div>
            <p class="text-gray-600 text-sm text-center mt-1">Instruksi untuk melakukan reset password sudah dikirim ke email <b>{{ email }}</b>, silahkan periksa <b>inbox</b> / <b>spam</b> Anda.</p>
            <img :src="pinkCheckCircle" alt="Email sent" class="ilustration-finished mt-10 w-32 mx-auto">
            <router-link to='/login' class="flex mx-auto w-fit">
                <button
                    class="bg-gray-700 text-white px-4 py-1 rounded-lg hover:shadow-lg duration-100 ease-in-out mx-auto flex mt-8"
                >Login</button>
            </router-link>  
        </div>
        <div class="right-form py-10 px-4" v-if="!success">
            <router-link to='/'>
                <img :src="icon" :alt="config.app.name" :title="config.app.name" class="icon w-12 mx-auto">
            </router-link>
            <div class="text-center text-2xl mt-2 font-light">Lupa Password</div>
            <p class="text-gray-600 text-sm text-center mt-1">Masukkan email Anda, kami akan mengirimkan instruksi untuk reset password melalui email.</p>
            <Alert v-if="errors.global" type='error' class="mt-4" :message="errors.global">{{ errors.global }}</Alert>
            <Input size='large' placeholder='Email' class="mt-6" :value="email" @input="e => email = e.target.value"
                :on-keyup="e => e.keyCode === 13 && forgotPassword()"
                autofocus />
                <p class='text-red-700 text-xs ml-1 mt-1' v-if="errors.email">{{ errors.email }}</p>
            <button
                class="rounded-lg shadow-2xl flex items-center gap-2 py-2 w-full bg-purple-900 text-white mt-4 hover:bg-purple-800 disabled:bg-gray-500 disabled:cursor-not-allowed"
                :disabled="loginDisabled || errors.email"
                @click="forgotPassword()">
                <div class="flex items-center w-fit mx-auto gap-2 hover:gap-3 duration-200 ease-in-out">
                    <div class="text">Kirim</div>
                    <Icon type="mdi" :path="mdiSend" />
                </div>
            </button>
            <!-- Forgot password -->
            <router-link class='underline text-sm text-center mx-auto w-fit flex mt-4 text-black hover:text-gray-700'
                to='/login'>Ingat Password</router-link>
            <!-- Create an account -->
            <div class="mt-8 text-center text-gray-600">Belum mempunyai akun ? <u><router-link
                        class="font-bold hover:text-gray-800" to='/signup'>Daftar</router-link></u></div>
        </div>
    </div>
</template>