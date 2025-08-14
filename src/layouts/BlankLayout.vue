<template>
  <div>
    <div class="page-content">
      <transition name="fade" mode="out-in">
        <router-view />
      </transition>
    </div>
  </div>
</template>

<script setup>
// No local state or props needed in script setup for this component
</script>

<script>
// Optional global meta info using vue-meta or vueuse/head (if you're using it in Vue 3)
export default {
  name: 'MainLayout',
  metaInfo: {
    titleTemplate: '%s - Cyberfort',
    htmlAttrs: {
      lang: 'en',
      amp: true
    }
  }
};
</script>
