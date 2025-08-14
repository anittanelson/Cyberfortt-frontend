<template>
  <form @submit.prevent="handleSubmit" class="form-wrapper">
    <div class="row col-12 ">
      <validated-input
        class="col-12"
        label="Place"
        name="Place"
        v-model="form.place"
        :rules="rules.place"
        :disabled="loading"
        size="sm"
      />
    </div>

    <div class="row col-12">
      <validated-textarea
        class="col-12"
        label="Address"
        v-model="form.address"
        :rules="rules.address"
        :disabled="loading"
        size="sm"
      />
    </div>

    <div class="row col-12 ">
      <validated-input
        class="col-6"
        label="Phone Number"
        name="Phone number"
        v-model="form.phone_number"
        :rules="rules.phone_number"
        :disabled="loading"
        type="number"
        size="sm"
      />
      <validated-input
        class="col-6"
        label="Email"
        v-model="form.email"
        type="email"
        :rules="rules.email"
        :disabled="loading"
        size="sm"
      />
    </div>

    <div class="row col-12 ">
      <validated-input
        class="col-6"
        label="Latitude"
        name="Latitude"
        v-model="form.latitude"
        :rules="rules.phone_number"
        :disabled="loading"
        size="sm"
      />
      <validated-input
        class="col-6"
        label="Longitude"
        name="Longitude"
        v-model="form.longitude"
        :rules="rules.phone_number"
        :disabled="loading"
        size="sm"
      />
    </div>

    <div class="row col-12 ">
      <validated-input
        class="col-12 "
        label="Alternative Phone Number"
        name="Alternative phone number"
        v-model="form.alternative_phone_number"
        :rules="rules.alternative_phone_number"
        :disabled="loading"
        size="sm"
      />
    </div>

    <div class="row col-12  btn-row">
      <button type="submit" class="save-btn" :disabled="loading">
        {{ loading ? 'Saving...' : 'Save' }}
      </button>
    </div>
  </form>
</template>

<script setup>
import { reactive, ref, computed } from 'vue'
import { useUserStore } from '@/store/user'
import urls from '@/data/urls'
import axios from 'secure-axios'

const emit = defineEmits(['success'])

const userStore = useUserStore()
const currentUser = computed(() => userStore.currentUser)

const loading = ref(false)

const form = reactive({
  place: '',
  address: '',
  phone_number: '',
  alternative_phone_number: '',
  email: '',
  latitude: '',
  longitude: ''
})

const rules = {
  place: { required: true },
  address: { required: true },
  phone_number: { required: true },
  alternative_phone_number: { required: false },
  email: { required: true }
}

function notify(msg, title, opts) {
  window?.$notify?.(msg, title, opts)
}

async function handleSubmit() {
  loading.value = true
  const payload = {
    ...form,
    api_key: currentUser.value.api_key
  }

  try {
    const res = await axios.form(urls.admin.address.addEdit, payload)
    const json = res.data
    if (!json.error) {
      notify('Successfully Added Address..!', 'Success', { type: 'success' })
      emit('success')
    } else {
      notify(json.errors || 'Failed to add address.', 'Error', { type: 'warning' })
    }
  } catch (e) {
    notify('Something went wrong..!', 'Error', { type: 'warning' })
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.form-wrapper {
  padding: 1.25rem;
  padding-top: 0px;
  overflow: hidden;
  margin: 0 auto;
}


.btn-row {
  margin-top: 1.25rem;
  padding-bottom: 0.5rem;
}

.save-btn {
  background-color: #1F3652;
  border: none;
  color: white;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  margin: 0px;
  margin-bottom: 20px;
}
</style>