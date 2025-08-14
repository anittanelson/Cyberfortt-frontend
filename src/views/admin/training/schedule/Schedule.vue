<template>
  <div class="card p-4 mb-6">
    <div class="fl-te-c pb-3">
      <h4>TRAINING SCHEDULE</h4>
      <btn color="success" icon="fa fa-plus" size="md" @click="showAddPopup = true" text="Add" />
    </div>

    <vue-table :fields="fields" :url="listUrl" :per-page="10" ref="table">
      <!-- Disable Checkbox -->
      <template #disable="{ data }">
        <input
          v-if="validDate(data.start_date)"
          type="checkbox"
          :checked="data.disable"
          @change="toggleDisable(data)"
        />
        <div v-else-if="setScheduleStatus(data.start_date, data.end_date)">
          {{ setScheduleStatus(data.start_date, data.end_date) }}
        </div>
      </template>

      <!-- Actions -->
      <template #actions="{ data: rowData }">
        <div class="btn-group-tight">
          <delete-btn @click="setDelete(rowData)" icon="fa fa-trash" title="Delete" size="sm" />
          <edit-btn
            v-if="validDate(rowData.start_date)"
            @click="setEdit(rowData)"
            icon="fa fa-edit"
          />
        </div>
      </template>
    </vue-table>

    <!-- Add Popup -->
    <div v-if="showAddPopup" class="popup-overlay">
      <div class="popup-card">
        <div class="popup-header">
          <h5>Add Training Schedule</h5>
          <button class="close-btn" @click="showAddPopup = false">&times;</button>
        </div>
        <div class="popup-body">
          <AddSchedule @success="handleFormSuccess" />
        </div>
      </div>
    </div>

    <!-- Edit Popup -->
    <div v-if="showEditPopup" class="popup-overlay">
      <div class="popup-card">
        <div class="popup-header">
          <h5>Edit Training Schedule</h5>
          <button class="close-btn" @click="showEditPopup = false">&times;</button>
        </div>
        <div class="popup-body">
          <EditSchedule :initial-data="editingItem" @success="handleFormSuccess" />
        </div>
      </div>
    </div>

    <!-- Delete Popup -->
    <div v-if="showDeletePopup" class="popup-overlay">
      <div class="popup-card">
        <div class="popup-header">
          <h5>Delete Training Schedule</h5>
          <button class="close-btn" @click="showDeletePopup = false">&times;</button>
        </div>
        <div class="popup-body">
          <p>
            You are about to delete the Training Schedule:
            <b v-html="deletingItem?.location || 'this item'"></b>. Are you sure?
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
import { useRoute } from 'vue-router'
import { useUserStore } from '@/store/user'
import axios from 'secure-axios'
import urls from '@/data/urls'
import AddSchedule from './AddSchedule.vue'
import EditSchedule from './EditSchedule.vue'
import useToast from 'lego-framework-vue3/src/toast/useToast.js'

const { addToast } = useToast()
const route = useRoute()
const { proxy } = getCurrentInstance()
const userStore = useUserStore()
const currentUser = userStore.getCurrentUser

function notify(msg, title = 'Notice', type = 'success') {
  proxy?.$notify?.(msg, title, { type }) || alert(`${title}: ${msg}`);
}

const listUrl = `${urls.admin.event.training.schedule.list}?training=${route.params.id}`;
const deleteUrl = urls.admin.event.training.schedule.delete;


const showAddPopup = ref(false)
const showEditPopup = ref(false)
const showDeletePopup = ref(false)
const isDeleting = ref(false)
const editingItem = ref(null)
const deletingItem = ref(null)
const table = ref(null)
const scheduleStatus = ref('')

const fields = [
  { field: 'start_date', sortField: 'start_date', title: 'Start Date' },
  { field: 'end_date', sortField: 'end_date', title: 'End Date' },
  { field: 'class_start_time_i', title: 'Class Start Time' },
  { field: 'class_end_time_i', title: 'Class End Time' },
  { field: 'location', sortField: 'location', title: 'Location' },
  { field: '__slot:disable', sortField: 'disable', title: 'Disable' },
  { field: '__slot:actions', title: 'Actions', titleClass: 'text-right', dataClass: 'text-right' }
]

function validDate(date) {
  const today = new Date()
  const selected = new Date(date)
  return selected > today
}

function setScheduleStatus(startDate, endDate) {
  const today = new Date()
  const start = new Date(startDate)
  const end = new Date(endDate)

  if (start < today && end > today) {
    scheduleStatus.value = 'Schedule Ongoing'
    return scheduleStatus.value
  }
  if (end <= today) {
    scheduleStatus.value = 'Schedule Ended'
    return scheduleStatus.value
  }
  scheduleStatus.value = ''
  return ''
}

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

function toggleDisable(item) {
  const data = {
    api_key: currentUser.api_key,
    ...item,
    disable: !item.disable
  }

  axios.form(urls.admin.event.training.schedule.activateDeactivate, data)
    .then(res => {
      const json = res.data
      if (!json.error) {
        notify(json.message, 'Success', 'success')
        reloadTable()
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
    notify('Successfully Deleted Training Schedule..!', 'Deleted', 'warning')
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