<template>
  <form @submit.prevent="handleSubmit" class="form-wrapper">
    <!-- Category -->
    <div class="col-12">
      <validated-ajax-vue-select
        :url="blogCategory"
        name="Category"
        label="Category"
        v-model="form.category"
        :rules="{ required: true }"
        :disabled="loading"
        size="sm"
      />
    </div>

    <!-- Title -->
    <div class="col-12">
      <validated-input
        name="Title"
        label="Title"
        v-model="form.title"
        :rules="{ required: true }"
        :disabled="loading"
        size="sm"
      />
    </div>

    <!-- Title Description -->
    <div class="col-12">
      <validated-textarea
        label="Title Description"
        v-model="form.title_description"
        :rules="{ required: true, min: 140, max: 150 }"
        :disabled="loading"
        size="sm"
      />
    </div>

    <!-- Author Name -->
    <div class="col-12">
      <validated-input
        name="Author Name"
        label="Author Name"
        v-model="form.author_name"
        :rules="{ required: true }"
        :disabled="loading"
        size="sm"
      />
    </div>

    <!-- Image -->
    <div class="col-12">
      <file-input class="c-file-input" label="Image" size="sm" v-model="form.image" :disabled="loading" />
    </div>

    <!-- Image Info -->
    <div class="col-12">
      <image-info :width="830" :height="630" />
    </div>

    <!-- Disable Checkbox -->
    <div class="col-12">
      <checkbox-input
        class="col-6"
        label="Disable"
        v-model="form.disabled"
        :rules="{ required: false }"
        :disabled="loading"
        size="sm"
      />
    </div>

    <!-- Dynamic Description Items Controls -->
    <div class="col-12 fl-eqh-r mb-1">
      <div class="btn-group">
        <btn @click="addItem('h')" type="button" size="xs" text="Heading" :disabled="loading" />
        <btn @click="addItem('d')" type="button" size="xs" text="Description" :disabled="loading" />
        <btn @click="addItem('b')" type="button" size="xs" text="Bullets" :disabled="loading" />
        <btn @click="clearAll" type="button" size="xs" text="Clear All" :disabled="loading" />
      </div>
    </div>

    <!-- Render Description Fields -->
    <div class="col-12">
      <div v-for="(i, index) in description" :key="index">
        <!-- Heading -->
        <div v-if="i.type === 'h'" class="fl-te-c mb-1 mt-3">
          <label>Heading</label>
          <btn color="danger" @click="deleteItem(index)" icon="fa fa-trash" size="xs" :disabled="loading" />
          <validated-input name="Heading" v-model="i.value" class="mb-1" :disabled="loading" size="sm" />
        </div>

        <!-- Description -->
        <div v-if="i.type === 'd'" class="fl-te-c mb-1 mt-3">
          <label>Description</label>
          <btn color="danger" @click="deleteItem(index)" icon="fa fa-trash" size="xs" :disabled="loading" />
          <validated-textarea v-model="i.value" class="mb-1" :disabled="loading" size="sm" />
        </div>

        <!-- Bullets -->
        <div v-if="i.type === 'b'" class="b-1 round-2 p-1 mt-3">
          <div class="fl-eqh-r m-1">
            <div class="btn-group">
              <btn color="danger" @click="deleteItem(index)" icon="fa fa-trash" size="xs" text="Delete All" :disabled="loading" />
              <btn @click="addPoint(index)" type="button" size="xs" text="Add Point" :disabled="loading" />
            </div>
          </div>

          <div class="m-1" v-for="(j, ind) in i.value" :key="ind">
            <div class="fl-te-c mb-1 mt-3">
              <label>Point</label>
              <btn color="danger" @click="deletePoint(index, ind)" icon="fa fa-trash" size="xs" :disabled="loading" />
            </div>
            <validated-input name="Point" v-model="j.value" :disabled="loading" size="sm" />
          </div>
        </div>
      </div>
    </div>

    <!-- Save Button -->
    <div class="col-12">
      <button class="save-btn" type="submit" :disabled="loading">
        {{ loading ? 'Saving...' : 'Save' }}
      </button>
    </div>
  </form>
</template>


<script setup>
import { ref, reactive, computed } from 'vue'
import { useUserStore } from '@/store/user'
import urls from '../../../data/urls'
import axios from 'secure-axios'

const emit = defineEmits(['success'])
const userStore = useUserStore()
const currentUser = computed(() => userStore.currentUser)

const form = reactive({
  category: '',
  title: '',
  title_description: '',
  author_name: '',
  image: null,
  disabled: false
})

const description = ref([])

const loading = ref(false)

function notify(msg, title, opts) {
  window?.$notify?.(msg, title, opts)
}

const addItem = (type) => {
  if (type === 'b') {
    description.value.push({ type, value: [{ value: '' }] })
  } else {
    description.value.push({ type, value: '' })
  }
}

const addPoint = (index) => {
  description.value[index].value.push({ value: '' })
}

const deleteItem = (index) => {
  description.value.splice(index, 1)
}

const deletePoint = (index, pointIndex) => {
  description.value[index].value.splice(pointIndex, 1)
}

const clearAll = () => {
  description.value = []
}

async function handleSubmit() {
  loading.value = true
  const payload = {
    ...form,
    description: JSON.stringify(description.value),
    api_key: currentUser.value.api_key
  }

  try {
    const res = await axios.form(urls.admin.blog.addEdit, payload)
    const json = res.data
    if (!json.error) {
      notify('Successfully Added Blog..!', 'Success', { type: 'success' })
      emit('success')
    } else {
      notify(json.errors || 'Failed to add blog.', 'Error', { type: 'warning' })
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
  padding-top: 0;
  overflow: hidden;
}

.save-btn {
  background-color: #1F3652;
  border: none;
  color: white;
  padding: 4px 10px ;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  margin-bottom: 20px;
}
</style>