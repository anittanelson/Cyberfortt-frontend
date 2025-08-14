<template>
  <div class="pt-6">
  <div class="col card bs-5 ">
    <h4 class="text-left">Training Schedule Calendar</h4>
    <FullCalendar ref="fullCalendar" :options="calendarOptions" />
    <p v-if="!details.success">Dashboard currently unavailable.</p>

    <modal
      no-close-on-backdrop
      title="Schedule Details"
      ref="eventModal"
      width="45r"
      header-color="primary"
    >
      <div v-if="selectedEvents.length === 0">
        No events available for the selected date.
      </div>
      <div v-else>
        <div v-for="event in selectedEvents" :key="event.title">
          <table class="w-full text-sm my-2">
            <tr>
              <td class="font-bold pr-2">Title :</td>
              <td>{{ event.title }}</td>
            </tr>
            <tr>
              <td class="font-bold pr-2">Time :</td>
              <td>{{ event.title2 }}</td>
            </tr>
          </table>
        </div>
      </div>
    </modal>
  </div>
  </div>
</template>
<script setup>
import { ref, computed, onMounted } from 'vue'
import FullCalendar from '@fullcalendar/vue3' // ✅ Use the Vue 3 version
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'
import listPlugin from '@fullcalendar/list'

import { useUserStore } from '@/store/user'
import axios from 'secure-axios'
import urls from '../../../../../data/urls'

const userStore = useUserStore()
const currentUser = computed(() => userStore.currentUser)

const fullCalendar = ref(null)
const eventModal = ref(null)
const details = ref('')
const loading = ref(false)
const saving = ref(false)
const selectedEvents = ref([])
const selectedDate = ref('')

const calendarOptions = ref({
  plugins: [interactionPlugin, dayGridPlugin, listPlugin],
  initialView: 'dayGridMonth',
  selectable: true,
  eventClick: handleEventClick,
  dateClick: handleDateClick,
  headerToolbar: {
    left: 'prev,next today',
    center: 'title',
    right: 'dayGridMonth,listMonth',
  },
  eventTimeFormat: {
    hour: 'numeric',
    minute: '2-digit',
  },
  events: [],
  eventColor: '#4169E1',
  eventTextColor: '#ffffff',
  eventBorderColor: '#ffffff',
  eventDidMount(info) {
    if (!info.event.extendedProps.enabled) {
      info.el.style.backgroundColor = '#989594'
    }
  },
})

const loadDetails = async () => {
  loading.value = true
  try {
    const response = await axios.get(urls.admin.event.training.schedule.calendar)
    const json = response.data
    if (!json.error) {
      details.value = json
      const formattedEvents = []

      json.data.forEach(event => {
        const startDate = new Date(event.start)
        const endDate = new Date(event.end)
        const currentDate = new Date(startDate)

        while (currentDate.getTime() <= endDate.getTime()) {
          const formattedDate = currentDate.toISOString().split('T')[0]
          formattedEvents.push({
            title: event.title,
            start: formattedDate,
            title2: event.title2,
            enabled: event.disable,
          })
          currentDate.setDate(currentDate.getDate() + 1)
        }
      })

      calendarOptions.value.events = formattedEvents
    }
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

function handleDateClick(info) {
  const clickedDate = info.dateStr
  const filtered = calendarOptions.value.events.filter(e => e.start === clickedDate)
  if (filtered.length > 0) {
    selectedEvents.value = filtered
    selectedDate.value = clickedDate
    eventModal.value.show()
  }
}

function handleEventClick(info) {
  const clickedDate = info.event.startStr
  const filtered = calendarOptions.value.events.filter(e => e.start === clickedDate)
  if (filtered.length > 0) {
    selectedEvents.value = filtered
    selectedDate.value = clickedDate
    eventModal.value.show()
  }
}

onMounted(loadDetails)
</script>
<style scoped>
.text-left {
  text-align: left;
}
.card {
  background-color: var(--card-bg, #fff);
  padding: 1rem;
  border-radius: 0.5rem;
  box-shadow: var(--shadow, 0 2px 4px rgba(0, 0, 0, 0.1));
}
.bs-5 {
  box-shadow: 0 0 15px rgba(0, 0, 0, 0.1);
}
</style>
