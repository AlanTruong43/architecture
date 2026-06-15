<script setup>
import { ref, onMounted } from 'vue'
import NewsService from '@/service/news'
import FetchTechNews from '@/common/api'

const newsList = ref([])
const isLoading = ref(true)
const page = ref(1)
const totalPages = ref(1)
const total = ref(0)
const showModal = ref(false)
const editingNews = ref(null)
const saving = ref(false)
const deleteConfirm = ref(null)
const categories = ref([])

const form = ref({ title: '', excerpt: '', content: '', image: '', category: 'AI & Machine Learning', tags: '', isTrending: false, status: 'published' })

const fetchNews = async () => {
  isLoading.value = true
  try {
    const res = await NewsService.getAll({ page: page.value, limit: 10, include_hidden: true, include_content: false })
    newsList.value = res.data || []
    totalPages.value = res.pages || 1
    total.value = res.total || 0
  } catch (e) { console.error(e) }
  finally { isLoading.value = false }
}

const fetchCategories = async () => {
  try {
    const res = await FetchTechNews('api/categories')
    categories.value = (res.data || []).map(c => c.name)
  } catch (e) { console.error(e) }
}

onMounted(() => {
  fetchNews()
  fetchCategories()
})

const openCreate = () => {
  editingNews.value = null
  form.value = { title: '', excerpt: '', content: '', image: '', category: 'AI & Machine Learning', tags: '', isTrending: false, status: 'published' }
  showModal.value = true
}

const openEdit = async (item) => {
  editingNews.value = item
  try {
    const res = await NewsService.getById(item._id)
    const n = res.data
    form.value = { title: n.title, excerpt: n.excerpt || '', content: n.content, image: n.image || '', category: n.category, tags: (n.tags || []).join(', '), isTrending: n.isTrending, status: n.status }
  } catch { form.value = { ...item, tags: (item.tags || []).join(', ') } }
  showModal.value = true
}

const saveNews = async () => {
  saving.value = true
  try {
    const payload = { ...form.value, tags: form.value.tags ? form.value.tags.split(',').map(t => t.trim()).filter(Boolean) : [] }
    if (editingNews.value) {
      await NewsService.update(editingNews.value._id, payload)
    } else {
      await NewsService.create(payload)
    }
    showModal.value = false
    fetchNews()
  } catch (e) { alert(e.message) }
  finally { saving.value = false }
}

const confirmDelete = async () => {
  try {
    await NewsService.delete(deleteConfirm.value._id)
    deleteConfirm.value = null
    fetchNews()
  } catch (e) { alert(e.message) }
}
</script>

<template>
  <div class="p-8">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-xl font-bold text-gray-800">Quản lý Tin tức <span class="text-sm font-normal text-gray-400">({{ total }})</span></h2>
      <button @click="openCreate" class="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors">
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
        Thêm bài viết
      </button>
    </div>

    <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div v-if="isLoading" class="p-8 space-y-3">
        <div v-for="n in 5" :key="n" class="h-12 bg-gray-50 rounded animate-pulse" />
      </div>
      <table v-else class="w-full text-sm">
        <thead class="bg-gray-50 border-b border-gray-200">
          <tr class="text-left text-gray-500">
            <th class="px-6 py-3 font-medium">Tiêu đề</th>
            <th class="px-6 py-3 font-medium">Danh mục</th>
            <th class="px-6 py-3 font-medium">Trạng thái</th>
            <th class="px-6 py-3 font-medium">Lượt xem</th>
            <th class="px-6 py-3 font-medium text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <tr v-for="item in newsList" :key="item._id" class="hover:bg-gray-50">
            <td class="px-6 py-4 font-medium text-gray-800 max-w-xs truncate">{{ item.title }}</td>
            <td class="px-6 py-4 text-gray-500">{{ item.category }}</td>
            <td class="px-6 py-4">
              <span :class="item.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'"
                class="px-2 py-0.5 rounded-full text-xs font-medium">{{ item.status }}</span>
            </td>
            <td class="px-6 py-4 text-gray-500">{{ item.views }}</td>
            <td class="px-6 py-4 text-right">
              <button @click="openEdit(item)" class="text-blue-500 hover:text-blue-700 mr-3 text-xs font-medium">Sửa</button>
              <button @click="deleteConfirm = item" class="text-red-500 hover:text-red-700 text-xs font-medium">Xóa</button>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="totalPages > 1" class="flex justify-center gap-2 p-4 border-t border-gray-100">
        <button @click="page--; fetchNews()" :disabled="page <= 1" class="px-3 py-1.5 border border-gray-300 rounded text-sm disabled:opacity-40">←</button>
        <span class="px-3 py-1.5 text-sm text-gray-500">{{ page }} / {{ totalPages }}</span>
        <button @click="page++; fetchNews()" :disabled="page >= totalPages" class="px-3 py-1.5 border border-gray-300 rounded text-sm disabled:opacity-40">→</button>
      </div>
    </div>

    <!-- Create/Edit Modal -->
    <Teleport to="body">
      <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/40" @click="showModal = false" />
        <div class="relative bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div class="flex items-center justify-between p-6 border-b border-gray-200">
            <h3 class="font-bold text-gray-800">{{ editingNews ? 'Chỉnh sửa bài viết' : 'Thêm bài viết' }}</h3>
            <button @click="showModal = false" class="text-gray-400 hover:text-gray-600">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
          <form @submit.prevent="saveNews" class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Tiêu đề *</label>
              <input v-model="form.title" required class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Tóm tắt</label>
              <textarea v-model="form.excerpt" rows="2" class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Nội dung *</label>
              <textarea v-model="form.content" required rows="8" class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono" />
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Danh mục</label>
                <select v-model="form.category" class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                <select v-model="form.status" class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="scheduled">Scheduled</option>
                </select>
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Ảnh bìa (URL)</label>
              <input v-model="form.image" type="url" placeholder="https://..." class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Tags (phân cách bằng dấu phẩy)</label>
              <input v-model="form.tags" placeholder="ai, mobile, cloud" class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div class="flex items-center gap-2">
              <input v-model="form.isTrending" type="checkbox" id="trending" class="rounded" />
              <label for="trending" class="text-sm text-gray-700">Đánh dấu Trending</label>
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

    <!-- Delete confirm -->
    <Teleport to="body">
      <div v-if="deleteConfirm" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/40" @click="deleteConfirm = null" />
        <div class="relative bg-white rounded-xl shadow-xl p-6 max-w-sm w-full">
          <h3 class="font-bold text-gray-800 mb-2">Xác nhận xóa</h3>
          <p class="text-sm text-gray-500 mb-5">Bạn có chắc muốn xóa bài viết "<span class="font-medium text-gray-700">{{ deleteConfirm.title }}</span>"?</p>
          <div class="flex justify-end gap-3">
            <button @click="deleteConfirm = null" class="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Hủy</button>
            <button @click="confirmDelete" class="px-4 py-2 text-sm bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600">Xóa</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
