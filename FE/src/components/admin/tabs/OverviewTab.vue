<script setup>
import { ref, onMounted } from 'vue'
import FetchTechNews from '@/common/api'

const stats = ref({ news: 0, users: 0, views: 0, categories: 0 })
const recentNews = ref([])
const isLoading = ref(true)

onMounted(async () => {
  try {
    const [newsRes, usersRes] = await Promise.all([
      FetchTechNews('api/news?limit=5&include_hidden=true'),
      FetchTechNews('api/users?limit=1'),
    ])
    stats.value.news = newsRes.total || 0
    stats.value.users = usersRes.total || 0
    stats.value.views = (newsRes.data || []).reduce((acc, n) => acc + (n.views || 0), 0)
    recentNews.value = newsRes.data || []
  } catch (e) {
    console.error(e)
  } finally {
    isLoading.value = false
  }
})

const statCards = [
  { label: 'Bài viết', key: 'news', icon: '📰', color: 'blue' },
  { label: 'Người dùng', key: 'users', icon: '👥', color: 'green' },
  { label: 'Tổng lượt xem', key: 'views', icon: '👁', color: 'purple' },
]
</script>

<template>
  <div class="p-8">
    <h2 class="text-xl font-bold text-gray-800 mb-6">Tổng quan</h2>

    <div v-if="isLoading" class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div v-for="n in 3" :key="n" class="h-24 bg-gray-100 rounded-xl animate-pulse" />
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div v-for="card in statCards" :key="card.key"
        class="bg-white rounded-xl border border-gray-200 p-6 flex items-center gap-4">
        <div class="text-3xl">{{ card.icon }}</div>
        <div>
          <p class="text-2xl font-bold text-gray-800">{{ stats[card.key].toLocaleString() }}</p>
          <p class="text-sm text-gray-500">{{ card.label }}</p>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl border border-gray-200 p-6">
      <h3 class="font-semibold text-gray-700 mb-4">Bài viết gần đây</h3>
      <div v-if="isLoading" class="space-y-3">
        <div v-for="n in 5" :key="n" class="h-10 bg-gray-50 rounded animate-pulse" />
      </div>
      <table v-else class="w-full text-sm">
        <thead>
          <tr class="text-left text-gray-400 border-b border-gray-100">
            <th class="pb-3 font-medium">Tiêu đề</th>
            <th class="pb-3 font-medium">Danh mục</th>
            <th class="pb-3 font-medium">Lượt xem</th>
            <th class="pb-3 font-medium">Trạng thái</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-50">
          <tr v-for="item in recentNews" :key="item._id" class="hover:bg-gray-50">
            <td class="py-3 text-gray-800 font-medium max-w-xs truncate">{{ item.title }}</td>
            <td class="py-3 text-gray-500">{{ item.category }}</td>
            <td class="py-3 text-gray-500">{{ item.views }}</td>
            <td class="py-3">
              <span :class="item.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'"
                class="px-2 py-0.5 rounded-full text-xs font-medium">
                {{ item.status }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
