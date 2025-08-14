<template>
  <div class="login-container">
    <img class="background-img" src="../../../assets/images/bg.jpg" alt="Background" />

    <!-- Loading Section -->
    <div class="loading-overlay" v-if="mount">
      <div class="loading-content">
        <loading-animation />
        <span class="loading-text">Loading the data from the server</span>
      </div>
    </div>

    <!-- Login Card -->
    <div class="login-card" v-else>
      <div class="login-card-header">
        <img src="../../../assets/images/logo.png" alt="Logo" class="logo" />
      </div>

      <form class="form" @submit.prevent="onSubmit">
        <!-- Username Field -->
        <div class="input-group">
          <label class="input-label">Enter your username</label>
          <div class="input-wrapper">
            <i class="fa fa-user input-icon"></i>
            <input 
              v-model="model.username"
              type="text"
              class="form-input"
              placeholder=""
              required
            />
          </div>
        </div>

        <!-- Password Field -->
        <div class="input-group">
          <label class="input-label">Enter your password</label>
          <div class="input-wrapper">
            <i class="fa fa-lock input-icon"></i>
            <input
              v-model="model.password"
              type="password"
              class="form-input"
              placeholder=""
              required
            />
          </div>
        </div>

        <button type="submit" class="login-btn" :disabled="loading">
          <span v-if="loading">
            <loading-animation /> Validating Credential...
          </span>
          <span v-else class="" style="font-size: 14px; font-family: 'Times New Roman', Times, serif;">Send Otp</span>
        </button>

        <div class="error-msg" v-if="errorMessage" v-html="errorMessage"></div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'secure-axios'
import urls from '../../../data/urls'
import { useUserStore } from '@/store/user'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(false)
const mount = ref(true)
const errorMessage = ref('')
const model = ref({
  username: '',
  password: ''
})

const onSubmit = async () => {
  loading.value = true
  errorMessage.value = ''

  try {
    // Encode form data manually like Django expects
    const payload = {...model.value};
    console.log(payload);

    console.log('[Encoded]', payload.toString())
    console.log('[Endpoint]', urls.auth.otpsend)

    const response = await axios.form(urls.auth.otpsend, payload, ['username', 'password'])
    console.log('response1',response);
    
    const json = response.data
    console.log('[Response]', json)

    if (json.success === true) {
      userStore.setUser(json.user)
      router.push(`/otp-verify/${json.user_id}/`)
    } else {
      model.value.username = ''
      model.value.password = ''
      errorMessage.value = json.errors?.__all__ || json.message || 'Invalid credentials.'
    }

  } catch (error) {
    console.error('[Login Error]', error.response?.data || error.message)
    errorMessage.value =
      'Server communication error.<br/>Please try again later.'
    model.value.username = ''
    model.value.password = ''
  } finally {
    loading.value = false
  }
}

const loadData = async () => {
  try {
    const response = await axios.get(urls.auth.status)
    console.log('[Status Check]', response.data)
    
    if (response.data['public-key']) {
      mount.value = false
    }
  } catch (error) {
    console.error('[Load Error]', error)
    mount.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.login-container {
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

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10;
}

.loading-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  color: white;
}

.loading-text {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.9);
}

.login-card {
  position: absolute;
  top: 50%;
  right: 11%;
  transform: translateY(-50%);
  width: 350px;
  height: 380px;
  /* background: #ffffff; */
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.15);
  padding: 0;
  z-index: 2;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  overflow: hidden;
}

.login-card-header {
  background: #ffffff;
  text-align: center;
  padding: 1.5rem 1rem 1rem 1rem;
  border-bottom: 4px solid #0b214a;
}

.login-card-header .logo[data-v-3a9ee11a] {
    width: 154px;
    height: 34px;
    margin-bottom: 0.5rem;
}

.header-text h3 {
  margin: 0 0 0.3rem 0;
  font-size: 1.4rem;
  color: #2c3e50;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.header-text p {
  margin: 0;
  font-size: 0.9rem;
  color: #7f8c8d;
  font-weight: 400;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding: 2rem 1.5rem;
  background: linear-gradient(180deg, #7597a8, #3f5c6b);
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.input-label {
 font-family: RobotoCondensed-Regular;
  font-size: 15px;
  font-weight: 400;
  line-height: 22.5px;
  color: rgba(18, 18, 18, 0.85);
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 12px;
  color: black;
  font-size: 0.9rem;
  z-index: 1;
}

.form-input {
  width: 100%;
  padding: 0.6rem 0.4rem 0.2rem 2.5rem;
  border: 1px solid #D1D4E0;
  border-radius: 5px;
  font-size: 0.9rem;
  background: transparent;
  color: black;
  transition: all 0.3s ease;
  box-sizing: border-box;
}

.form-input:focus {
  outline: none;
  border-color:rgb(255, 221, 0);
  background: transparent;
  /* box-shadow: 0 0 5px yellow; */
}

.login-btn {
  width: 80%;
  padding: 0.6rem;
  background-color: #a0c3d168;
  color: black;
  border: none;
  border-radius: 25px;
  cursor: pointer;
  font-size: 0.95rem;
  font-weight: 500;
  transition: all 0.3s ease;
  margin: 0.5rem auto 0 auto;
  display: block;
}

.login-btn:hover:not(:disabled) {
  background-color: #4C7684;
}

.login-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.form-input::placeholder {
  color: rgba(255, 255, 255, 0.7);
}

.error-msg {
  background: #e74c3c;
  color: white;
  padding: 0.7rem;
  border-radius: 4px;
  font-size: 0.85rem;
  text-align: center;
  margin-top: 0.5rem;
}

/* Responsive Design */
@media (max-width: 768px) {
  .login-card {
    right: 50%;
    transform: translate(50%, -50%);
    width: 320px;
  }
}

@media (max-width: 480px) {
  .login-card {
    width: 90%;
    right: 50%;
    transform: translate(50%, -50%);
    height: auto;
    min-height: 400px;
  }
  
  .form {
    padding: 1.5rem 1rem;
  }
}
</style>