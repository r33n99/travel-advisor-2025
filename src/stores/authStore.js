import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/api/axios'
import router from '@/router'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem('access_token') || null)
  const loading = ref(false)
  const error = ref(null)
  const lastCodeSentTime = ref(0)
  const registerData = ref({
    email: null,
    name: null,
    consent_granted: false,
    is_registration: true
  })

  const isAuthenticated = computed(() => !!token.value)

  function setRegisterData(data) {
    registerData.value = { ...registerData.value, ...data }
  }

  async function register() {
    loading.value = true
    error.value = null
    try {
      const registrationData = {
        name: registerData.value.name,
        email: registerData.value.email,
        consent_granted: true
      }
      
      const response = await api.post('/register', registrationData)
      return response.data
    } catch (err) {
      error.value = err.response?.data?.message || 'Ошибка при регистрации'
      throw error.value
    } finally {
      loading.value = false
    }
  }

  async function sendCode(data) {
    loading.value = true
    error.value = null
    try {
      const currentTime = Date.now()
      const timeElapsed = (currentTime - lastCodeSentTime.value) / 1000
      if (lastCodeSentTime.value > 0 && timeElapsed < 120) {
        const remainingTime = Math.ceil(120 - timeElapsed)
        error.value = `Отправить код можно через ${remainingTime} сек.`
        throw error.value
      }
      
      const payload = {
        email: data.email || registerData.value.email
      }
      const response = await api.post('/send-code', payload)
      lastCodeSentTime.value = currentTime
      return response.data
    } catch (err) {
      if (!error.value) {
        error.value = err.response?.data?.message || 'Ошибка при отправке кода'
      }
      throw error.value
    } finally {
      loading.value = false
    }
  }

  async function login(verificationData) {
    loading.value = true
    error.value = null
    try {
      const payload = {
        verification_code: verificationData.verification_code,
        email: verificationData.email || registerData.value.email
      }

      const response = await api.post('/login', payload)
      
      if (response.data.access_token) {
        token.value = response.data.access_token
        localStorage.setItem('access_token', response.data.access_token)
        await fetchUser()
        return response.data
      }
    } catch (err) {
      error.value = err.response?.data?.message || 'Ошибка при входе'
      throw error.value
    } finally {
      loading.value = false
    }
  }

  async function fetchUser() {
    if (!token.value) return
    
    loading.value = true
    error.value = null
    try {
      const response = await api.get('/me')
      user.value = response.data.data
      return user.value
    } catch (err) {
      error.value = err.response?.data?.message || 'Ошибка при получении данных пользователя'
      if (err.response?.status === 401) {
        logout()
      }
      throw error.value
    } finally {
      loading.value = false
    }
  }

  async function logout() {
    if (token.value) {
      try {
        await api.post('/logout')
      } catch (err) {
        console.error('Ошибка при выходе из системы:', err)
      }
    }
    
    user.value = null
    token.value = null
    localStorage.removeItem('access_token')
    router.push('/home')
  }

  async function refreshToken() {
    try {
      const response = await api.post('/refresh')
      if (response.data.access_token) {
        token.value = response.data.access_token
        localStorage.setItem('access_token', response.data.access_token)
      }
      return response.data
    } catch (err) {
      logout()
      throw err
    }
  }

  return {
    user,
    token,
    loading,
    error,
    registerData,
    lastCodeSentTime,
    isAuthenticated,
    setRegisterData,
    register,
    sendCode,
    login,
    fetchUser,
    logout,
    refreshToken
  }
}) 