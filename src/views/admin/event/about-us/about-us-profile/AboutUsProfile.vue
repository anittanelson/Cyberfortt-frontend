<template>
  <div class="card p-4 mb-6">
    <div class="fl-te-c pb-3">
      <h4>ABOUT US PROFILE</h4>
      <btn color="success" icon="fa fa-plus" size="md" @click="showAddPopup = true" text="Add" />
    </div>

    <vue-table :fields="fields" :url="listUrl" :per-page="10" ref="table">
      <!-- Disabled Checkbox -->
      <template #disabled="{ data }">
        <input type="checkbox" :checked="data.disabled" @change="toggleDisabled(data)" />
      </template>

      <!-- Image Display -->
      <template #image="{ data }">
        <div class="bg-1">
          <img :src="getFullUrl(data.image)" width="150px"  alt="Avatar" />
        </div>
      </template>

      <!-- Actions -->
      <template #actions="{ data: rowData }">
        <div class="btn-group-tight">
          <delete-btn @click="setDelete(rowData)" icon="fa fa-trash" />
          <edit-btn @click="setEdit(rowData)" icon="fa fa-edit" />
        </div>
      </template>
    </vue-table>

    <!-- Add Popup -->
    <div v-if="showAddPopup" class="popup-overlay">
      <div class="popup-card">
        <div class="popup-header">
          <h5>Add About Us Profile</h5>
          <button class="close-btn" @click="showAddPopup = false">&times;</button>
        </div>
        <div class="popup-body">
          <AddAboutUsProfile @success="handleFormSuccess" />
        </div>
      </div>
    </div>

    <!-- Edit Popup -->
    <div v-if="showEditPopup" class="popup-overlay">
      <div class="popup-card">
        <div class="popup-header">
          <h5>Edit About Us Profile</h5>
          <button class="close-btn" @click="showEditPopup = false">&times;</button>
        </div>
        <div class="popup-body">
          <EditAboutUsProfile :initial-data="editingItem" @success="handleFormSuccess" />
        </div>
      </div>
    </div>

    <!-- Delete Popup -->
    <div v-if="showDeletePopup" class="popup-overlay">
      <div class="popup-card">
        <div class="popup-header">
          <h5>Delete About Us Profile</h5>
          <button class="close-btn" @click="showDeletePopup = false">&times;</button>
        </div>
        <div class="popup-body">
          <p>
            You are about to delete:
            <b v-html="deletingItem?.about_us || 'this item'"></b>. Are you sure?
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
import { useUserStore } from '@/store/user'
import axios from 'secure-axios'
import urls from '@/data/urls'
import AddAboutUsProfile from './AddAboutUsProfile.vue'
import EditAboutUsProfile from './EditAboutUsProfile.vue'
import useToast from 'lego-framework-vue3/src/toast/useToast.js'
const { addToast } = useToast();

const { proxy } = getCurrentInstance()
const userStore = useUserStore()
const currentUser = userStore.getCurrentUser

function notify(msg, title = 'Notice', type = 'success') {
  proxy?.$notify?.(msg, title, { type }) || alert(`${title}: ${msg}`);
}

const BASE_URL = 'https://cyberfortuat.xeoscript.com';

function getFullUrl(path) {
  if (!path) return `${BASE_URL}/static/img/placeholder.jpg`;
  return path.startsWith('http') ? path : `${BASE_URL}${path}`;
}


const listUrl = urls.admin.event.aboutUsProfile.list
const deleteUrl = urls.admin.event.aboutUsProfile.delete

const showAddPopup = ref(false)
const showEditPopup = ref(false)
const showDeletePopup = ref(false)
const isDeleting = ref(false)
const editingItem = ref(null)
const deletingItem = ref(null)
const table = ref(null)

const fields = [
  { field: 'heading', sortField: 'heading', title: 'Heading' },
  { field: '__slot:image', sortField: 'image', title: 'Image' },
  { field: 'para_1', sortField: 'para_1', title: 'Paragraph 1' },
  { field: 'para_2', sortField: 'para_2', title: 'Paragraph 2' },
  { field: '__slot:disabled', sortField: 'disabled', title: 'Disabled' },
  { field: '__slot:actions', title: 'Actions', titleClass: 'text-right', dataClass: 'text-right' }
]

function reloadTable() {
  setTimeout(() => table.value?.refreshData(), 200)
}

function handleFormSuccess() {
  showAddPopup.value = false
  showEditPopup.value = false
  showDeletePopup.value = false
  editingItem.value = null
  deletingItem.value = null
  reloadTable()
}

function toggleDisabled(item) {
  const data = {
    api_key: currentUser.api_key,
    ...item,
    disabled: !item.disabled
  }
  axios.form(urls.admin.event.aboutUsProfile.addEdit, data)
    .then(res => {
      if (!res.data.error) {
        notify('Successfully Updated About Us Profile..!', 'Success', 'success')
        reloadTable()
      } else {
        notify(res.data.errors, 'Error', 'warning')
        item.disabled = !item.disabled
      }
    })
    .catch(() => {
      item.disabled = !item.disabled
    })
}

function setEdit(item) {
  editingItem.value = { ...item }
  showEditPopup.value = true
}

function setDelete(item) {
  deletingItem.value = { ...item }
  showDeletePopup.value = true
}

function confirmDelete() {
  if (!deletingItem.value) return
  isDeleting.value = true

  axios.form(deleteUrl, {
    api_key: currentUser.api_key,
    id: deletingItem.value.id
  }).then(() => {
    notify('Successfully Deleted About Us Profile..!', 'Deleted', 'warning')
    isDeleting.value = false
    showDeletePopup.value = false
    deletingItem.value = null
    reloadTable()
  }).catch(() => {
    isDeleting.value = false
    notify('Delete failed!', 'Error', 'warning')
  })
}
</script>

<style scoped>
.popup-overlay {
  position: fixed;
  top: 0; left: 0;
  width: 100%; height: 100%;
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
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}
</style>