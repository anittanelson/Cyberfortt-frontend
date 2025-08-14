// stores/user.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUserStore = defineStore('user', () => {
  // State
  const currentUser = ref({})
  const checkedStatus = ref(false)
  const needChecking = ref(true)

  // Getters
  const getCurrentUser = computed(() => currentUser.value)
  const getCheckedStatus = computed(() => checkedStatus.value)
  const getNeedChecking = computed(() => needChecking.value)

  // Actions
  function setUser(payload) {
    console.log('payload', payload)
    currentUser.value = payload
    checkedStatus.value = true
  }

  function signOut() {
    console.log('signOut')
    currentUser.value = {}
    checkedStatus.value = true
  }

  return {
    // state
    currentUser,
    checkedStatus,
    needChecking,

    // getters
    getCurrentUser,
    getCheckedStatus,
    getNeedChecking,

    // actions
    setUser,
    signOut
  }
})
