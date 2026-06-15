<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import NewsService from '@/service/news'
import FetchTechNews from '@/common/api'

const router = useRouter()
const newsList = ref([])
const tags = ref([])
const categories = ref([])
const isLoading = ref(true)
const selectedTag = ref('')
const selectedCategory = ref('')
const search = ref('')
const page = ref(1)
const totalPages = ref(1)
const total = ref(0)
const sort = ref('newest')

const fetchNews = async () => {
  isLoading.value = true
  try {
    const query = { page: page.value, limit: 12, sort: sort.value }
    if (selectedTag.value) query.tag = selectedTag.value
    if (selectedCategory.value) query.category = selectedCategory.value
    if (search.value) query.search = search.value
    const res = await NewsService.getAll(query)
    newsList.value = res.data || []
    totalPages.value = res.pages || 1
    total.value = res.total || 0
  } catch (e) {
    console.error(e)
  } finally {
    isLoading.value = false
  }
}

onMounted(async () => {
  const [, tagsRes, catsRes] = await Promise.all([
    fetchNews(),
    NewsService.getTags(),
    FetchTechNews('api/categories'),
  ])
  tags.value = tagsRes?.data || []
  categories.value = (catsRes?.data || []).map(c => c.name)
})

watch([selectedTag, selectedCategory, sort], () => { page.value = 1; fetchNews() })

let searchTimer
const onSearch = () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => { page.value = 1; fetchNews() }, 400)
}

const selectTag = (tag) => {
  selectedTag.value = selectedTag.value === tag ? '' : tag
}

const goToDetail = (item) => {
  router.push(`/news/${item.slug || item._id}`)
}
</script>

<template>
  <div class="min-h-screen bg-[#020617] text-slate-200 pt-16">
    <!-- Header -->
    <header class="py-12 px-6 relative overflow-hidden">
      <div class="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-cyan-500/10 rounded-full blur-[100px] -z-10" />
      <div class="max-w-7xl mx-auto">
        <h1 class="text-4xl md:text-5xl font-extrabold mb-3 tracking-tight">
          <span class="text-white">Tech </span>
          <span class="bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent">News</span>
        </h1>
        <p class="text-slate-400 mb-8">Tin tức công nghệ mới nhất mỗi ngày.</p>

        <!-- Search -->
        <div class="relative max-w-xl mb-6">
          <i class="pi pi-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
          <input v-model="search" @input="onSearch" placeholder="Tìm kiếm tin tức..."
            class="w-full bg-[#0f172a] border border-white/10 rounded-xl pl-11 pr-4 py-3 text-white text-sm focus:outline-none focus:border-cyan-500/50 transition-colors" />
        </div>

        <!-- Tags -->
        <div v-if="tags.length" class="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
          <button @click="selectTag('')"
            :class="!selectedTag ? 'bg-cyan-500 text-[#020617] border-cyan-500 font-bold' : 'bg-[#1e293b] border-white/10 text-slate-300 hover:border-cyan-500/50'"
            class="px-4 py-1.5 rounded-full border text-xs font-medium transition-all whitespace-nowrap">
            Tất cả
          </button>
          <button v-for="tag in tags" :key="tag" @click="selectTag(tag)"
            :class="selectedTag === tag ? 'bg-cyan-500 text-[#020617] border-cyan-500 font-bold' : 'bg-[#1e293b] border-white/10 text-slate-300 hover:border-cyan-500/50'"
            class="px-4 py-1.5 rounded-full border text-xs font-medium transition-all whitespace-nowrap">
            #{{ tag }}
          </button>
        </div>
      </div>
    </header>

    <main class="px-6 pb-20">
      <div class="max-w-7xl mx-auto">
        <!-- Filters -->
        <div class="flex flex-wrap items-center gap-3 mb-8">
          <select v-model="selectedCategory"
            class="bg-[#0f172a] border border-white/10 rounded-lg px-4 py-2 text-sm text-slate-300 focus:outline-none focus:border-cyan-500/50">
            <option value="">Tất cả chủ đề</option>
            <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
          </select>
          <select v-model="sort"
            class="bg-[#0f172a] border border-white/10 rounded-lg px-4 py-2 text-sm text-slate-300 focus:outline-none focus:border-cyan-500/50">
            <option value="newest">Mới nhất</option>
            <option value="popular">Phổ biến nhất</option>
            <option value="oldest">Cũ nhất</option>
          </select>
          <span class="text-sm text-slate-500 ml-auto">{{ total }} bài viết</span>
        </div>

        <!-- Grid -->
        <div v-if="isLoading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div v-for="n in 12" :key="n" class="rounded-2xl bg-[#0f172a] border border-white/5 animate-pulse h-72" />
        </div>

        <div v-else-if="!newsList.length" class="text-center py-20 text-slate-400">
          <i class="pi pi-inbox text-4xl mb-4 block"></i>
          Không tìm thấy bài viết nào
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <article v-for="item in newsList" :key="item._id"
            @click="goToDetail(item)"
            class="group cursor-pointer rounded-2xl overflow-hidden bg-[#0f172a] border border-white/5 hover:border-cyan-500/30 transition-all hover:-translate-y-1">
            <div class="aspect-video overflow-hidden">
              <img :src="item.image" :alt="item.title"
                class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
            <div class="p-5">
              <div class="flex items-center gap-2 mb-2">
                <span class="text-xs font-bold text-cyan-400 uppercase tracking-wider">{{ item.category }}</span>
                <span v-if="item.isTrending" class="text-xs text-orange-400 font-bold flex items-center gap-1">
                  <i class="pi pi-bolt text-[10px]"></i> Trending
                </span>
              </div>
              <h3 class="text-base font-bold text-white line-clamp-2 group-hover:text-cyan-400 transition-colors mb-2">{{ item.title }}</h3>
              <p class="text-sm text-slate-400 line-clamp-2 mb-4">{{ item.excerpt }}</p>
              <div class="flex items-center justify-between text-xs text-slate-500">
                <span>{{ item.author }}</span>
                <div class="flex items-center gap-2">
                  <span>{{ item.date }}</span>
                  <span>·</span>
                  <span>{{ item.readTime }}</span>
                </div>
              </div>
            </div>
          </article>
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="flex justify-center gap-2 mt-12">
          <button @click="page--; fetchNews()" :disabled="page <= 1"
            class="px-4 py-2 rounded-lg border border-white/10 text-slate-400 hover:text-white disabled:opacity-30 transition-colors">
            <i class="pi pi-chevron-left"></i>
          </button>
          <span class="px-4 py-2 text-slate-400 text-sm">Trang {{ page }} / {{ totalPages }}</span>
          <button @click="page++; fetchNews()" :disabled="page >= totalPages"
            class="px-4 py-2 rounded-lg border border-white/10 text-slate-400 hover:text-white disabled:opacity-30 transition-colors">
            <i class="pi pi-chevron-right"></i>
          </button>
        </div>
      </div>
    </main>
  </div>
</template>
