<template>
  <form @submit.prevent="handleSubmit" class="form-popup-body">
    <div class="row col-12">
      <validated-input
        class="col-12"
        label="Company Overview Para 1"
        name="Company Overview Para 1"
        v-model="form.company_overview_para_1"
        :rules="rules.company_overview_para_1"
        :disabled="loading"
        size="sm"
      />
    </div>

    <div class="row col-12">
      <validated-textarea
        class="col-12"
        label="Company Overview Para 2"
        v-model="form.company_overview_para_2"
        :rules="rules.company_overview_para_2"
        :disabled="loading"
        size="sm"
      />
    </div>

    <div class="row col-12">
      <validated-input
        class="col-6"
        label="Who we are para 1"
        name="Who we are para 1"
        v-model="form.who_we_are_para_1"
        :rules="rules.who_we_are_para_1"
        :disabled="loading"
        size="sm"
      />

      <validated-input
        class="col-6"
        label="Who we are para 2"
        v-model="form.who_we_are_para_2"
        :rules="rules.who_we_are_para_2"
        :disabled="loading"
        size="sm"
      />
    </div>

    <checkbox-input
      class="col-6"
      label="Disable"
      v-model="form.disabled"
      :rules="rules.disabled"
      :disabled="loading"
        size="sm"
    />

     <button
        type="submit"
        class="save-btn"
        :disabled="loading"
      >
        {{ loading ? 'Saving...' : 'Save' }}
      </button>
  </form>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'secure-axios'
import urls from '@/data/urls'
import { useUserStore } from '@/store/user'

const props = defineProps({
  initialData: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['success'])
const route = useRoute()
const { currentUser } = useUserStore()
const loading = ref(false)

const form = ref({
  company_overview_para_1: '',
  company_overview_para_2: '',
  who_we_are_para_1: '',
  who_we_are_para_2: '',
  disabled: false
})

onMounted(() => {
  Object.assign(form.value, props.initialData || {})
})

const rules = {
  company_overview_para_1: { required: true },
  company_overview_para_2: { required: false },
  who_we_are_para_1: { required: true },
  who_we_are_para_2: { required: false },
  disabled: { required: false }
}

const handleSubmit = async () => {
  try {
    loading.value = true
    const payload = new FormData()
    payload.append('api_key', currentUser.api_key)

    for (const key in form.value) {
      payload.append(key, form.value[key])
    }

    const { data } = await axios.post(urls.admin.event.about_us.addEdit, payload)
    if (!data.error) {
      notify('Successfully Edited About Us..!', 'Success', { type: 'success' })
      emit('success')
    } else {
      notify(data.errors || 'Validation failed.', 'Error', { type: 'warning' })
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
.save-btn {
  background-color:#1F3652;
  border: none;
  color: white;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  margin: 0px;
}
</style>
