import api from './axios'

export const PromotionsAPI = {
  // Получение списка промоакций с фильтрацией
  getPromotions: (params = {}) => {
    return api.get('/promotions', { params })
  },

  // Получение детальной информации о промоакции
  getPromotionById: (id) => {
    return api.get(`/promotions/${id}`)
  },

  // Получение фильтров для каталога скидок
  getFilters: () => {
    return api.get('/promotions/filters')
  }
}
