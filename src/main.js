import "ant-design-vue/dist/reset.css";

import { createApp } from "vue";
import { createPinia } from "pinia";
import { Divider } from "ant-design-vue";
import config from "@/config";
import socketio from "socket.io-client";

import App from "./App.vue";
import router from "./router";
import VueCookies from "vue-cookies";
import VueSocketIO from "vue-socket.io";
import { createHead } from "unhead";
import VueClipboard from "vue-clipboard2";

createHead();

const app = createApp(App);
app.use(createPinia());
app.use(router);
app.use(Divider);
app.use(VueCookies, {
  expires: "30d", // default 1 week
});
app.use(VueClipboard);

app.mount("#app");
