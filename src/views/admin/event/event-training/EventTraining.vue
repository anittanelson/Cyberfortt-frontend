<template>
  <div class="card bs-5 mb-5 p-2">
    <div class="fl-te-c pb-3">
      <h4>TRAINING</h4>
      <div>
        <btn color="success" icon="fa fa-plus" size="md" @click="goToAdd" text="Add" />
      </div>
    </div>

    <vue-table :fields="fields" :url="listUrl" :per-page="10" ref="table">
      <template #disable="{ data }">
        <input type="checkbox" v-model="data.disable" @change="toggleDisable(data)" />
      </template>

      <template #active="{ data }">
        <input type="checkbox" v-model="data.active" @change="toggleActive(data)" />
      </template>

      <template #image="{ data }">
        <img :src="getFullUrl(data.image)" width="150px" alt="Training Image" />
      </template>


      <template #actions="{ data }">
        <div class="btn-group-tight">
          <btn size="sm" icon="fa fa-plus" color="success" text="Details" @click="schedule(data)" />
          <delete-btn size="sm" @click="setDelete(data)"  icon="fa fa-trash" />
          <edit-btn @click="setEdit(data)" icon="fa fa-edit" />
        </div>
      </template>
    </vue-table>

    <!-- Edit Popup -->
    <div v-if="showEditPopup" class="popup-overlay">
      <div class="popup-card">
        <div class="popup-header">
          <h5>Edit Training</h5>
          <button class="close-btn" @click="showEditPopup = false">&times;</button>
        </div>
        <div class="popup-body">
          <EditTraining :initial-data="editingItem" @success="handleFormSuccess" />
        </div>
      </div>
    </div>

    <!-- Delete Popup -->
    <div v-if="showDeletePopup" class="popup-overlay">
      <div class="popup-card">
        <div class="popup-header">
          <h5>Delete Training</h5>
          <button class="close-btn" @click="showDeletePopup = false">&times;</button>
        </div>
        <div class="popup-body">
          <p>
            You are about to delete the Training:
            <b v-html="deletingItem?.title || 'this item'"></b>. Are you sure?
          </p>

          <div class="fl-jc-fe mt-4">
            <button class="btn btn-light mr-2" @click="showDeletePopup = false">Cancel</button>
            <button class="btn btn-danger" @click="confirmDelete" :disabled="isDeleting">
              <loading-animation v-if="isDeleting" />
              <span v-else>Delete</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, getCurrentInstance } from 'vue'
import { useRouter } from 'vue-router'
import urls from '@/data/urls'
import axios from 'secure-axios'
import EditTraining from './EditTraining.vue'
import { useUserStore } from '@/store/user'

const router = useRouter()
const userStore = useUserStore()
const currentUser = userStore.getCurrentUser
const { proxy } = getCurrentInstance()

const BASE_URL = 'https://cyberfortuat.xeoscript.com'

function getFullUrl(path) {
  if (!path) return `${BASE_URL}/static/img/placeholder.jpg`;
  return path.startsWith('http') ? path : `${BASE_URL}${path}`;
}

const notify = (msg, title = 'Notice', type = 'success') => {
  proxy?.$notify?.(msg, title, { type }) || alert(`${title}: ${msg}`);
};


const prefix = ''
const listUrl = urls.admin.event.training.list
const deleteUrl = urls.admin.event.training.delete

const fields = [
  { field: 'course_id', sortField: 'course_id', title: 'Course ID' },
  { field: 'title', sortField: 'title', title: 'Title' },
  { field: 'class_type', sortField: 'class_type', title: 'Class Type' },
  { field: 'course_fee', sortField: 'course_fee', title: 'Course Fee' },
  { field: 'total_fee', sortField: 'total_fee', title: 'Total Fee' },
  { field: '__slot:disable', sortField: 'disable', title: 'Disabled in Events Page' },
  { field: '__slot:active', sortField: 'active', title: 'Display on Website' },
  { field: '__slot:image', sortField: 'image', title: 'Image' },
  { field: '__slot:actions', title: 'Actions', titleClass: 'text-right', dataClass: 'text-right' },
]

const table = ref(null)
const editingItem = ref(null)
const deletingItem = ref(null)
const showEditPopup = ref(false)
const showDeletePopup = ref(false)
const isDeleting = ref(false)

const goToAdd = () => router.push({ path: '/training/add/' })

const schedule = (item) => router.push({ path: `/training/${item.id}/details/` });


const toggleActive = (item) => {
  item.api_key = currentUser.api_key
  axios.form(urls.admin.event.training.activateDeactivateWebsite, item)
    .then((res) => {
      const json = res.data
      if (!json.error) {
        notify('Successfully updated display status!', 'Success')
      } else {
        notify(json.message, 'Message', 'warning')
        item.active = !item.active
      }
    })
    .catch(() => {
      item.active = !item.active
      notify('Something went wrong..!', 'Error', 'warning')
    })
}

const toggleDisable = (item) => {
  item.api_key = currentUser.api_key
  axios.form(urls.admin.event.training.activateDeactivate, item)
    .then((res) => {
      const json = res.data
      if (!json.error) {
        notify(json.message || 'Disabled status updated!', 'Success')
      } else {
        notify(json.message, 'Error', 'warning')
        item.disable = !item.disable
      }
    })
    .catch(() => {
      item.disable = !item.disable
      notify('Something went wrong..!', 'Error', 'warning')
    })
}

const setEdit = (item) => {
  editingItem.value = { ...item }
  showEditPopup.value = true
}

const setDelete = (item) => {
  deletingItem.value = { ...item }
  showDeletePopup.value = true
}

const confirmDelete = () => {
  if (!deletingItem.value) return
  isDeleting.value = true

  axios.post(deleteUrl, {
    api_key: currentUser.api_key,
    id: deletingItem.value.id,
  })
    .then(() => {
      notify('Successfully deleted training!', 'Deleted', 'warning')
      isDeleting.value = false
      showDeletePopup.value = false
      deletingItem.value = null
      table.value?.refreshTable()
    })
    .catch(() => {
      isDeleting.value = false
      notify('Delete failed!', 'Error', 'warning')
    })
}

const handleFormSuccess = () => {
  showEditPopup.value = false
  table.value?.refreshTable()
}
</script>

<style scoped>
.popup-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 9999;
  display: flex;
  justify-content: center;
  align-items: start;
  padding-top: 5rem;
}

.popup-card {
  background: white;
  width: 60%;
  max-width: 950px;
  border-radius: 8px;
  height: auto;
  overflow: hidden;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.25);
  animation: fadeIn 0.2s ease-in-out;
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #223c5e;
  color: white;
  padding: 0.5rem 1rem;
}

.popup-body {
  padding: 1.5rem;
  max-height: 70vh;
  overflow-y: auto;
  position: relative;
}

.close-btn {
  background: none;
  border: none;
  color: white;
  font-size: 1.5rem;
  cursor: pointer;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>