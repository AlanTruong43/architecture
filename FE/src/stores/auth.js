import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import authService from '@/service/auth'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('access_token') || null)
  const refreshToken = ref(localStorage.getItem('refresh_token') || null)
  const user = ref(JSON.parse(localStorage.getItem('user_info') || 'null'))
  const isAuthenticated = computed(() => !!token.value)

  const isSuperAdmin = computed(() => {
    const perms = user.value?.permissions
    return user.value?.role === 'admin' && (!perms || perms.length === 0)
  })

  function hasPermission(perm) {
    if (!user.value || user.value.role !== 'admin') return false
    const perms = user.value.permissions
    if (!perms || perms.length === 0) return true
    return perms.includes(perm)
  }

  async function loginAdmin(email, password) {
    const response = await authService.loginAdmin(email, password)
    if (response?.accessToken) {
      const safeUser = {
        id: response.id || response._id,
        email: response.email,
        firstName: response.firstName,
        lastName: response.lastName,
        role: response.role,
        permissions: response.permissions || [],
      }
      user.value = safeUser
      token.value = response.accessToken
      refreshToken.value = response.refreshToken
      localStorage.setItem('access_token', response.accessToken)
      localStorage.setItem('refresh_token', response.refreshToken)
      localStorage.setItem('user_info', JSON.stringify(safeUser))
    }
    return response
  }

  function logout() {
    user.value = null
    token.value = null
    refreshToken.value = null
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user_info')
  }

  return {
    token, user, isAuthenticated,
    isSuperAdmin, hasPermission,
    loginAdmin, logout,
  }
})
