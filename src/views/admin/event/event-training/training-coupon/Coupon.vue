<template>
  <div class="card bs-5 mb-5 p-2">
    <div class="fl-te-c pb-3">
      <h4>TRAINING COUPON</h4>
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

    <vue-table
      :fields="fields"
      :url="listUrl"
      :per-page="10"
      ref="table"
      @data-loaded="onDataLoaded"
    >
      <validated-input name="coupon" v-model="searchModel.search" placeholder="Coupon Name" class="form-input">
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

    <!-- No Data Message -->
    <div v-if="isTableLoaded && tableData.length !== 0" class="text-center py-5">
      <i class="fa fa-inbox fa-3x text-muted mb-3"></i>
      <h5 class="text-muted">No Data Available</h5>
      <p class="text-muted">There are no training coupons to display.</p>
    </div>

    <!-- Add Popup -->
    <div v-if="showAddPopup" class="popup-overlay">
      <div class="popup-card">
        <div class="popup-header">
          <h5>Add Training Coupon</h5>
          <button class="close-btn" @click="showAddPopup = false">&times;</button>
        </div>
        <div class="popup-body">
          <AddCoupon @success="handleFormSuccess" />
        </div>
      </div>
    </div>

    <!-- Edit Popup -->
    <div v-if="showEditPopup" class="popup-overlay">
      <div class="popup-card">
        <div class="popup-header">
          <h5>Edit Training Coupon</h5>
          <button class="close-btn" @click="showEditPopup = false">&times;</button>
        </div>
        <div class="popup-body">
          <EditCoupon :initial-data="editingItem" @success="handleFormSuccess" />
        </div>
      </div>
    </div>

    <!-- Delete Training Coupon Popup -->
    <div v-if="showDeletePopup" class="popup-overlay">
      <div class="popup-card">
        <div class="popup-header">
          <h5>Delete Training Coupon</h5>
          <button class="close-btn" @click="showDeletePopup = false">&times;</button>
        </div>
        <div class="popup-body">
          <p>
            You are about to delete the training coupon:
            <b v-html="deletingItem?.coupon_name || 'this item'"></b>. Are you sure?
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
import { ref, getCurrentInstance, nextTick, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import urls from '@/data/urls'
import axios from 'secure-axios'
import AddCoupon from './AddCoupon.vue'
import EditCoupon from './EditCoupon.vue'
import { useUserStore } from '@/store/user'
import useToast from 'lego-framework-vue3/src/toast/useToast.js'
const { addToast } = useToast();

const userStore = useUserStore()
const currentUser = userStore.getCurrentUser
const { proxy } = getCurrentInstance()

function notify(msg, title = 'Notice', type = 'success') {
  proxy?.$notify?.(msg, title, { type }) || alert(`${title}: ${msg}`)
}

const route = useRoute()
const listUrl = urls.admin.event.training.coupon.list + '?training=' + route.params.id
const deleteUrl = urls.admin.event.training.coupon.delete

const showAddPopup = ref(false)
const showEditPopup = ref(false)
const showDeletePopup = ref(false)
const isDeleting = ref(false)
const editingItem = ref(null)
const deletingItem = ref(null)
const table = ref(null)
const searchModel = ref({ search: '' })
const tableDataLoading = ref(false)
const showNoData = ref(false)

const fields = [
  { field: 'coupon_name', sortField: 'coupon_name', title: 'Coupon Name' },
  { field: 'coupon_percentage', sortField: 'coupon_percentage', title: 'Coupon Percentage' },
  { field: 'expired_date', sortField: 'expired_date', title: 'Expired Date' },
  { field: 'coupon_price', sortField: 'coupon_price', title: 'Coupon Price' },
  { field: '__slot:actions', title: 'Actions', titleClass: 'text-right', dataClass: 'text-right' }
]

function reloadTable() {
  setTimeout(() => {
    table.value?.refreshData()
    checkForNoData()
  }, 200)
}

function checkForNoData() {
  nextTick(() => {
    setTimeout(() => {
      const tableElement = table.value?.$el || document.querySelector('.table-container table')
      if (tableElement) {
        const tbody = tableElement.querySelector('tbody')
        const rows = tbody?.querySelectorAll('tr')
        showNoData.value = !rows || rows.length === 0
        console.log('Rows found:', rows?.length || 0, 'Show no data:', showNoData.value)
      }
    }, 500)
  })
}

onMounted(() => {
  setTimeout(() => {
    checkForNoData()
  }, 1000)
})

function handleFormSuccess() {
  showAddPopup.value = false
  showEditPopup.value = false
  reloadTable()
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
    notify('Successfully Deleted Training Coupon..!', 'Deleted', 'warning')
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