import 'ant-design-vue/dist/reset.css';

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { Divider } from 'ant-design-vue'


import App from './App.vue'
import router from './router'
import VueCookies from 'vue-cookies'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(Divider)
app.use(VueCookies, {
    expires: '30d' // default 1 week
})

app.mount('#app')
