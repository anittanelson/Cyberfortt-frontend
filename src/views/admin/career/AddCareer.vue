<template>
  <form @submit.prevent="handleSubmit" class="form-wrapper">
    <div class="col-12 mb-3">
      <validated-input label="Title" v-model="form.title" :rules="rules.title" :disabled="loading" />
    </div>

    <div class="col-12 mb-3">
      <validated-textarea
        label="Title Description"
        v-model="form.title_description"
        :rules="rules.title_description"
        :disabled="loading"
      />
    </div>

    <div class="col-12 fl-eqh-r mb-1">
      <div class="btn-group">
        <btn @click="addItem('h')" type="button" size="xs" text="Heading" :disabled="loading" />
        <btn @click="addItem('d')" type="button" size="xs" text="Description" :disabled="loading" />
        <btn @click="addItem('b')" type="button" size="xs" text="Bullets" :disabled="loading" />
        <btn @click="clearAll" type="button" size="xs" text="Clear All" :disabled="loading" />
      </div>
    </div>

    <div class="col-12 mb-3" v-for="(i, index) in description" :key="index">
      <div v-if="i.type === 'h'" class="fl-te-c mb-1 mt-3">
        <label>Heading</label>
        <btn color="danger" @click="deleteItem(index)" type="button" size="xs" icon="fa fa-trash" :disabled="loading" />
        <validated-input v-model="i.value" :rules="{}" :disabled="loading" class="mb-1" />
      </div>

      <div v-if="i.type === 'd'" class="fl-te-c mb-1 mt-3">
        <label>Description</label>
        <btn color="danger" @click="deleteItem(index)" type="button" size="xs" icon="fa fa-trash" :disabled="loading" />
        <validated-textarea v-model="i.value" :rules="{}" :disabled="loading" class="mb-1" />
      </div>

      <div v-if="i.type === 'b'" class="b-1 round-2 p-1 mt-3">
        <div class="fl-eqh-r m-1">
          <div class="btn-group">
            <btn color="danger" @click="deleteItem(index)" type="button" size="xs" icon="fa fa-trash" text="Delete All" :disabled="loading" />
            <btn @click="addPoint(index)" type="button" size="xs" text="Add Point" :disabled="loading" />
          </div>
        </div>

        <div class="m-1" v-for="(j, ind) in i.value" :key="ind">
          <div class="fl-te-c mb-1 mt-3">
            <label>Point</label>
            <btn color="danger" @click="deletePoint(index, ind)" type="button" size="xs" icon="fa fa-trash" :disabled="loading" />
            <validated-input v-model="j.value" :rules="{}" :disabled="loading" />
          </div>
        </div>
      </div>
    </div>

    <div class="row m-1">
      <checkbox-input class="col-6" label="Disable" v-model="form.disabled" :rules="{}" :disabled="loading" />
    </div>

    <div class="col-12 mt-2">
      <button class="save-btn" type="submit" :disabled="loading">
        {{ loading ? 'Saving...' : 'Save' }}
      </button>
    </div>
  </form>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useUserStore } from '@/store/user'
import urls from '@/data/urls'
import axios from 'secure-axios'

const emit = defineEmits(['success'])

const userStore = useUserStore()
const currentUser = computed(() => userStore.currentUser)

const loading = ref(false)
const description = ref([])

const form = reactive({
  title: '',
  title_description: '',
  disabled: false
})

const rules = {
  title: { required: true },
  title_description: { required: true, min: 400, max: 430 }
}

function addItem(type) {
  if (type === 'b') {
    description.value.push({ id: 'Item', type, value: [{ id: 'Point', value: '' }] })
  } else {
    description.value.push({ id: 'Item', type, value: '' })
  }
}

function addPoint(index) {
  description.value[index].value.push({ id: 'Point', value: '' })
}

function deleteItem(index) {
  description.value.splice(index, 1)
}

function deletePoint(index, pointIndex) {
  description.value[index].value.splice(pointIndex, 1)
}

function clearAll() {
  description.value = []
}

async function handleSubmit() {
  loading.value = true

  const payload = {
    ...form,
    api_key: currentUser.value.api_key,
    description: JSON.stringify(description.value)
  }

  try {
    const res = await axios.form(urls.admin.career.addEdit, payload)
    if (!res.data.error) {
      notify('Successfully Added Career..!', 'Success', { type: 'success' })
      emit('success')
    } else {
      notify(res.data.errors || 'Failed to add career.', 'Error', { type: 'warning' })
    }
  } catch (err) {
    notify('Something went wrong!', 'Error', { type: 'danger' })
  } finally {
    loading.value = false
  }
}

function notify(msg, title, options) {
  if (typeof window.$notify === 'function') {
    window.$notify(msg, title, options)
  }
}
</script>

<style scoped>
.save-btn {
  background-color: #1f3652;
  border: none;
  color: white;
  padding: 4px 12px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}
</style>