<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import NewsService from '@/service/news'

const router = useRouter()
const latestNews = ref([])
const trendingNews = ref([])
const isLoading = ref(true)

onMounted(async () => {
  try {
    const [latest, trending] = await Promise.all([
      NewsService.getAll({ limit: 6, sort: 'newest' }),
      NewsService.getAll({ isTrending: true, limit: 3 }),
    ])
    latestNews.value = latest.data || []
    trendingNews.value = trending.data || []
  } catch (e) {
    console.error(e)
  } finally {
    isLoading.value = false
  }
})

const goToNews = (item) => {
  router.push(`/news/${item.slug || item._id}`)
}
</script>

<template>
  <div class="min-h-screen bg-[#020617] text-slate-200 pt-16">
    <!-- Hero -->
    <section class="relative py-20 px-6 overflow-hidden">
      <div class="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-cyan-500/10 rounded-full blur-[120px] -z-10" />
      <div class="max-w-7xl mx-auto text-center">
        <h1 class="text-5xl md:text-6xl font-extrabold mb-6 tracking-tight">
          <span class="text-white">Tin tức </span>
          <span class="bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent">Công nghệ</span>
          <br />
          <span class="text-white">mới nhất</span>
        </h1>
        <p class="text-lg text-slate-400 max-w-2xl mx-auto mb-8">
          Cập nhật tin tức công nghệ, AI, bảo mật và phần mềm mỗi ngày.
        </p>
        <RouterLink to="/news"
          class="inline-flex items-center gap-2 px-8 py-3.5 bg-cyan-500 hover:bg-cyan-400 text-[#020617] font-bold rounded-xl transition-colors">
          Đọc tin tức
          <i class="pi pi-arrow-right text-sm"></i>
        </RouterLink>
      </div>
    </section>

    <!-- Trending -->
    <section v-if="trendingNews.length" class="px-6 pb-16">
      <div class="max-w-7xl mx-auto">
        <h2 class="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <i class="pi pi-bolt text-orange-400"></i> Đang trending
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <article v-for="item in trendingNews" :key="item._id"
            @click="goToNews(item)"
            class="group cursor-pointer rounded-2xl overflow-hidden bg-[#0f172a] border border-white/5 hover:border-cyan-500/30 transition-all">
            <div class="aspect-video overflow-hidden">
              <img :src="item.image" :alt="item.title"
                class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
            <div class="p-5">
              <span class="text-xs font-bold text-cyan-400 uppercase tracking-wider">{{ item.category }}</span>
              <h3 class="mt-2 text-base font-bold text-white line-clamp-2 group-hover:text-cyan-400 transition-colors">{{ item.title }}</h3>
              <p class="mt-2 text-sm text-slate-400 line-clamp-2">{{ item.excerpt }}</p>
              <div class="mt-4 flex items-center gap-3 text-xs text-slate-500">
                <span>{{ item.date }}</span>
                <span>·</span>
                <span>{{ item.readTime }}</span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- Latest news -->
    <section class="px-6 pb-20">
      <div class="max-w-7xl mx-auto">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-2xl font-bold text-white">Tin mới nhất</h2>
          <RouterLink to="/news" class="text-cyan-400 hover:text-cyan-300 text-sm font-medium flex items-center gap-1">
            Xem tất cả <i class="pi pi-arrow-right text-xs"></i>
          </RouterLink>
        </div>

        <div v-if="isLoading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div v-for="n in 6" :key="n" class="rounded-2xl bg-[#0f172a] border border-white/5 animate-pulse h-64" />
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <article v-for="item in latestNews" :key="item._id"
            @click="goToNews(item)"
            class="group cursor-pointer rounded-2xl overflow-hidden bg-[#0f172a] border border-white/5 hover:border-cyan-500/30 transition-all">
            <div class="aspect-video overflow-hidden">
              <img :src="item.image" :alt="item.title"
                class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
            <div class="p-5">
              <span class="text-xs font-bold text-cyan-400 uppercase tracking-wider">{{ item.category }}</span>
              <h3 class="mt-2 text-base font-bold text-white line-clamp-2 group-hover:text-cyan-400 transition-colors">{{ item.title }}</h3>
              <div class="mt-3 flex items-center gap-3 text-xs text-slate-500">
                <span>{{ item.author }}</span>
                <span>·</span>
                <span>{{ item.date }}</span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  </div>
</template>
