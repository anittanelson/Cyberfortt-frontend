<template>
  <form @submit.prevent="handleSubmit" class="form-wrapper">
    <!-- Heading -->
    <div class="row col-12 mb-3">
      <label class="field-label">Heading</label>
      <input
        type="text"
        v-model="form.heading"
        class="form-field"
        :disabled="loading"
        required
      />
    </div>

    <!-- Image -->
    <div class="row col-12 mb-3">
      <label class="field-label">Image</label>
      <input
        type="file"
        @change="e => form.image = e.target.files[0]"
        class="form-field"
        :disabled="loading"
      />
    </div>

    <!-- Image Info -->
    <div class="row col-12 mb-3">
      <small style="color:#666">Recommended size: 380x380</small>
    </div>

    <!-- Para 1 -->
    <div class="row col-12 mb-3">
      <label class="field-label">Para 1</label>
      <textarea
        v-model="form.para_1"
        class="form-field"
        :disabled="loading"
        minlength="540"
        maxlength="560"
        required
      />
    </div>

    <!-- Para 2 -->
    <div class="row col-12 mb-3">
      <label class="field-label">Para 2</label>
      <textarea
        v-model="form.para_2"
        class="form-field"
        :disabled="loading"
        minlength="540"
        maxlength="560"
        required
      />
    </div>

    <!-- Disable Checkbox -->
    <div class="row col-12 mb-3 checkbox-row">
      <label>
        <input
          type="checkbox"
          v-model="form.disabled"
          :disabled="loading"
        />
        Disable
      </label>
    </div>

    <!-- Submit Button -->
    <div class="row col-12 mt-4 btn-row">
      <button
        type="submit"
        class="save-btn"
        :disabled="loading"
      >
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
  heading: '',
  image: null,
  para_1: '',
  para_2: '',
  disabled: false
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

  const payload = {
    ...form,
    api_key: currentUser.value.api_key
  }

  try {
    const response = await axios.form(urls.admin.event.aboutUsProfile.addEdit, payload)
    const json = response.data
    if (json.error === false) {
      notify('Successfully Added About Us Profile...!', 'Success', { type: 'success' })
      emit('success')
    } else {
      notify(json.errors || 'Failed to save About Us Profile.', 'Error', { type: 'warning' })
    }
  } catch (err) {
    console.error('Error:', err)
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
}

.field-label {
  font-weight: 600;
  display: block;
  margin-bottom: 0.4rem;
  font-size: 14px;
  color: #333;
}

.form-field {
  width: 100%;
  min-height: 50px;
  font-size: 14px;
  line-height: 1.5;
  padding: 8px 10px;
  border-radius: 6px;
  border: 1px solid #e6e6e6;
  resize: vertical;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.form-field:focus {
  border-color: #1e70bf;
  outline: none;
  box-shadow: 0 0 0 2px rgba(30, 112, 191, 0.2);
}

.form-field::-webkit-scrollbar {
  display: none;
}

.checkbox-row label {
  font-size: 14px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-left: 4px;
}

.btn-row {
  margin-top: 1.25rem;
  padding-bottom: 0.5rem;
}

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