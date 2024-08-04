<script setup>
import leftImage from '@/assets/images/ilustration/gamer-livestream.png'
import { reactive, ref, watch } from 'vue';
import icon from '@/assets/icon/streampeg-rectangle.png'
import config from '@/config'
import { Alert, Checkbox, Input } from 'ant-design-vue'
import Icon from '@jamescoyle/vue-icon'
import {
    mdiArrowRightThin
} from "@mdi/js"
import googleIcon from '@/assets/icon/company/google.png'
import validator from 'validator'
import request from '@/utils/request';
import emailIlustration from '@/assets/images/ilustration/email.png'
import AuthenticatedRedirector from '@/components/AuthenticatedRedirector.vue'
import { useHead } from 'unhead'

useHead({
    meta: [
        { name: 'description', content: 'Bergabunglah dengan StreamPEG dan mulai streaming ke berbagai platform seperti YouTube, Facebook, Instagram, Shopee, Twitch, TikTok, Twitter, dan LinkedIn. Daftar sekarang untuk mendapatkan akses ke solusi streaming berbasis cloud yang mudah digunakan dan efisien.' },
        { name: 'keywords', content: 'Sign Up StreamPEG, daftar StreamPEG, bergabung dengan StreamPEG, solusi streaming berbasis cloud, YouTube streaming, Facebook streaming, Instagram streaming, Shopee streaming, Twitch streaming, TikTok streaming, Twitter streaming, LinkedIn streaming, daftar gratis, mulai streaming' }
    ],
})

const email = ref('')
const password = ref('')
const loginDisabled = ref(false)
const agree = ref(false)
const success = ref(false)

const errors = ref({
    email: 'Email tidak valid',
    password: 'Password terlalu pendek',
    global: false
})

watch([email, password], ([email, password]) => {
    const validEmail = validator.isEmail(email.trim())
    errors.value.email = validEmail ? false : 'Email tidak valid'
    errors.value.password = password.trim().length < 3 ? 'Password terlalu pendek' : false
    errors.value.global = false
})

const register = () => {
    if (!errors.value.email && !errors.value.password && !loginDisabled.value) {
        errors.value.global = false
        loginDisabled.value = true
        request('/auth/register', 'POST', {
            email: email.value,
            password: password.value
        }).then(data => {
            success.value = true
        }).catch(err => errors.value.global = err.toString())
        .finally(() => loginDisabled.value = false)
    }
}

const withGoogle = () => window.location.href =  config.api.base + '/auth/google'
</script>

<style src="@/styles/Auth.scss"></style>

<template>
    <AuthenticatedRedirector></AuthenticatedRedirector>
    <div class="auth-container login">
        <div class="left-image-container" :style="reactive({
            backgroundImage: `url('${leftImage}')`
        })"></div>
        <div class="right-form py-10 px-4" v-if="success">
            <img 
                :src="emailIlustration"
                alt="Email Terkirim"
                class="w-48 mx-auto"
            />
            <div class="title text-center text-xl font-semibold text-gray-700 mt-4">Pendaftaran Berhasil</div>
            <div class="desc text-center text-sm text-gray-600 mt-2">Silahkan cek email anda (<b>{{ email }}</b>) di <b>inbox</b> atau <b>spam</b> untuk melakukan verifikasi akunmu</div>
            <router-link to='/login'>
                <button class="flex w-fit py-1 px-3 bg-gray-700 text-white rounded-xl mx-auto mt-4">Log In</button>
            </router-link>
        </div>
        <div class="right-form py-10 px-4" v-if="!success">
            <router-link to='/'>
                <img :src="icon" :alt="config.app.name" :title="config.app.name" class="icon w-12 mx-auto">
            </router-link>
            <div class="text-center text-2xl mt-2 font-light">Sign Up</div>
            <p class="text-gray-600 text-lg text-center mt-1">Buat akun <b>{{ config.app.name }} ID</b> untuk
                menggunakan <b>{{ config.app.name }}</b></p>
            <Alert type='error' :message="errors.global" class="mt-4" v-if="errors.global"></Alert>
            <Input size='large' placeholder='Email' class="mt-6" :value="email" @input="e => email = e.target.value"
                :on-keyup="e => e.keyCode === 13 && login()" autofocus />
            <p class='text-red-700 text-xs ml-1 mt-1' v-if="errors.email">{{ errors.email }}</p>
            <Input size='large' placeholder='Password' class="mt-4" :value="password"
                @input="e => password = e.target.value" :on-keyup="e => e.keyCode === 13 && login()" />
            <p class='text-red-700 text-xs ml-1 mt-1' v-if="errors.password">{{ errors.password }}</p>
            <Checkbox
                :checked="agree"
                @change="e => agree = e.target.checked"
                class="mt-4"
            >
                <div>Saya setuju dengan 
                    <router-link class="hover:text-gray-500" to='/terms'><b><u>Ketentuan Layanan</u></b></router-link> dan
                    <router-link class="hover:text-gray-500" to="/terms#privacy-policy"><b><u>Kebijakan Privasi</u></b></router-link> {{ config.app.name }}
                </div>
            </Checkbox>
            <p class='text-red-700 text-xs ml-1 mt-1' v-if="!agree">Required</p>
            <button
                class="rounded-lg shadow-2xl flex items-center gap-2 py-2 w-full bg-purple-900 text-white mt-4 hover:bg-purple-800 disabled:bg-gray-500 disabled:cursor-not-allowed"
                :disabled="loginDisabled || errors.email || errors.password || !agree" @click="register()">
                <div class="flex items-center w-fit mx-auto gap-2 hover:gap-3 duration-200 ease-in-out">
                    <div class="text">Sign Up</div>
                    <Icon type="mdi" :path="mdiArrowRightThin" />
                </div>
            </button>
            <!-- Login with another platform -->
            <div class="text-center mt-8 text-xl">Melalui platform lainnya</div>
            <div class="methods flex flex-col gap-2 mt-3">
                <div
                    @click="withGoogle()"
                    class="method flex items-center w-full border-2 py-2 px-4 rounded-xl cursor-pointer border-gray-400 hover:border-gray-600 ease-in-out duration-200 hover:shadow-lg">
                    <img :src="googleIcon" alt="Continue with Google" class="icon w-8">
                    <div class="text font-bold text-lg text-gray-600 text-center w-full">Dengan Google</div>
                    <Icon type='mdi' :path="mdiArrowRightThin" size="30" class='text-gray-600'></Icon>
                </div>
            </div>
            <!-- Create an account -->
            <div class="mt-8 text-center text-gray-600">Sudah punya akun ? <u><router-link
                        class="font-bold hover:text-gray-800" to='/login'>Masuk</router-link></u></div>
        </div>
    </div>
</template>