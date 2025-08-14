<template>
  <div class="card bs-5 mb-5 p-2">
    <div class="fl-te-c pb-3">
      <h4>BLOG CATEGORY</h4>
      <div>
        <btn
          color="success"
          icon="fa fa-plus"
          size="md"
          @click="showAddPopup = true"
          text="Add"
        />
      </div>
    </div>

    <vue-table :fields="fields" :url="listUrl" :per-page="10" ref="table">
      <template #disabled="{ data }">
        <input type="checkbox" :checked="data.disabled" @change="toggleDisabled(data)" />
      </template>

      <validated-input name="name" v-model="searchModel.search" placeholder="Category Name" class="form-input">
        <template #append>
          <btn title="" icon="fa fa-search" @click="searchLoadDetails" size="sm" :loading="tableDataLoading" loadingText="Searching..." />
        </template>
      </validated-input>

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
          <h5>Add Blog Category</h5>
          <button class="close-btn" @click="showAddPopup = false">&times;</button>
        </div>
        <div class="popup-body">
          <AddBlogCategory @success="handleFormSuccess" />
        </div>
      </div>
    </div>

    <!-- Edit Popup -->
    <div v-if="showEditPopup" class="popup-overlay">
      <div class="popup-card">
        <div class="popup-header">
          <h5>Edit Blog Category</h5>
          <button class="close-btn" @click="showEditPopup = false">&times;</button>
        </div>
        <div class="popup-body">
          <EditBlogCategory :initial-data="editingItem" @success="handleFormSuccess" />
        </div>
      </div>
    </div>

    <!-- Delete Blog Category Popup -->
    <div v-if="showDeletePopup" class="popup-overlay">
      <div class="popup-card">
        <div class="popup-header">
          <h5>Delete Blog Category</h5>
          <button class="close-btn" @click="showDeletePopup = false">&times;</button>
        </div>
        <div class="popup-body">
          <p>
            You are about to delete the blog category:
            <b v-html="deletingItem?.name || 'this item'"></b>. Are you sure?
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
import urls from '@/data/urls'
import axios from 'secure-axios'
import AddBlogCategory from './AddBlogCategory.vue'
import EditBlogCategory from './EditBlogCategory.vue'
import { useUserStore } from '@/store/user'
import useToast from 'lego-framework-vue3/src/toast/useToast.js'
const { addToast } = useToast();

const userStore = useUserStore()
const currentUser = userStore.getCurrentUser
const { proxy } = getCurrentInstance()

function notify(msg, title = 'Notice', type = 'success') {
  proxy?.$notify?.(msg, title, { type }) || alert(`${title}: ${msg}`)
}

const listUrl = urls.admin.blogCategory.list
const deleteUrl = urls.admin.blogCategory.delete

const showAddPopup = ref(false)
const showEditPopup = ref(false)
const showDeletePopup = ref(false)
const isDeleting = ref(false)
const editingItem = ref(null)
const deletingItem = ref(null)
const table = ref(null)
const searchModel = ref({ search: '' })
const tableDataLoading = ref(false)

const fields = [
  { field: 'name', sortField: 'name', title: 'Name' },
  { field: '__slot:disabled', sortField: 'disabled', title: 'Disabled' },
  { field: '__slot:actions', title: 'Actions', titleClass: 'text-right', dataClass: 'text-right' }
]

function reloadTable() {
  setTimeout(() => table.value?.refreshData(), 200)
}

function handleFormSuccess() {
  showAddPopup.value = false
  showEditPopup.value = false
  reloadTable()
}

function toggleDisabled(item) {
  const data = {
    api_key: currentUser.api_key,
    ...item,
    disabled: !item.disabled
  }

  axios.form(urls.admin.blogCategory.addEdit, data)
    .then(res => {
      if (!res.data.error) {
        notify('Successfully Updated Blog Category..!', 'Success', 'success')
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
    notify('Successfully Deleted Blog Category..!', 'Deleted', 'warning')
    isDeleting.value = false
    showDeletePopup.value = false
    deletingItem.value = null
    reloadTable()
  }).catch(() => {
    isDeleting.value = false
    notify('Delete failed!', 'Error', 'warning')
  })
}

function searchLoadDetails() {
  reloadTable()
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
  width: 30%;
  max-width: 500px;
  min-width: 400px;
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