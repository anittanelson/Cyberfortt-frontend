<template>
  <form @submit.prevent="handleSubmit" class="form-wrapper">
    <div class="row">
      <div class="col-12">
        <validated-textarea
          name="Description"
          label="Description"
          v-model="form.description"
          :rules="{ required: true }"
          :disabled="loading"
        />
      </div>

      <div class="col-12">
        <file-input
          class="c-file-input"
          label="Image"
          v-model="form.image"
          :disabled="loading"
        >
          <template #append v-if="form.image">
            <btn class="ml-auto" type="button" size="xs" title="View Image" @click="viewFile(form.image)" />
          </template>
        </file-input>
      </div>

      <div class="col-12">
        <image-info :width="685" :height="490" />
      </div>

      <div class="col-12">
        <checkbox-input
          class="col-6"
          label="Enabled"
          v-model="form.is_enabled"
          :rules="{ required: false }"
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

      <div class="col-12">
        <div v-for="(i, index) in description" :key="index">
          <div v-if="i.type === 'h'" class="fl-te-c mb-1 mt-3">
            <label>Heading</label>
            <btn color="danger" @click="deleteItem(index)" type="button" size="xs" icon="fa fa-trash" :disabled="loading" />
          </div>
          <validated-input
            v-if="i.type === 'h'"
            name="Heading"
            v-model="i.value"
            :rules="{ required: false }"
            :disabled="loading"
            class="mb-1"
          />

          <div v-if="i.type === 'd'" class="fl-te-c mb-1 mt-3">
            <label>Description</label>
            <btn color="danger" @click="deleteItem(index)" type="button" size="xs" icon="fa fa-trash" :disabled="loading" />
          </div>
          <validated-textarea
            v-if="i.type === 'd'"
            v-model="i.value"
            :rules="{ required: false }"
            :disabled="loading"
            class="mb-1"
          />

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
              </div>
              <validated-input
                name="Point"
                v-model="j.value"
                :rules="{ required: false }"
                :disabled="loading"
              />
            </div>
          </div>
        </div>
      </div>

      <div class="col-12 mt-2">
        <button type="submit" class="save-btn" :disabled="loading">
          {{ loading ? 'Updating...' : 'Update' }}
        </button>
      </div>
    </div>
  </form>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import urls from '../../../data/urls'
import axios from 'secure-axios'

const props = defineProps({
  initialData: Object
})

const emit = defineEmits(['success'])

const userStore = useUserStore()
const currentUser = computed(() => userStore.currentUser)

const loading = ref(false)

const form = reactive({
  description: '',
  image: null,
  is_enabled: false
})

const description = ref([])

function viewFile(url) {
  window.open(url, '_blank')
}

function setData() {
  description.value = JSON.parse(props.initialData.initial_description || '[]')
  form.description = props.initialData.description || ''
  form.image = props.initialData.image || null
  form.is_enabled = props.initialData.is_enabled || false
}

function addItem(type) {
  if (type === 'b') {
    description.value.push({ id: 'Item', type, value: [{ id: 'Point', value: '' }] })
  } else {
    description.value.push({ id: 'Item', type, value: '' })
  }
}

function addPoint(index) {
  description.value[index].value.push({ id: 'Item', value: '' })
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
    solution_items: JSON.stringify(description.value),
    api_key: currentUser.value.api_key
  }

  try {
    const res = await axios.form(urls.admin.solutions.addEdit, payload)
    const json = res.data
    if (!json.error) {
      notify('Successfully Edited Blog..!', 'Success', { type: 'success' })
      emit('success')
    } else {
      notify(json.errors || 'Failed to update.', 'Error', { type: 'warning' })
    }
  } catch (e) {
    notify('Something went wrong..!', 'Error', { type: 'warning' })
  } finally {
    loading.value = false
  }
}

onMounted(setData)
</script>

<style scoped>
.form-wrapper {
  padding: 1.25rem;
  padding-top: 0px;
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
  margin: 0px;
}
</style>