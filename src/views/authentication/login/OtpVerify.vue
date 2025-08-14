<template>
  <div class="otp-container">
    <img class="background-img" src="../../../assets/images/bg.jpg" alt="Background" />

    <div class="otp-card">
      <div class="otp-card-header">
        <img src="../../../assets/images/logo.png" alt="Logo" class="logo" />
        <!-- <div class="header-text">
          <h3>CYBERFORT</h3>
          <p>Fortifying Digital Security</p>
        </div> -->
      </div>

      <form class="form" @submit.prevent="onSubmit">
        <validated-input
          v-model="model.otp"
          type="text"
          shadow="0"
          :rules="{ required: true }"
          placeholder=""
          label="Enter your otp"
          name="otp"
          size="sm"
        />

        <div class="timer" v-if="timer > 0">
          <span>OTP will expire in: {{ timer }} seconds</span>
        </div>

        <button type="submit" class="verify-btn" v-if="showVerifyButton">
          <span v-if="loading">
            <loading-animation /> Validating Otp...
          </span>
          <span v-else>Verify Otp</span>
        </button>

        <button class="resend-btn" type="button" v-else @click="resendOtp">
          Resend OTP
        </button>

        <div class="error-msg" v-if="errorMessage" v-html="errorMessage"></div>
      </form>
    </div>
  </div>
</template>


<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'secure-axios'
import urls from '@/data/urls'
import { useUserStore } from '@/store/user' // 🟡 Adjust if your store path is different

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const userId = route.params.user_id
const loading = ref(false)
const mount = ref(true)
const errorMessage = ref('')
const timer = ref(60)
const showVerifyButton = ref(true)

const model = ref({
  otp: '',
  user: ''
})

// Load server status and start timer
onMounted(() => {
  loadData()
  startTimer()
})

// Method: Submit OTP
const onSubmit = async () => {
  try {
    loading.value = true
    model.value.user = userId

    const response = await axios.form(urls.auth.otpverify, model.value);
    
    const json = response.data

    if (!json.error) {
      loading.value = false
      userStore.setUser(json.user)

      router.push('/').then(() => {
        window.location.reload(true)
      })
    } else {
      loading.value = false
      errorMessage.value = json.message
    }
  } catch (error) {
    errorMessage.value =
      'There was some errors while communicating <br/>with the server, Please try again later.'
    model.value.otp = ''
    model.value.user = ''
    loading.value = false
  }
}

// Method: Load server data
const loadData = async () => {
  const response = await axios.get(urls.auth.status)
  if (response.data['public-key']) {
    mount.value = false
  }
}

// Method: Start countdown
const startTimer = () => {
  if (timer.value > 0) {
    showVerifyButton.value = true

    const interval = setInterval(() => {
      if (timer.value > 0) {
        timer.value--
      } else {
        model.value.otp = ''
        showVerifyButton.value = false
        clearInterval(interval)
      }
    }, 1000)
  }
}

// Method: Resend OTP
const resendOtp = async () => {
  try {
    const response = await axios.post(urls.auth.resendotp, {
      user_id: userId
    })

    if (response.data.success) {
      timer.value = 60
      startTimer()
    } else {
      errorMessage.value = 'Failed to resend OTP. Please try again.'
    }
  } catch (error) {
    errorMessage.value = 'Error resending OTP. Please check your connection.'
  }
}
</script>

<style scoped>
.otp-container {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

.background-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 0;
}

.otp-card {
  position: absolute;
  top: 50%;
  right: 8%;
  transform: translateY(-50%);
  width: 350px;
  height: 300px;
  background: linear-gradient(180deg, #7597a8, #3f5c6b);
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
  padding: 0;
  z-index: 2;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  overflow: hidden;
  color: #fff;
}

.otp-card-header {
  background: #ffffff;
  text-align: center;
  padding: 1rem;
  border-bottom: 4px solid #0b214a; /* Exact blue border below logo */
}

.otp-card-header img {
  width: 50px;
  margin-bottom: 0.3rem;
}

.otp-card-header h3 {
  margin: 0;
  font-size: 1.3rem;
  color: #003366;
}

.otp-card-header p {
  margin: 0;
  font-size: 0.85rem;
  color: #444;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.5rem;
}

.timer {
  font-size: 0.9rem;
  color:black;
}

.verify-btn, .resend-btn {
  width: 100%;
  padding: 0.55rem;
  background-color:#a0c3d168;
  color:black;
  border: none;
  border-radius: 20px; /* Soft rounded like in the screenshot */
  /* font-weight: 500; */
  cursor: pointer;
  font-size: 0.95rem;
  transition: background-color 0.3s ease;
}

.verify-btn:hover, .resend-btn:hover {
  background-color:#4C7684;
}

.error-msg {
  background: #dc3545;
  color: white;
  padding: 0.5rem;
  border-radius: 4px;
  font-size: 0.85rem;
  text-align: center;
}
.logo{
  width: 50%;
}
</style>
