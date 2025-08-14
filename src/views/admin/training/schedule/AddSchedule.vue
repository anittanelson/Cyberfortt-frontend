<template>
  <form @submit.prevent="handleSubmit" class="form-wrapper">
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
      text="Save"
      loading-text="Saving..."
      :disabled="loading"
    />
  </form>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/store/user'
import axios from 'secure-axios'
import urls from '@/data/urls'

const emit = defineEmits(['success'])
const { currentUser } = useUserStore()
const route = useRoute()
const loading = ref(false)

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

const startDate = ref(null)

function disableTillToday(date) {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  tomorrow.setHours(0, 0, 0, 0)
  return date < tomorrow
}

function setDateLimit() {
  startDate.value = new Date(form.value.start_date)
  form.value.end_date = ''
}

function disabledEndDate(date) {
  if (startDate.value) {
    return date < new Date(startDate.value)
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
    const payload = {
      api_key: currentUser.api_key,
      training: route.params.id,
      ...form.value
    }

    const { data: json } = await axios.form(urls.admin.event.training.schedule.addEdit, payload)

    if (!json.error) {
      notify('Successfully Added Training Schedule..!', 'Success', { type: 'success' })
      emit('success')
      resetForm()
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

function resetForm() {
  form.value = {
    start_date: '',
    end_date: '',
    class_start_time: '',
    class_end_time: '',
    location: ''
  }
}

function notify(msg, title, options) {
  if (typeof window.$notify === 'function') {
    window.$notify(msg, title, options)
  } else {
    console.log(`[${title}] ${msg}`);

  }
}
</script>