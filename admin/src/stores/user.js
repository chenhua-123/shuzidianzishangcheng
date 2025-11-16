import { defineStore } from 'pinia'
import { ref } from 'vue'
import request from '../utils/request'

export const useUserStore = defineStore('user', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem('admin_token') || '')

  // 登录
  const login = async (email, password) => {
    const res = await request.post('/auth/login', { email, password })

    if (res.data.user.role !== 'admin') {
      throw new Error('无管理员权限')
    }

    token.value = res.data.token
    user.value = res.data.user

    localStorage.setItem('admin_token', res.data.token)
    localStorage.setItem('admin_user', JSON.stringify(res.data.user))

    return res.data
  }

  // 登出
  const logout = () => {
    token.value = ''
    user.value = null
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_user')
  }

  // 获取当前用户信息
  const getCurrentUser = async () => {
    const res = await request.get('/auth/me')
    user.value = res.data
    localStorage.setItem('admin_user', JSON.stringify(res.data))
    return res.data
  }

  // 初始化用户信息
  const initUser = () => {
    const savedUser = localStorage.getItem('admin_user')
    if (savedUser) {
      try {
        user.value = JSON.parse(savedUser)
      } catch (e) {
        logout()
      }
    }
  }

  return {
    user,
    token,
    login,
    logout,
    getCurrentUser,
    initUser
  }
})
