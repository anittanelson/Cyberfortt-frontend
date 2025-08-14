<template>
  <form @submit.prevent="handleSubmit" class="card bs-5 p-5">
    <div class="row">
      <validated-input class="col-6" label="Course id" v-model="form.course_id" :rules="rules.course_id" :disabled="loading" />
      <validated-input class="col-6" label="Contact Person" v-model="form.contact_person" :rules="rules.contact_person" :disabled="loading" />
      <validated-input class="col-12" label="Title" v-model="form.title" :rules="rules.title" :disabled="loading" />
    </div>

    <div class="row">
      <file-input class="c-file-input col-4" label="Image" v-model="form.image" :disabled="loading" />
      <validated-input class="col-4" label="Class Type" v-model="form.class_type" :rules="rules.class_type" :disabled="loading" />
      <validated-input class="col-4" label="Contact E-Mail" v-model="form.contact_email" type="email" :rules="rules.contact_email" :disabled="loading" />
    </div>

    <div class="row">
      <div class="col">
        <image-info :width="1110" :height="430" />
      </div>
    </div>

    <div class="row">
      <validated-input class="col-4" label="Duration" v-model="form.duration" :rules="rules.duration" :disabled="loading" />

      <validated-input class="col-4" label="Course Fee" name="Course Fee" v-model="form.course_fee" type="number" :rules="rules.course_fee" :disabled="loading">
        <template #prepend>
          <i class="fa fa-rupee"></i>
        </template>
      </validated-input>

      <validated-input class="col-4" label="Tax Percentage" v-model="form.tax_percentage" type="number" :rules="rules.tax_percentage" :disabled="loading">
        <template #prepend>
          <span style="font-weight: bold" class="mr-2">%</span>
        </template>
      </validated-input>
    </div>

    <div class="row">
      <validated-textarea class="col-12" label="Content" v-model="form.content" :rules="rules.content" :disabled="loading" />
    </div>

    <div class="row">
      <validated-textarea class="col-12" label="Description 1 (website)" name="Description 1" v-model="form.description_1" :rules="rules.description_1" :disabled="loading" />
      <validated-textarea class="col-12" label="Description 2 (website)" name="Description 2" v-model="form.description_2" :rules="rules.description_2" :disabled="loading" />
      <validated-textarea class="col-12" label="Description 3 (website)" name="Description 3" v-model="form.description_3" :rules="rules.description_3" :disabled="loading" />
    </div>

    <div class="row">
      <validated-input class="col-12" label="Content 1 (Landing Page Right side)" name="Content 1" v-model="form.content_1" :rules="rules.content_1" :disabled="loading" />
      <validated-input class="col-12" label="Content 2 (Landing Page Right side)" name="Content 2" v-model="form.content_2" :rules="rules.content_2" :disabled="loading" />
    </div>

    <div class="row">
      <validated-input class="col-12" label="Content 3 (Landing Page Right side)" name="Content 3" v-model="form.content_3" :rules="rules.content_3" :disabled="loading" />
      <validated-input class="col-12" label="Content 4 (Landing Page Left side)" name="Content 4" v-model="form.content_4" :rules="rules.content_4" :disabled="loading" />
    </div>

    <div class="row">
      <validated-input class="col-12" label="Content 5 (Landing Page Left side)" name="Content 5" v-model="form.content_5" :rules="rules.content_5" :disabled="loading" />
      <validated-input class="col-12" label="Content 6 (Landing Page Left side)" name="Content 6" v-model="form.content_6" :rules="rules.content_6" :disabled="loading" />
    </div>

    <btn class="trn" size="sm" :loading="loading" color="primary" text="Save" loading-text="Saving..." :disabled="loading" />
  </form>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'secure-axios'
import urls from '../../../../data/urls'
import { useUserStore } from '@/store/user'
import { useRouter } from 'vue-router'

const { currentUser } = useUserStore()
const router = useRouter()
const loading = ref(false)

const form = ref({
  course_id: '',
  contact_person: '',
  title: '',
  image: null,
  class_type: '',
  contact_email: '',
  duration: '',
  course_fee: '',
  tax_percentage: '',
  content: '',
  description_1: '',
  description_2: '',
  description_3: '',
  content_1: '',
  content_2: '',
  content_3: '',
  content_4: '',
  content_5: '',
  content_6: ''
})

const rules = {
  course_id: { required: true },
  title: { required: true },
  class_type: { required: true },
  course_fee: { required: true },
  tax_percentage: { required: true },
  image: { required: true },
  duration: { required: true },
  content: { required: true, min: 100, max: 172 },
  content_1: { required: false },
  content_2: { required: false },
  content_3: { required: false },
  content_4: { required: false },
  content_5: { required: false },
  content_6: { required: false },
  contact_person: { required: true },
  contact_email: { required: true }
}

const handleSubmit = async () => {
  try {
    loading.value = true
    const payload = new FormData()
    payload.append('api_key', currentUser.api_key)

    for (const key in form.value) {
      payload.append(key, form.value[key])
    }

    const response = await axios.post(urls.admin.event.training.addEdit, payload)
    const json = response.data

  if (!json.error) {
  notify('Successfully Added Training..!', 'Success', { type: 'success' });
  router.push({ path: `/training/${json.id}/details/` });
} else {
  notify(json.errors || 'Validation failed.', 'Error', { type: 'warning' });
}
} catch (error) {
  if (error?.response?.data?.permission === false) {
    notify('Invalid Authentication..!', 'Permission Denied', { type: 'warning' });
    router.push({ path: '/login/' });
  } else {
    notify('Something went wrong..!', 'Error', { type: 'error' });
  }
} finally {
  loading.value = false;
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

<style scoped>
</style>