<template>
  <form @submit.prevent="handleSubmit" class="form-wrapper">
    <div class="col-12 mb-3">
      <validated-input
        name="Name"
        label="Name"
        v-model="form.name"
        :rules="{ required: true }"
        :disabled="loading"
      />
    </div>

    <div class="col-12 mt-4 btn-row">
      <button type="submit" class="save-btn" :disabled="loading">
        {{ loading ? 'Updating...' : 'Update' }}
      </button>
    </div>
  </form>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useUserStore } from '@/store/user'
import urls from '@/data/urls'
import axios from 'secure-axios'

const props = defineProps({
  initialData: { type: Object, required: true }
})

const emit = defineEmits(['success'])
const userStore = useUserStore()
const currentUser = computed(() => userStore.currentUser)
const loading = ref(false)

const form = reactive({
  id: '', // needed for edit
  name: ''
})

onMounted(() => {
  Object.assign(form, props.initialData || {})
})

function notify(msg, title = 'Notice', opts = {}) {
  if (typeof window !== 'undefined' && window.$notify) {
    window.$notify(msg, title, opts)
  } else {
    console.log(`[${title}] ${msg}`, opts)
  }
}


async function handleSubmit() {
  loading.value = true
  try {
    const payload = new FormData()
    payload.append('api_key', currentUser.value.api_key)

    for (const key in form) {
      payload.append(key, form[key])
    }

    const { data } = await axios.post(urls.admin.blogCategory.addEdit, payload)
    if (!data.error) {
      notify('Successfully Edited Blog Category..!', 'Success', { type: 'success' })
      emit('success')
    } else {
      notify(data.errors || 'Failed to update category.', 'Error', { type: 'warning' })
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
</script>

<style scoped>
.form-wrapper {
  padding: 1.25rem;
  padding-top: 0px;
  overflow: hidden;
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
}
</style>