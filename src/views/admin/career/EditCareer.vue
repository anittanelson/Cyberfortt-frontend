<template>
  <form @submit.prevent="handleSubmit" class="form-wrapper">
    <div class="col-12 mb-3">
      <validated-input label="Title" v-model="form.title" :rules="{ required: true }" :disabled="loading" />
    </div>

    <div class="col-12 mb-3">
      <validated-textarea
        label="Title Description"
        v-model="form.title_description"
        :rules="{ required: true, min: 400, max: 430 }"
        :disabled="loading"
      />
    </div>

    <div class="col-12 fl-eqh-r mb-3">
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
        <validated-input v-if="i.type === 'h'" name="Heading" v-model="i.value" :rules="{ required: false }" :disabled="loading" class="mb-1" />

        <div v-if="i.type === 'd'" class="fl-te-c mb-1 mt-3">
          <label>Description</label>
          <btn color="danger" @click="deleteItem(index)" type="button" size="xs" icon="fa fa-trash" :disabled="loading" />
        </div>
        <validated-textarea v-if="i.type === 'd'" v-model="i.value" :rules="{ required: false }" :disabled="loading" class="mb-1" />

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
            <validated-input name="Point" v-model="j.value" :rules="{ required: false }" :disabled="loading" />
          </div>
        </div>
      </div>
    </div>

    <div class="row m-1">
      <checkbox-input class="col-6" label="Disable" v-model="form.disabled" :rules="{ required: false }" :disabled="loading" />
    </div>

    <div class="col-12 mt-2">
      <button type="submit" class="save-btn" :disabled="loading">
        {{ loading ? 'Updating...' : 'Update' }}
      </button>
    </div>
  </form>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import axios from 'secure-axios'
import urls from '@/data/urls'

const emit = defineEmits(['success'])
const props = defineProps({ initialData: Object })
const userStore = useUserStore()
const currentUser = userStore.currentUser

const loading = ref(false)

const form = reactive({
  title: '',
  title_description: '',
  disabled: false
})

const description = ref([])

onMounted(() => {
  Object.assign(form, props.initialData)
  description.value = [...JSON.parse(props.initialData.initial_description)]
})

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
    api_key: currentUser.api_key,
    description: JSON.stringify(description.value)
  }

  try {
    const res = await axios.form(urls.admin.career.addEdit, payload)
    const json = res.data
    if (!json.error) {
      notify('Successfully Edited Career..!', 'Success', { type: 'success' })
      emit('success')
    } else {
      notify(json.errors || 'Failed to update career.', 'Error', { type: 'warning' })
    }
  } catch (e) {
    notify('Something went wrong..!', 'Error', { type: 'warning' })
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.save-btn {
  background-color: #1F3652;
  border: none;
  color: white;
  padding: 6px 14px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  margin: 0px;
}
</style>