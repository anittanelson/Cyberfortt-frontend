<template>
  <div class="pt-6">
  <div class="card bs-5 mb-5 p-2 round-4">
    <div class="fl-te-c pb-3">
      <div>
      <h4 class="">Solutions</h4>

       <validated-input
              type="text"
              :rules="{ required: true }"
              placeholder="Search"
              class="pt-8 text-quaternary-100"
              borderRadius="2"
            >
            <!-- <template #prepend>
              <span class="text-quaternary-100 font-4 mr-3 mt-2"><img src="../assets/Images/search-lg (1).png" alt=""></span>
            </template> -->
            </validated-input>
      </div>

      <div class="pb-8">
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
      <!-- Image Slot -->
      <template #image="{ data }">
        <img
          :src="getFullUrl(data.image)"
          width="150px"
          alt="Solution Image"
          class="rounded shadow-sm"
        />
      </template>

      <!-- Enabled Checkbox Slot -->
      <template #is_enabled="{ data }">
        <input
          type="checkbox"
          :checked="data.is_enabled"
          @change="toggleEnabled(data)"
          class="form-check-input"
        />
      </template>

      <!-- Actions Slot -->
     <template #actions="{ data: rowData }">
        <div class="btn-group-tight">
          <delete-btn @click="setDelete(rowData)" icon="fa fa-trash" label="delete" class="text-primary" />          
          <edit-btn @click="setEdit(rowData)" icon="fa fa-edit" />
        </div>
      </template>
    </vue-table>

    <!-- Add Popup -->
    <div v-if="showAddPopup" class="popup-overlay">
      <div class="popup-card">
        <div class="popup-header">
          <h5>Add Solution</h5>
          <button class="close-btn" @click="showAddPopup = false">&times;</button>
        </div>
        <div class="popup-body">
          <AddSolutions @success="handleFormSuccess" />
        </div>
      </div>
    </div>

    <!-- Edit Popup -->
    <div v-if="showEditPopup" class="popup-overlay">
      <div class="popup-card">
        <div class="popup-header">
          <h5>Edit Solution</h5>
          <button class="close-btn" @click="showEditPopup = false">&times;</button>
        </div>
        <div class="popup-body">
          <EditSolutions :initial-data="editingItem" @success="handleFormSuccess" />
        </div>
      </div>
    </div>

    <!-- Delete Popup -->
    <div v-if="showDeletePopup" class="popup-overlay">
      <div class="popup-card">
        <div class="popup-header">
          <h5>Delete Solution</h5>
          <button class="close-btn" @click="showDeletePopup = false">&times;</button>
        </div>
        <div class="popup-body">
          <p>
            You are about to delete the Solution:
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
  </div>
</template>

<script setup>
import { ref, getCurrentInstance } from 'vue';
import urls from '@/data/urls';
import axios from 'secure-axios';
import AddSolutions from './AddSolutions.vue';
import EditSolutions from './EditSolutions.vue';
import { useUserStore } from '@/store/user';

const { proxy } = getCurrentInstance();
const userStore = useUserStore();
const currentUser = userStore.getCurrentUser;

const table = ref(null);
const showAddPopup = ref(false);
const showEditPopup = ref(false);
const showDeletePopup = ref(false);
const isDeleting = ref(false);
const editingItem = ref(null);
const deletingItem = ref(null);

const listUrl = urls.admin.solutions.list;
const deleteUrl = urls.admin.solutions.delete;
const BASE_URL = 'https://cyberfortuat.xeoscript.com';

const fields = [
  { field: '__slot:image', title: 'Image' },
  { field: 'description', sortField: 'description', title: 'Description' },
  { field: 'create_date', sortField: 'create_date', title: 'Created At' },
  { field: '__slot:is_enabled', sortField: 'is_enabled', title: 'Enabled' },
  { field: '__slot:actions', title: 'Actions', titleClass: 'text-right', dataClass: 'text-right' }
];

// --- Helper Functions ---
function getFullUrl(path) {
  if (!path) return '';
  return path.startsWith('http') ? path : `${BASE_URL}${path}`;
}

function notify(msg, title = 'Notice', type = 'success') {
  proxy?.$notify?.(msg, title, { type }) || alert(`${title}: ${msg}`);
}


function reloadTable() {
  setTimeout(() => table.value?.refreshData(), 200);
}

function handleFormSuccess() {
  showAddPopup.value = false;
  showEditPopup.value = false;
  editingItem.value = null;
  reloadTable();
  notify('Solution saved successfully!', 'Success', 'success');
}

// --- CRUD Operations ---
function toggleEnabled(item) {
  const payload = {
    ...item,
    api_key: currentUser.api_key,
    is_enabled: !item.is_enabled
  };

  axios.form(urls.admin.solutions.addEdit, payload)
    .then(res => {
      if (res.data && !res.data.error) {
        notify('Successfully updated Solution!', 'Success', 'success');
        reloadTable();
      } else {
        notify(res.data.errors || 'Update failed!', 'Error', 'warning');
        item.is_enabled = !item.is_enabled;
      }
    })
    .catch(() => {
      notify('An unexpected error occurred.', 'Error', 'warning');
      item.is_enabled = !item.is_enabled;
    });
}

function setEdit(item) {
  const itemToEdit = { ...item };
  delete itemToEdit.solution_items;
  itemToEdit.initial_description = item.solution_items;
  editingItem.value = itemToEdit;
  showEditPopup.value = true;
}

function setDelete(item) {
  deletingItem.value = { ...item };
  showDeletePopup.value = true;
}

function confirmDelete() {
  if (!deletingItem.value) return;
  isDeleting.value = true;

  const payload = {
    api_key: currentUser.api_key,
    id: deletingItem.value.id
  };

  axios.form(deleteUrl, payload)
    .then(() => {
      notify('Successfully deleted Solution!', 'Deleted', 'warning');
      showDeletePopup.value = false;
      deletingItem.value = null;
      reloadTable();
    })
    .catch(() => {
      notify('Delete failed!', 'Error', 'warning');
    })
    .finally(() => {
      isDeleting.value = false;
    });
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

.form-check-input {
  cursor: pointer;
}
h4{
font-family: RobotoCondensed-Regular;
font-size: 22.5px;
font-weight: 500;
line-height: 27px;
color: rgb(22, 22, 22);
}
.card{
  background-color: #FFFFFF;
}
</style>