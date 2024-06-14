<script setup>
import MainHeaderVue from "../components/MainHeader.vue";
import config from "../config";
import mainImage from "@/assets/images/home-main-image.jpeg";
</script>

<style lang="sass" src="@/styles/Home.scss"></style>

<template>
  <MainHeaderVue></MainHeaderVue>
  <div class="home-page">
    <div class="bg-gradient">
      <div class="small-container py-40">
        <div class="flex-main gap-3">
          <div class="left">
            <div class="slogan">
              Gerbang Anda ke Streaming YouTube Tanpa Batas
            </div>
            <div class="subslogan">
              Nikmati streaming tanpa hambatan dengan teknologi cloud mutakhir
              kami.
            </div>
          </div>
          <div class="right">
            <img :src="mainImage" :alt="config.app.name" :title="config.app.name" 
              class="rounded-lg image shadow-2xl"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
