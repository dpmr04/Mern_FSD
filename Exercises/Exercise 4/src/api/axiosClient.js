import axios from 'axios'

const axiosClient = axios.create({
  baseURL: '/api',
  withCredentials: true,
})

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || ''
    const isNormal401 =
      error.response?.status === 401 &&
      (url.includes('/auth/login') ||
        url.includes('/auth/register') ||
        url.includes('/auth/logout') ||
        error.config?.skipSessionRedirect)

    if (error.response?.status === 401 && !isNormal401) {
      window.dispatchEvent(new CustomEvent('auth:session-expired'))
    }

    return Promise.reject(error)
  },
)

export default axiosClient
