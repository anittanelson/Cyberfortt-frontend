<template>
  <form @submit.prevent="handleSubmit">
    <div class="row col-12">
      <validated-input
        class="col-4"
        label="Course id"
        v-model="form.course_id"
        :rules="rules.course_id"
        :disabled="loading"
      />
      <validated-input
        class="col-5"
        label="Title"
        v-model="form.title"
        :rules="rules.title"
        :disabled="loading"
      />
      <validated-input
        class="col-3"
        label="Type Of Training"
        v-model="form.type_of_training"
        :rules="rules.type_of_training"
        :disabled="loading"
      />
    </div>

    <div class="row col-12">
      <validated-textarea
        class="col-12"
        label="Content"
        v-model="form.content"
        :rules="rules.content"
        :disabled="loading"
      />
    </div>

    <div class="row col-12">
      <validated-input
        class="col-4"
        label="Duration"
        v-model="form.duration"
        :rules="rules.duration"
        :disabled="loading"
      />
      <validated-input
        class="col-4"
        label="Fees Text"
        v-model="form.fees_text"
        :rules="rules.fees_text"
        :disabled="loading"
      />
      <validated-input
        class="col-4"
        label="Fees Number"
        type="number"
        v-model="form.fees_number"
        :rules="rules.fees_number"
        :disabled="loading"
      />
    </div>

    <div class="row col-12">
      <validated-textarea
        class="col-12"
        label="Description 1"
        v-model="form.description_1"
        :rules="rules.description_1"
        :disabled="loading"
      />
      <validated-textarea
        class="col-12"
        label="Description 2"
        v-model="form.description_2"
        :rules="rules.description_2"
        :disabled="loading"
      />
      <validated-textarea
        class="col-12"
        label="Description 3"
        v-model="form.description_3"
        :rules="rules.description_3"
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
import axios from 'secure-axios'
import urls from '../../../data/urls'
import { useUserStore } from '@/store/user' // ✅ Pinia store

const userStore = useUserStore()
const currentUser = userStore.currentUser // assume this is reactive

const emit = defineEmits(['success'])
const loading = ref(false)

const form = ref({
  course_id: '',
  title: '',
  type_of_training: '',
  content: '',
  duration: '',
  fees_text: '',
  fees_number: '',
  description_1: '',
  description_2: '',
  description_3: ''
})

const rules = {
  course_id: { required: true },
  title: { required: true },
  content: { required: true },
  type_of_training: { required: true },
  duration: { required: true },
  fees_text: { required: true },
  fees_number: { required: true },
  description_1: { required: false },
  description_2: { required: false },
  description_3: { required: false }
}

const handleSubmit = async () => {
  try {
    loading.value = true
    const payload = new FormData()
    payload.append('api_key', currentUser.api_key) // 🔐 from Pinia store
    for (const key in form.value) {
      payload.append(key, form.value[key])
    }

    const response = await axios.post(urls.admin.training.addEdit, payload)
    const json = response.data

    if (!json.error) {
      notify('Successfully Added Training..!', 'Success', { type: 'success' })
      emit('success')
    } else {
      notify(json.errors || 'Validation failed.', 'Error', { type: 'warning' })
    }
  } catch (error) {
    notify('Something went wrong..!', 'Error', { type: 'error' })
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

