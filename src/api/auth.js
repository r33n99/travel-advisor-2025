import api from './axios'

export const AuthAPI = {
  /**
   * Регистрация пользователя
   * @param {Object} userData - Данные пользователя
   * @param {string} userData.name - Имя пользователя
   * @param {string} userData.email - Email пользователя (опционально, если есть телефон)
   * @param {string} userData.phone - Телефон пользователя (опционально, если есть email)
   * @param {boolean} userData.consent_granted - Согласие на обработку персональных данных
   */
  register: (userData) => {
    return api.post('/register', userData)
  },

  /**
   * Отправка кода подтверждения
   * @param {Object} data - Данные для отправки кода
   * @param {string} data.email - Email пользователя (опционально, если есть телефон)
   * @param {string} data.phone - Телефон пользователя (опционально, если есть email)
   */
  sendCode: (data) => {
    return api.post('/send-code', data)
  },

  /**
   * Вход по коду подтверждения
   * @param {Object} loginData - Данные для входа
   * @param {string} loginData.email - Email пользователя (опционально, если есть телефон)
   * @param {string} loginData.phone - Телефон пользователя (опционально, если есть email)
   * @param {string} loginData.verification_code - Код подтверждения
   */
  login: (loginData) => {
    return api.post('/login', loginData)
  },

  /**
   * Получение данных текущего пользователя
   */
  getProfile: () => {
    return api.get('/me')
  },

  /**
   * Выход из системы
   */
  logout: () => {
    return api.post('/logout')
  },

  /**
   * Обновление токена
   */
  refreshToken: () => {
    return api.post('/refresh')
  }
} 