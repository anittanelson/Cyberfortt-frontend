<script setup>
import ScheduleCalendar from '@/views/admin/event/event-training/training-schedule/ScheduleCalendar.vue';
</script>

<template>
  <div class="home p-4">
    <ScheduleCalendar />
    <p class="mt-4 text-muted text-sm"> <!-- You can customize this placeholder --> </p>
  </div>
</template>

<style scoped>
/* You can remove or adjust this if your framework defines these already */
.home {
  width: 100%;
  min-height: 100vh;
  /* background-color: var(--bg-color,#ECECEC); */
}
</style>