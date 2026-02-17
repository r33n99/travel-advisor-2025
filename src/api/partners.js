import api from './axios'

export const ParticipantsAPI = {
  // Получение списка промоакций с фильтрацией
  getParticipants: (params = {}) => {
    return api.get('/participants', { params })
  },

  // Получение детальной информации о промоакции
  getParticipantsById: (id) => {
    return api.get(`/participants/${id}`)
  },

  // Получение фильтров для каталога скидок
  getFilters: () => {
    return api.get('/activities/filters')
  }
} 