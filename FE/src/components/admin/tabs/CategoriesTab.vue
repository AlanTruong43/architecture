<script setup>
import { ref, onMounted } from 'vue'
import FetchTechNews from '@/common/api'

const categories = ref([])
const isLoading = ref(true)
const showModal = ref(false)
const editingCat = ref(null)
const saving = ref(false)
const form = ref({ name: '', type: 'news' })

const fetchCategories = async () => {
  isLoading.value = true
  try {
    const res = await FetchTechNews('api/categories')
    categories.value = res.data || []
  } catch (e) { console.error(e) }
  finally { isLoading.value = false }
}

onMounted(fetchCategories)

const openCreate = () => {
  editingCat.value = null
  form.value = { name: '', type: 'news' }
  showModal.value = true
}

const openEdit = (cat) => {
  editingCat.value = cat
  form.value = { name: cat.name, type: cat.type }
  showModal.value = true
}

const saveCat = async () => {
  saving.value = true
  try {
    if (editingCat.value) {
      await FetchTechNews(`api/categories/${editingCat.value._id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form.value)
      })
    } else {
      await FetchTechNews('api/categories', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form.value)
      })
    }
    showModal.value = false
    fetchCategories()
  } catch (e) { alert(e.message) }
  finally { saving.value = false }
}

const deleteCategory = async (cat) => {
  if (!confirm(`Xóa danh mục "${cat.name}"?`)) return
  try {
    await FetchTechNews(`api/categories/${cat._id}`, { method: 'DELETE' })
    fetchCategories()
  } catch (e) { alert(e.message) }
}
</script>

<template>
  <div class="p-8">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-xl font-bold text-gray-800">Danh mục</h2>
      <button @click="openCreate" class="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors">
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
        Thêm danh mục
      </button>
    </div>

    <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div v-if="isLoading" class="p-6 space-y-3">
        <div v-for="n in 5" :key="n" class="h-10 bg-gray-50 rounded animate-pulse" />
      </div>
      <table v-else class="w-full text-sm">
        <thead class="bg-gray-50 border-b border-gray-200">
          <tr class="text-left text-gray-500">
            <th class="px-6 py-3 font-medium">Tên</th>
            <th class="px-6 py-3 font-medium">Slug</th>
            <th class="px-6 py-3 font-medium">Loại</th>
            <th class="px-6 py-3 font-medium text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <tr v-for="cat in categories" :key="cat._id" class="hover:bg-gray-50">
            <td class="px-6 py-3 font-medium text-gray-800">{{ cat.name }}</td>
            <td class="px-6 py-3 text-gray-400 font-mono text-xs">{{ cat.slug }}</td>
            <td class="px-6 py-3 text-gray-500">{{ cat.type }}</td>
            <td class="px-6 py-3 text-right">
              <button @click="openEdit(cat)" class="text-blue-500 hover:text-blue-700 mr-3 text-xs font-medium">Sửa</button>
              <button @click="deleteCategory(cat)" class="text-red-500 hover:text-red-700 text-xs font-medium">Xóa</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <Teleport to="body">
      <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/40" @click="showModal = false" />
        <div class="relative bg-white rounded-xl shadow-xl p-6 w-full max-w-sm">
          <h3 class="font-bold text-gray-800 mb-4">{{ editingCat ? 'Sửa danh mục' : 'Thêm danh mục' }}</h3>
          <form @submit.prevent="saveCat" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Tên *</label>
              <input v-model="form.name" required class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Loại</label>
              <select v-model="form.type" class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="news">News</option>
                <option value="general">General</option>
              </select>
            </div>
            <div class="flex justify-end gap-3 pt-2">
              <button type="button" @click="showModal = false" class="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Hủy</button>
              <button type="submit" :disabled="saving" class="px-4 py-2 text-sm bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50">
                {{ saving ? 'Đang lưu...' : 'Lưu' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>
