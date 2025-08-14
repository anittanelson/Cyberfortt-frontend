<template>
  <div class="card bs-5 mb-5 p-2">
    <div class="fl-te-c pb-3">
      <h4>CAREER REQUESTS</h4>
    </div>

    <vue-table :fields="fields" :url="listUrl" :per-page="10" ref="table">
      <template #resume="{ data }">
        <btn
          title="Resume/CV"
          icon="fa fa-file-pdf"
          @click="viewResume(data.resume)"
          size="sm"
          color="primary"
        />
      </template>
    </vue-table>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import urls from '@/data/urls'

const listUrl = urls.admin.career.applicantList

const fields = [
  { field: 'career', sortField: 'career', title: 'Career' },
  { field: 'name', sortField: 'name', title: 'Name' },
  { field: 'email', sortField: 'email', title: 'E-Mail' },
  { field: 'contact_number', sortField: 'contact_number', title: 'Phone' },
  { field: 'add_info', sortField: 'add_info', title: 'Additional Info' },
  {
    field: '__slot:resume',
    title: 'Resume/CV',
    titleClass: 'text-right',
    dataClass: 'text-right'
  }
]

function viewResume(url) {
  if (url) {
    window.open(url, '_blank')
  }
}
</script>

<style scoped>
/* Add custom styles if needed */
</style>