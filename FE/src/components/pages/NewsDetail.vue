<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NewsService from '@/service/news'

const route = useRoute()
const router = useRouter()
const news = ref(null)
const isLoading = ref(true)
const notFound = ref(false)

onMounted(async () => {
  try {
    const res = await NewsService.getById(route.params.id)
    if (res.redirect) {
      router.replace(`/news/${res.slug}`)
      return
    }
    news.value = res.data
  } catch (e) {
    notFound.value = true
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <div class="min-h-screen bg-[#020617] text-slate-200 pt-16">
    <!-- Loading -->
    <div v-if="isLoading" class="max-w-3xl mx-auto px-6 py-20">
      <div class="animate-pulse space-y-4">
        <div class="h-8 bg-slate-800 rounded w-3/4"></div>
        <div class="h-4 bg-slate-800 rounded w-1/2"></div>
        <div class="aspect-video bg-slate-800 rounded-2xl mt-8"></div>
        <div class="space-y-3 mt-8">
          <div class="h-4 bg-slate-800 rounded"></div>
          <div class="h-4 bg-slate-800 rounded"></div>
          <div class="h-4 bg-slate-800 rounded w-5/6"></div>
        </div>
      </div>
    </div>

    <!-- Not found -->
    <div v-else-if="notFound" class="text-center py-32 px-6">
      <i class="pi pi-exclamation-triangle text-4xl text-slate-500 mb-4 block"></i>
      <h2 class="text-xl font-bold text-white mb-2">Bài viết không tồn tại</h2>
      <p class="text-slate-400 mb-6">Bài viết này có thể đã bị xóa hoặc đường dẫn không đúng.</p>
      <RouterLink to="/news" class="px-6 py-2.5 bg-cyan-500 text-[#020617] font-bold rounded-lg hover:bg-cyan-400 transition-colors">
        Về trang tin tức
      </RouterLink>
    </div>

    <!-- Article -->
    <article v-else-if="news" class="max-w-3xl mx-auto px-6 py-12">
      <!-- Breadcrumb -->
      <nav class="flex items-center gap-2 text-sm text-slate-500 mb-8">
        <RouterLink to="/" class="hover:text-white transition-colors">Trang chủ</RouterLink>
        <span>/</span>
        <RouterLink to="/news" class="hover:text-white transition-colors">Tin tức</RouterLink>
        <span>/</span>
        <span class="text-slate-400 truncate max-w-[200px]">{{ news.title }}</span>
      </nav>

      <!-- Category & tags -->
      <div class="flex items-center gap-3 mb-4">
        <span class="px-3 py-1 bg-cyan-500 text-[#020617] text-xs font-bold uppercase rounded tracking-wider">
          {{ news.category }}
        </span>
        <span v-if="news.isTrending" class="text-orange-400 text-xs font-bold flex items-center gap-1">
          <i class="pi pi-bolt text-[10px]"></i> Trending
        </span>
      </div>

      <!-- Title -->
      <h1 class="text-3xl md:text-4xl font-extrabold text-white leading-tight mb-4">{{ news.title }}</h1>

      <!-- Meta -->
      <div class="flex items-center gap-4 text-sm text-slate-400 mb-8 pb-8 border-b border-white/5">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-full bg-[#1e293b] flex items-center justify-center text-xs font-bold text-cyan-400">
            {{ news.author?.charAt(0) || 'A' }}
          </div>
          <span>{{ news.author }}</span>
        </div>
        <span>·</span>
        <span>{{ news.date }}</span>
        <span>·</span>
        <span>{{ news.readTime }}</span>
        <span>·</span>
        <span class="flex items-center gap-1"><i class="pi pi-eye text-xs"></i> {{ news.views }}</span>
      </div>

      <!-- Cover image -->
      <div class="aspect-video rounded-2xl overflow-hidden mb-10">
        <img :src="news.image" :alt="news.title" class="w-full h-full object-cover" />
      </div>

      <!-- Content -->
      <div class="prose prose-invert prose-lg max-w-none
        prose-headings:text-white prose-headings:font-bold
        prose-p:text-slate-300 prose-p:leading-relaxed
        prose-a:text-cyan-400 prose-a:no-underline hover:prose-a:underline
        prose-strong:text-white
        prose-code:text-cyan-400 prose-code:bg-[#0f172a] prose-code:px-1.5 prose-code:rounded
        prose-blockquote:border-cyan-500 prose-blockquote:text-slate-400
        prose-img:rounded-xl"
        v-html="news.content" />

      <!-- Tags -->
      <div v-if="news.tags?.length" class="mt-12 pt-8 border-t border-white/5">
        <h3 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Tags</h3>
        <div class="flex flex-wrap gap-2">
          <RouterLink v-for="tag in news.tags" :key="tag"
            :to="`/news?tag=${tag}`"
            class="px-3 py-1.5 bg-[#0f172a] border border-white/10 hover:border-cyan-500/50 rounded-full text-xs text-slate-400 hover:text-cyan-400 transition-colors">
            #{{ tag }}
          </RouterLink>
        </div>
      </div>

      <!-- Back -->
      <div class="mt-10">
        <RouterLink to="/news"
          class="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors">
          <i class="pi pi-arrow-left text-xs"></i> Quay lại tin tức
        </RouterLink>
      </div>
    </article>
  </div>
</template>
