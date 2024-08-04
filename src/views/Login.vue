<script setup>
import leftImage from '@/assets/images/ilustration/gamer-livestream.png'
import { onMounted, reactive, ref, watch } from 'vue';
import icon from '@/assets/icon/streampeg-rectangle.png'
import config from '@/config'
import { Input, Alert } from 'ant-design-vue'
import Icon from '@jamescoyle/vue-icon'
import {
    mdiArrowRightThin
} from "@mdi/js"
import googleIcon from '@/assets/icon/company/google.png'
import validator from 'validator'
import request from '@/utils/request';
import AuthenticatedRedirector from '@/components/AuthenticatedRedirector.vue'
import { useRouter } from 'vue-router'
import { useHead } from 'unhead'
useHead({
    meta: [
        { name: 'description', content: 'Login ke StreamPEG untuk memulai streaming ke berbagai platform seperti YouTube, Facebook, Instagram, Shopee, Twitch, TikTok, Twitter, dan LinkedIn.' },
        { name: 'keywords', content: 'StreamPEG, login StreamPEG, streaming login, streaming platform login, YouTube streaming, Facebook streaming, Instagram streaming, Shopee streaming, Twitch streaming, TikTok streaming, Twitter streaming, LinkedIn streaming' }
    ],
})

const email = ref('')
const password = ref('')
const loginDisabled = ref(false)
const errors = ref({
    email: 'Email tidak valid',
    password: 'Password terlalu pendek',
    global: false
})

const router = useRouter()

watch([email, password], ([email, password]) => {
    const validEmail = validator.isEmail(email.trim())
    errors.value.email = validEmail ? false : 'Email tidak valid'
    errors.value.password = password.trim().length < 3 ? 'Password terlalu pendek' : false
    errors.value.global = false
})

const login = () => {
    if(!errors.value.email && !errors.value.password && !loginDisabled.value) {
        errors.value.global = false
        loginDisabled.value = true
        request('/auth/login', 'POST', { email: email.value, password: password.value }).then((data) => {
            if(data.hash) {
                $cookies.set('session', data.hash)
                router.push('/app')
            }
        }).catch(err => errors.value.global = err.toString()).finally(() => loginDisabled.value = false)
    }
}

const withGoogle = () => window.location.href = config.api.base + '/auth/google'

onMounted(() => {
    const query = new URLSearchParams(window.location.href.split('?')[1])
    if(query.has('session')) {
        $cookies.set('session', query.get('session'))
        router.push('/app')
    }
})
</script>

<style src="@/styles/Auth.scss"></style>
<template>
    <AuthenticatedRedirector />
    <div class="auth-container login">
        <div class="left-image-container" :style="reactive({
            backgroundImage: `url('${leftImage}')`
        })"></div>
        <div class="right-form py-10 px-4">
            <router-link to='/'>
                <img :src="icon" :alt="config.app.name" :title="config.app.name" class="icon w-12 mx-auto">
            </router-link>
            <div class="text-center text-2xl mt-2 font-light">Log In</div>
            <p class="text-gray-600 text-lg text-center mt-1">Log in ke <b>{{ config.app.name }}</b> dengan <b>{{
                config.app.name }} ID</b></p>
            <Alert v-if="errors.global" type='error' class="mt-4" :message="errors.global">{{ errors.global }}</Alert>
            <Input size='large' placeholder='Email' class="mt-6" :value="email" @input="e => email = e.target.value"
                :on-keyup="e => e.keyCode === 13 && login()"
                autofocus />
                <p class='text-red-700 text-xs ml-1 mt-1' v-if="errors.email">{{ errors.email }}</p>
            <Input size='large' placeholder='Password' type="password" class="mt-4" :value="password"
                @input="e => password = e.target.value" 
                :on-keyup="e => e.keyCode === 13 && login()"
                />
                <p class='text-red-700 text-xs ml-1 mt-1' v-if="errors.password">{{ errors.password }}</p>
            <button
                class="rounded-lg shadow-2xl flex items-center gap-2 py-2 w-full bg-purple-900 text-white mt-4 hover:bg-purple-800 disabled:bg-gray-500 disabled:cursor-not-allowed"
                :disabled="loginDisabled || errors.email || errors.password"
                @click="login()">
                <div class="flex items-center w-fit mx-auto gap-2 hover:gap-3 duration-200 ease-in-out">
                    <div class="text">Log In</div>
                    <Icon type="mdi" :path="mdiArrowRightThin" />
                </div>
            </button>
            <!-- Forgot password -->
            <router-link class='underline text-sm text-center mx-auto w-fit flex mt-4 text-black hover:text-gray-700'
                to='/forgot-password'>Lupa Password</router-link>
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
            <div class="mt-8 text-center text-gray-600">Belum mempunyai akun ? <u><router-link
                        class="font-bold hover:text-gray-800" to='/signup'>Daftar</router-link></u></div>
        </div>
    </div>
</template>