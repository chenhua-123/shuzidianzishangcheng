import axios from 'axios'
import { showToast } from 'vant'
import router from '../router'

const request = axios.create({
  baseURL: '/api',
  timeout: 10000
})

// 请求拦截器
request.interceptors.request.use(
  config => {
    const token = localStorage.getItem('user_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  response => {
    const res = response.data

    if (res.success === false) {
      showToast(res.message || '请求失败')
      return Promise.reject(new Error(res.message || '请求失败'))
    }

    return res
  },
  error => {
    console.error('请求错误:', error)

    if (error.response) {
      const { status, data } = error.response

      if (status === 401) {
        showToast('请先登录')
        localStorage.removeItem('user_token')
        router.push('/login')
      } else if (status === 403) {
        showToast(data.message || '没有权限')
      } else if (status === 404) {
        showToast('请求的资源不存在')
      } else if (status === 500) {
        showToast(data.message || '服务器错误')
      } else {
        showToast(data.message || '请求失败')
      }
    } else {
      showToast('网络错误，请检查网络连接')
    }

    return Promise.reject(error)
  }
)

export default request
