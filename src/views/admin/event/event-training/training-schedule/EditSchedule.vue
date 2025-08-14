<template>
  <form @submit.prevent="handleSubmit" class="card bs-5 p-5">
    <div class="row">
      <validated-date-picker
        :disabled-date="disableTillToday"
        class="col-6"
        label="Start Date"
        v-model="form.start_date"
        format="DD-MM-YYYY"
        value-type="YYYY-MM-DD"
        :rules="rules.start_date"
        :disabled="loading"
        @input="setDateLimit"
      />

      <validated-date-picker
        :disabled-date="disabledEndDate"
        class="col-6"
        label="End Date"
        v-model="form.end_date"
        format="DD-MM-YYYY"
        value-type="YYYY-MM-DD"
        :rules="rules.end_date"
        :disabled="loading"
      />
    </div>

    <div class="row">
      <validated-input
        class="col-6"
        label="Class Start Time"
        type="time"
        v-model="form.class_start_time"
        :rules="rules.class_start_time"
        :disabled="loading"
      />
      <validated-input
        class="col-6"
        label="Class End Time"
        type="time"
        v-model="form.class_end_time"
        :rules="rules.class_end_time"
        :disabled="loading"
      />
    </div>

    <div class="row">
      <validated-input
        class="col-12"
        label="Location"
        v-model="form.location"
        :rules="rules.location"
        :disabled="loading"
      />
    </div>

    <btn
      class="trn"
      size="sm"
      :loading="loading"
      color="primary"
      text="Update"
      loading-text="Updating..."
      :disabled="loading"
    />
  </form>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'
import axios from 'secure-axios'
import urls from '@/data/urls'

const route = useRoute()
const router = useRouter()
const { currentUser } = useUserStore()
const loading = ref(false)
const startDate = ref(null)

const form = ref({
  start_date: '',
  end_date: '',
  class_start_time: '',
  class_end_time: '',
  location: ''
})

const rules = {
  start_date: { required: true },
  end_date: { required: true },
  class_start_time: { required: true },
  class_end_time: { required: true },
  location: { required: true }
}

function disableTillToday(date) {
  form.value.end_date = ''
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  tomorrow.setHours(0, 0, 0, 0)
  return date < tomorrow
}

function setDateLimit() {
  startDate.value = form.value.start_date
  form.value.end_date = ''
}

function disabledEndDate(date) {
  if (startDate.value) {
    const start = new Date(startDate.value)
    return date < start
  } else {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 2)
    tomorrow.setHours(0, 0, 0, 0)
    return date < tomorrow
  }
}

const handleSubmit = async () => {
  try {
    loading.value = true
    const payload = new FormData()
    payload.append('api_key', currentUser.api_key)
    payload.append('training', route.params.id)

    for (const key in form.value) {
      payload.append(key, form.value[key])
    }

    const response = await axios.post(urls.admin.event.training.schedule.addEdit, payload)
    const json = response.data

    if (!json.error) {
      notify('Successfully Edit Training Schedule..!', 'Success', { type: 'success' })
    } else {
      notify(json.errors || 'Validation failed.', 'Error', { type: 'warning' })
    }
  } catch (error) {
    if (error?.response?.data?.permission === false) {
      notify('Invalid Authentication..!', 'Permission Denied', { type: 'warning' })
    } else {
      notify('Something went wrong..!', 'Error', { type: 'error' })
    }
  } finally {
    loading.value = false
  }
}

function notify(msg, title, options) {
  if (typeof window.$notify === 'function') {
    window.$notify(msg, title, options)
  } else {
    console.log(`[${title}] ${msg}`)
  }
}
</script>

<style scoped>
</style>