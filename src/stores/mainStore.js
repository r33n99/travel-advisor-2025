import { defineStore } from 'pinia'
import { reactive, ref } from 'vue'
import api from '@/api/axios.js'

export const useMainStore = defineStore('main', () => {
  const popup = ref(false)
  const error = ref(null)
  const loading = ref(false)
  const showMapCoordinates = ref([])
  const showMarker = ref(true)
  const selectedZoneId = ref(null)
  const activitiesFilter = reactive({
    date: null,
    time: null
  })

  function setActivitiesFilter(value) {
    activitiesFilter.date = value.date ?? null
    activitiesFilter.time = value.time ?? null
  }

  function setPopup(value) {
    window.requestAnimationFrame(() => {
      popup.value = value
    })
  }

  function setMapCoordinates(value, marker = true) {
    showMapCoordinates.value = value
    showMarker.value = marker
  }

  function setSelectedZoneId(id) {
    selectedZoneId.value = id
  }

  async function fetchActivity(id) {
    try {
      loading.value = true
      const response = await api.get('/activities/' + id)
      return response.data.data
    } catch (err) {
      error.value = err.response?.data?.message
    } finally {
      loading.value = false
    }
  }

  async function fetchActivities(filter = {}) {
    try {
      loading.value = true
      const response = await api.get('/activities/', { params: filter })
      return response.data.data
    } catch (err) {
      error.value = err.response?.data?.message
    } finally {
      loading.value = false
    }
  }

  const fetchActivitiesTypes = async () => {
    try {
      loading.value = true
      const response = await api.get('/activity-types')
      return response.data.data
    } catch (err) {
      error.value = err.response?.data?.message
    } finally {
      loading.value = false
    }
  }

  const fetchStands = async (filter = {}, token) => {
    try {
      const response = await api.get('/stands', {
        params: {
          ...filter,
          cf_turnstile_response: token
        }
      })
      return response.data.data
    } catch (err) {
      throw err
    }
  }

  const fetchAreas = async () => {
    try {
      loading.value = true
      const response = await api.get('/zones')
      return response.data.data
    } catch (err) {
      error.value = err.response?.data?.message
    } finally {
      loading.value = false
    }
  }

  const fetchStandById = async (id) => {
    try {
      loading.value = true
      const response = await api.get('/stands/' + id)
      return response.data.data
    } catch (err) {
      error.value = err.response?.data?.message
    } finally {
      loading.value = false
    }
  }

  async function fetchStandDatesActivities(id) {
    try {
      loading.value = true
      const response = await api.get(`/stands/${id}/activities/dates`)
      return response.data.data
    } catch (err) {
      error.value = err.response?.data?.message
    } finally {
      loading.value = false
    }
  }

  async function fetchStandActivitiesForDate(id, date) {
    try {
      loading.value = true
      const response = await api.get(`/stands/${id}/activities/${date}`)
      return response.data.data
    } catch (err) {
      error.value = err.response?.data?.message
    } finally {
      loading.value = false
    }
  }

  async function fetchParticipant(id) {
    try {
      loading.value = true
      const response = await api.get(`/participants/${id}`)
      return response.data.data.participant
    } catch (err) {
      error.value = err.response?.data?.message
    } finally {
      loading.value = false
    }
  }

  return {
    popup,
    loading,
    showMapCoordinates,
    showMarker,
    activitiesFilter,
    selectedZoneId,

    setPopup,
    fetchActivity,
    fetchActivitiesTypes,
    fetchActivities,
    fetchStands,
    fetchStandById,
    fetchStandDatesActivities,
    fetchStandActivitiesForDate,
    fetchParticipant,
    fetchAreas,
    setMapCoordinates,
    setActivitiesFilter,
    setSelectedZoneId
  }
})
