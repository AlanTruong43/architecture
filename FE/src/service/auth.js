import FetchTechNews from '@/common/api'

const authService = {
  async loginAdmin(email, password) {
    return await FetchTechNews('api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
  },
}

export default authService
