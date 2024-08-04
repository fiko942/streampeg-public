<style src="@/styles/ResetPassword.scss"></style>


<script setup>
    import request from '@/utils/request'
    import { onMounted, ref, watch } from 'vue'
    import { useRoute } from 'vue-router'
    import { Spin, Divider, Input } from 'ant-design-vue'
    import config from '@/config'
    import icon from '@/assets/icon/streampeg-rectangle.png'
    import Footer from '@/components/Footer.vue'
    import errorDanger from '@/assets/images/ilustration/error-danger.png'
    import pinkCheckCircle from '@/assets/images/ilustration/pink-check-circle.png'
    import AuthenticatedRedirector from '@/components/AuthenticatedRedirector.vue'

    const error = ref(null)
    const email = ref(null)
    const route = useRoute()
    
    const pass = ref('')
    const confirmPass = ref('')
    const passwordError = ref('Password terlalu pendek')
    const loading = ref(false)
    const success = ref(false)

    const reset = () => {
        if(passwordError.value !== null || loading.value) { return }
        loading.value = true
        request('/auth/resetPassword', 'POST', {
            newPassword: btoa(pass.value.trim()),
            hash: route.query.h,
            created: route.query.c
        }).then(() => {
            success.value = true
        }).catch(err => console.error(err.message || err))
        .finally(() => loading.value = false)
    }

    onMounted(() => {
        request('/auth/getResetPassTokenDetail', 'POST', {
            created: route.query.c,
            hash: route.query.h
        }).then(data => {
            email.value = data.email
        }).catch(err => {
            console.error(err)
            error.value = err
        })
    })

    watch([pass, confirmPass], () => {
        if(pass.value.trim().length < 3) { passwordError.value = 'Password terlalu pendek' } 
        else if(pass.value.trim() !== confirmPass.value.trim()) { passwordError.value = 'Password tidak sama' } 
        else { passwordError.value = null }
    })
</script>

<template>
    <AuthenticatedRedirector></AuthenticatedRedirector>
    <div class='bg-white mx-auto mt-20 reset-password-container shadow-lg rounded-xl px-10 py-12'>
        <div class="app flex items-center gap-2 w-fit mx-auto">
            <img :alt="config.app.name" :src="icon" :title="config.app.name" class="w-12" />
            <div class="name text-gray-900 font-bold text-xl">{{ config.app.name }}</div>
        </div>
        <Divider />
        <!-- If ready to reset the password -->
        <div v-if="error === null && email !== null && success === false">
            <div class="text-gray-700 text-lg font-semibold text-center mt-4">Reset Password</div>
            <p class="text-gray-600 text-center mt-1">Masukkan password baru anda</p>
            <div class='gap-4 flex-col flex mx-auto mt-4'>
                <Input placeholder='Password Baru' type='password' :value="pass" @input="e => pass = e.target.value" :status="passwordError === null ? undefined : 'error'" 
                        @keyup="e => e.keyCode === 13 && reset()"
                        :disabled="loading"
                        autofocus
                    />
                <span v-if="passwordError !== null" class="text-sm text-red-600" style="margin-top: -15px">{{ passwordError }}</span>
                <Input placeholder='Konfirmasi Password Baru' type='password' :value="confirmPass" @input="e => confirmPass = e.target.value" :status="passwordError === null ? undefined : 'error'"
                        @keyup="e => e.keyCode === 13 && reset()"
                        :disabled="loading"
                    />
            </div>
            <div class="actions mt-4 w-fit ml-auto mr-0">
                <button @click="reset()" :disabled="passwordError !== null || loading" class="bg-black text-white px-2 py-1 rounded-lg shadow-lg disabled:bg-gray-500 disabled:cursor-not-allowed">Atur Ulang</button>
            </div>
        </div>
        <!-- -->
        <!-- Loading element -->
         <div v-if="error === null && email === null && success === false">
            <Spin size='large' class="flex mx-auto w-fit mt-10" />
         </div>
         <!-- If invalid token -->
          <div v-if="error == 'INVALID_TOKEN' && success === false">
            <img
                alt="Invalid token"
                :src="errorDanger"
                class="w-40 flex mx-auto mt-2"
            />
            <div class="text-lg text-black text-center font-bold mt-4">Link Tidak Valid</div>
            <router-link to="/login" class="w-fit flex mx-auto">
                <button class="bg-gray-900 text-white py-1 px-3 rounded shadow-lg flex mx-auto mt-2">Login</button>
            </router-link>
          </div>
          <!-- If token is expired -->
          <div v-if="error == 'EXPIRED_TOKEN' && success === false">
            <img
                alt="Invalid token"
                :src="errorDanger"
                class="w-40 flex mx-auto mt-2"
            />
            <div class="text-lg text-black text-center font-bold mt-4">Link Kadaluarsa</div>
            <p class="text-gray-800">Link sudah kadaluarsa, silahkan buat ulang jika Anda masih lupa password <u><router-link to='/forgot-password'>disini</router-link></u>.</p>
            <router-link to="/login" class="w-fit flex mx-auto">
                <button class="bg-gray-900 text-white py-1 px-3 rounded shadow-lg flex mx-auto mt-2">Login</button>
            </router-link>
          </div>
          <!-- If successed -->
           <div class="" v-if="success">
                <img
                    class="w-40 flex mx-auto mt-2"
                    :src="pinkCheckCircle"
                    alt='Berhasil'
                />
                <div class="text-lg text-black text-center font-bold mt-4">Berhasil</div>
                <p class="text-gray-800">Password Anda telah berhasil diubah, silahkan login untuk melanjutkan</p>
                <router-link to="/login" class="w-fit flex mx-auto">
                    <button class="bg-gray-900 text-white py-1 px-3 rounded shadow-lg flex mx-auto mt-2">Login</button>
                </router-link>
           </div>
    </div>
    <div class="mt-10">
        <Footer></Footer>
    </div>
</template>