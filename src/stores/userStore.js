import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/api/axios.js'

export const useUserStore = defineStore('user', () => {
  const error = ref(null)
  const loading = ref(false)

  async function fetchFavoritePromotion(id) {
    try {
      loading.value = true
      const response = await api.post('favorites/promotions/' + id)
      return response.data
    } catch (err) {
      error.value = err.response?.data?.message
    } finally {
      loading.value = false
    }
  }

  async function fetchUnFavoritePromotion(id) {
    try {
      loading.value = true
      const response = await api.delete('favorites/promotions/' + id)
      return response.data
    } catch (err) {
      error.value = err.response?.data?.message
    } finally {
      loading.value = false
    }
  }

  async function fetchFavoriteActivity(id) {
    try {
      loading.value = true
      const response = await api.post('favorites/activities/' + id)
      return response.data
    } catch (err) {
      error.value = err.response?.data?.message
    } finally {
      loading.value = false
    }
  }

  async function fetchUnFavoriteActivity(id) {
    try {
      loading.value = true
      const response = await api.delete('favorites/activities/' + id)
      return response.data
    } catch (err) {
      error.value = err.response?.data?.message
    } finally {
      loading.value = false
    }
  }

  async function fetchDatesActivities() {
    try {
      loading.value = true
      const response = await api.get('/my-route/activities/dates')
      return response.data.data
    } catch (err) {
      error.value = err.response?.data?.message
    } finally {
      loading.value = false
    }
  }

  async function fetchActivitiesForDate(date) {
    try {
      loading.value = true
      const response = await api.get('/my-route/activities/' + date)
      return response.data.data
    } catch (err) {
      error.value = err.response?.data?.message
    } finally {
      loading.value = false
    }
  }

  async function fetchPromotions() {
    try {
      loading.value = true
      const response = await api.get('/my-route/promotions')
      return response.data.data
    } catch (err) {
      error.value = err.response?.data?.message
    } finally {
      loading.value = false
    }
  }

  return {
    fetchFavoriteActivity,
    fetchUnFavoriteActivity,
    fetchDatesActivities,
    fetchActivitiesForDate,
    fetchPromotions,
    fetchFavoritePromotion,
    fetchUnFavoritePromotion
  }
})
