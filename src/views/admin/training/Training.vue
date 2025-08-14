<template>
  <div class="card bs-5 mb-5 p-2">
    <div class="fl-te-c pb-3">
      <h4>TRAINING</h4>
      <div>
        <btn color="success" icon="fa fa-plus" size="md" @click="showAddPopup = true" text="Add" />
      </div>
    </div>

    <vue-table :fields="fields" :url="listUrl" :per-page="10" ref="table">
      <template #actions="{ rowData }">
        <div class="btn-group-tight">
          <btn size="xs" icon="fa fa-plus" color="success" text="Schedule" @click="schedule(rowData)" />
          <delete-btn @click="setDelete(rowData)" />
          <edit-btn @click="setEdit(rowData)" />
        </div>
      </template>
    </vue-table>

    <!-- Add Popup -->
    <div v-if="showAddPopup" class="popup-overlay">
      <div class="popup-card">
        <div class="popup-header">
          <h5>Add Training</h5>
          <button class="close-btn" @click="showAddPopup = false">&times;</button>
        </div>
        <div class="popup-body">
          <AddTraining @success="formSuccess" />
        </div>
      </div>
    </div>

    <!-- Edit Popup -->
    <div v-if="showEditPopup" class="popup-overlay">
      <div class="popup-card">
        <div class="popup-header">
          <h5>Edit Training</h5>
          <button class="close-btn" @click="showEditPopup = false">&times;</button>
        </div>
        <div class="popup-body">
          <EditTraining :initial-data="editingItem" @success="formSuccess" />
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
          <p>You are about to delete the Training: <b v-html="deletingItem?.title"></b>. Are you sure?</p>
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
import urls from '../../../data/urls'
import AddTraining from './AddTraining.vue'
import EditTraining from './EditTraining.vue'
import axios from 'secure-axios'

const router = useRouter()
const { proxy } = getCurrentInstance()

const table = ref(null)
const editingItem = ref(null)
const deletingItem = ref(null)
const showAddPopup = ref(false)
const showEditPopup = ref(false)
const showDeletePopup = ref(false)
const isDeleting = ref(false)

const listUrl = urls.admin.training.list
const deleteUrl = urls.admin.training.delete

const fields = [
  { name: 'course_id', sortField: 'course_id', title: 'Course id' },
  { name: 'title', sortField: 'title', title: 'Title' },
  { name: 'type_of_training', sortField: 'type_of_training', title: 'Type Of Training' },
  { name: 'duration', sortField: 'duration', title: 'Duration' },
  { name: 'fees_text', sortField: 'fees_text', title: 'Fees Text' },
  { name: 'fees_number', sortField: 'fees_number', title: 'Fees Number' },
  {
    name: '__slot:actions',
    title: 'Actions',
    titleClass: 'center aligned text-right',
    dataClass: 'aligned text-right'
  }
]

function notify(msg, title = 'Notice', type = 'success') {
  proxy?.$notify?.(msg, title, { type }) || alert(`${title}: ${msg}`)
}

function formSuccess() {
  showAddPopup.value = false
  showEditPopup.value = false
  editingItem.value = null
  table.value?.refreshTable()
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

  axios.post(deleteUrl, { id: deletingItem.value.id })
    .then(() => {
      notify('Successfully Deleted Training..!', 'Success', 'warning')
      showDeletePopup.value = false
      deletingItem.value = null
      table.value?.refreshTable()
    })
    .catch(() => {
      notify('Delete failed!', 'Error', 'warning')
    })
    .finally(() => {
      isDeleting.value = false
    })
}

function schedule(item) {
  router.push({ path: `/training/${item.id}/schedule/` })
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
