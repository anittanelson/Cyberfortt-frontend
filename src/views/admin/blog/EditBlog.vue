<template>
  <form @submit.prevent="handleSubmit" class="form-wrapper">
    <div class="col-12">
      <validated-ajax-vue-select
        :url="blogCategory"
        name="Category"
        label="Category"
        v-model="form.category"
        :rules="{ required: true }"
        :disabled="loading"
      />
    </div>

    <div class="col-12">
      <validated-input
        name="Title"
        label="Title"
        v-model="form.title"
        :rules="{ required: true }"
        :disabled="loading"
      />
    </div>

    <div class="col-12">
      <validated-textarea
        label="Title Description"
        v-model="form.title_description"
        :rules="{ required: true, min: 140, max: 150 }"
        :disabled="loading"
      />
    </div>

    <div class="col-12">
      <validated-input
        name="Author Name"
        label="Author Name"
        v-model="form.author_name"
        :rules="{ required: true }"
        :disabled="loading"
      />
    </div>

    <div class="col-12">
      <file-input class="c-file-input" label="Image" v-model="form.image" :disabled="loading">
        <template #append v-if="form.image">
          <btn class="ml-auto" type="button" size="xs" title="View Image" @click="viewFile(form.image)" />
        </template>
      </file-input>
    </div>

    <div class="col-12">
      <image-info :width="830" :height="630" />
    </div>

    <div class="col-12">
      <checkbox-input
        class="col-6"
        label="Disable"
        v-model="form.disabled"
        :rules="{ required: false }"
        :disabled="loading"
      />
    </div>

    <!-- Dynamic Description -->
    <div class="col-12 fl-eqh-r mb-1">
      <div class="btn-group">
        <btn @click="addItem('h')" type="button" size="xs" text="Heading" :disabled="loading" />
        <btn @click="addItem('d')" type="button" size="xs" text="Description" :disabled="loading" />
        <btn @click="addItem('b')" type="button" size="xs" text="Bullets" :disabled="loading" />
        <btn @click="clearAll" type="button" size="xs" text="Clear All" :disabled="loading" />
      </div>
    </div>

    <div class="col-12">
      <div v-for="(i, index) in description" :key="index">
        <template v-if="i.type === 'h'">
          <div class="fl-te-c mb-1 mt-3">
            <label>Heading</label>
            <btn color="danger" @click="deleteItem(index)" icon="fa fa-trash" size="xs" :disabled="loading" />
            <validated-input v-model="i.value" name="Heading" class="mb-1" :disabled="loading" />
          </div>
        </template>

        <template v-if="i.type === 'd'">
          <div class="fl-te-c mb-1 mt-3">
            <label>Description</label>
            <btn color="danger" @click="deleteItem(index)" icon="fa fa-trash" size="xs" :disabled="loading" />
            <validated-textarea v-model="i.value" class="mb-1" :disabled="loading" />
          </div>
        </template>

        <template v-if="i.type === 'b'">
          <div class="b-1 round-2 p-1 mt-3">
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
                <validated-input name="Point" v-model="j.value" :disabled="loading" />
              </div>
            </div>
          </div>
        </template>
      </div>
    </div>

    <!-- Submit Button -->
    <div class="col-12 mt-2">
      <button type="submit" class="save-btn" :disabled="loading">
        {{ loading ? 'Updating...' : 'Update' }}
      </button>
    </div>
  </form>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import urls from '../../../data/urls'
import axios from 'secure-axios'

const props = defineProps({
  initialData: { type: Object, required: true }
})

const emit = defineEmits(['success'])
const userStore = useUserStore()
const currentUser = computed(() => userStore.currentUser)

const loading = ref(false)

const form = reactive({
  category: '',
  title: '',
  title_description: '',
  author_name: '',
  image: null,
  disabled: false
})

const description = ref([])

onMounted(() => {
  setFormData()
})

function setFormData() {
  Object.assign(form, { ...props.initialData })
  description.value = [...JSON.parse(props.initialData.initial_description)]
}

function viewFile(url) {
  window.open(url)
}

function addItem(type) {
  if (type === 'b') {
    description.value.push({ type, value: [{ value: '' }] })
  } else {
    description.value.push({ type, value: '' })
  }
}

function addPoint(index) {
  description.value[index].value.push({ value: '' })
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

function notify(msg, title, opts) {
  window?.$notify?.(msg, title, opts)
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
      notify('Successfully Edited Blog..!', 'Success', { type: 'success' })
      emit('success')
    } else {
      notify(json.errors || 'Failed to update blog.', 'Error', { type: 'warning' })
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
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}
</style>