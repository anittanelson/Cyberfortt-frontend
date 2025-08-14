<template>
  <form @submit.prevent="handleSubmit" class="form-popup-body">
    <div class="row col-12">
      <validated-input
        class="col-6"
        label="Coupon Name"
        v-model="form.coupon_name"
        :rules="rules.coupon_name"
        :disabled="loading"
      />

      <validated-input
        class="col-6"
        label="Coupon Percentage"
        v-model="form.coupon_percentage"
        type="number"
        :rules="rules.coupon_percentage"
        :disabled="loading"
      >
        <template #prepend>
          <span style="font-weight: bold" class="mr-2">%</span>
        </template>
      </validated-input>
    </div>

    <div class="row col-12">
      <validated-date-picker
        :disabled-date="disabledBeforeToday"
        class="col-12"
        label="Expired Date"
        v-model="form.expired_date"
        :rules="rules.expired_date"
        :disabled="loading"
        format="DD-MM-YYYY"
        value-type="YYYY-MM-DD"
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
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import axios from 'secure-axios'
import urls from '../../../../../data/urls'
import { useUserStore } from '@/store/user'

const props = defineProps({
  initialData: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['success'])

const router = useRouter()
const route = useRoute()
const { currentUser } = useUserStore()
const loading = ref(false)

const form = ref({
  coupon_name: '',
  coupon_percentage: '',
  expired_date: ''
})

onMounted(() => {
  if (props.initialData) {
    form.value = {
      coupon_name: props.initialData.coupon_name || '',
      coupon_percentage: props.initialData.coupon_percentage || '',
      expired_date: props.initialData.expired_date || ''
    }
  }
})

const rules = {
  coupon_name: { required: true },
  coupon_percentage: { required: true },
  expired_date: { required: true }
}

const handleSubmit = async () => {
  try {
    loading.value = true
    const payload = new FormData()
    payload.append('training', route.params.id)
    payload.append('api_key', currentUser.api_key)

    for (const key in form.value) {
      payload.append(key, form.value[key])
    }

    const { data } = await axios.post(urls.admin.event.training.coupon.addEdit, payload)
    if (!data.error) {
      notify('Successfully Updated Training Coupon..!', 'Success', { type: 'success' })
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

function disabledBeforeToday(date) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return date < today
}

function notify(msg, title, options) {
  if (typeof window.$notify === 'function') {
    window.$notify(msg, title, options)
  } else {
    console.log(`[${title}] ${msg}`);
  }
}
</script>

<style scoped></style>