import api from './axios'

export const FaqAPI = {
  getFaq: () => {
    return api.get('/faq')
  }
}
