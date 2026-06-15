<script setup>
import { ref, onMounted } from 'vue'
import FetchTechNews from '@/common/api'

const users = ref([])
const isLoading = ref(true)
const page = ref(1)
const totalPages = ref(1)
const total = ref(0)
const search = ref('')

const fetchUsers = async () => {
  isLoading.value = true
  try {
    const params = new URLSearchParams({ page: page.value, limit: 20 })
    if (search.value) params.append('search', search.value)
    const res = await FetchTechNews(`api/users?${params}`)
    users.value = res.data || []
    totalPages.value = res.pages || 1
    total.value = res.total || 0
  } catch (e) { console.error(e) }
  finally { isLoading.value = false }
}

onMounted(fetchUsers)

let searchTimer
const onSearch = () => { clearTimeout(searchTimer); searchTimer = setTimeout(() => { page.value = 1; fetchUsers() }, 400) }

const deleteUser = async (user) => {
  if (!confirm(`Xóa người dùng "${user.email}"?`)) return
  try {
    await FetchTechNews(`api/users/${user._id}`, { method: 'DELETE' })
    fetchUsers()
  } catch (e) { alert(e.message) }
}
</script>

<template>
  <div class="p-8">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-xl font-bold text-gray-800">Người dùng <span class="text-sm font-normal text-gray-400">({{ total }})</span></h2>
      <div class="relative">
        <input v-model="search" @input="onSearch" placeholder="Tìm email, tên..."
          class="border border-gray-300 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-60" />
        <svg class="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
    </div>

    <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div v-if="isLoading" class="p-6 space-y-3">
        <div v-for="n in 5" :key="n" class="h-12 bg-gray-50 rounded animate-pulse" />
      </div>
      <table v-else class="w-full text-sm">
        <thead class="bg-gray-50 border-b border-gray-200">
          <tr class="text-left text-gray-500">
            <th class="px-6 py-3 font-medium">Tên</th>
            <th class="px-6 py-3 font-medium">Email</th>
            <th class="px-6 py-3 font-medium">Vai trò</th>
            <th class="px-6 py-3 font-medium">Ngày tạo</th>
            <th class="px-6 py-3 font-medium text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <tr v-for="user in users" :key="user._id" class="hover:bg-gray-50">
            <td class="px-6 py-3 font-medium text-gray-800">{{ user.firstName }} {{ user.lastName }}</td>
            <td class="px-6 py-3 text-gray-500">{{ user.email }}</td>
            <td class="px-6 py-3">
              <span :class="user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'"
                class="px-2 py-0.5 rounded-full text-xs font-medium">{{ user.role }}</span>
            </td>
            <td class="px-6 py-3 text-gray-400 text-xs">{{ new Date(user.createdAt).toLocaleDateString('vi-VN') }}</td>
            <td class="px-6 py-3 text-right">
              <button @click="deleteUser(user)" class="text-red-500 hover:text-red-700 text-xs font-medium">Xóa</button>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="totalPages > 1" class="flex justify-center gap-2 p-4 border-t border-gray-100">
        <button @click="page--; fetchUsers()" :disabled="page <= 1" class="px-3 py-1.5 border border-gray-300 rounded text-sm disabled:opacity-40">←</button>
        <span class="px-3 py-1.5 text-sm text-gray-500">{{ page }} / {{ totalPages }}</span>
        <button @click="page++; fetchUsers()" :disabled="page >= totalPages" class="px-3 py-1.5 border border-gray-300 rounded text-sm disabled:opacity-40">→</button>
      </div>
    </div>
  </div>
</template>
