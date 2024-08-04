<script setup>
    import { useRoute } from 'vue-router'
    import errorDanger from '@/assets/images/ilustration/error-danger.png'
    import handshake from '@/assets/images/ilustration/handshake.png'
    import config from '@/config'
    import Footer from '@/components/Footer.vue'

    const route = useRoute()
</script>


<template>
    <div class="card max-w-screen-lg mx-auto py-20">
        <img :src="route.query.type === 'error' ? errorDanger : handshake" alt="Verifikasi Email"
            class="max-w-full w-48 flex mx-auto"
        >
        <div class="title text-center text-xl mt-6 font-bold text-gray-700">Verifikasi Alamat Email</div>
        <p class="text-red-800 text-center mt-2" v-if="route.query.type === 'error'">{{ route.query.message }}</p>
        <p class="text-gray-600 text-center mt-2" v-if="route.query.type !== 'error'">
            Terima kasih telah memverifikasi akun Anda. Kami sangat senang Anda bergabung dengan komunitas <b>{{ config.app.name }}</b>. Sekarang Anda
            dapat memulai menikmati seluruh fitur unggulan kami untuk melakukan live streaming dari file video Anda secara langsung ke YouTube. Selamat membuat konten yang luar biasa dan semoga sukses dengan streaming Anda!
        </p>
        <router-link to='/login'>
            <button class="mt-6 text-white bg-gray-700 px-3 py-2 rounded-lg shadow-lg mx-auto flex"
                v-if="route.query.type !== 'error'"
            >Masuk Sekarang</button>
        </router-link>
    </div>
    <Footer></Footer>
</template>