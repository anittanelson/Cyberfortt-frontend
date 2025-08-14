<template>
  <div class="page page-normal">
    <notifications />

    <nav-bar
      @link-event="linkEvent"
      hover-effect="basic-0"
      :logo-text="'CyberFort'"
      drop-down-animation="bounce"
      :items="menu"
      class="navbar navbar-dark navbar-federal navbar-top border-bottom "
      :colored="true"
      has-separator
      @logo-clicked="redirect"
    >
    
      <template #logo>
        <img
          src="../assets/images/logo.png"
          class="mr-2"
          style="width: 100px; background-color: white"
          alt="CyberFort"
        />
      </template>
    </nav-bar>

    <div class="page-content container-fluid">
      <router-view />
    </div>

    <div class="bg p-3">
      Powered by Xeoscript Technologies
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { ref } from 'vue'

 import NavBar from 'lego-framework-vue3/src/navigations/NavBar.vue';

import getMenu from '../data/menu'
// import axios from 'secure-axios'
// import urls from '@/data/urls'



const router = useRouter()
const menu = ref(getMenu())

function redirect() {
  router.push({ path: '/' })
}

function linkEvent(name) {
  if (name === 'logout') {
    localStorage.clear()
    authStore.signOut() // Pinia action
    axios.get(urls.auth.logout)
    router.push({ path: '/login/' })
  }
}
</script>

<script>
export default {
  name: 'MainLayout',
  metaInfo: {
    titleTemplate: '%s - CyberFort',
    htmlAttrs: {
      lang: 'en',
      amp: true
    }
  }
}
</script>

<style scoped>
  .navbar{
    background-color: #274466;
  }
  .bg{
    background-color:#274466;
    color: white;
  }
</style>
