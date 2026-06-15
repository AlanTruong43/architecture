<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'

const isMobileMenuOpen = ref(false)
</script>

<template>
  <header class="fixed top-0 left-0 right-0 z-50 bg-[#020617]/80 backdrop-blur-md border-b border-white/5">
    <nav class="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
      <RouterLink to="/" class="flex items-center gap-2">
        <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
          <span class="text-white font-bold text-sm">CN</span>
        </div>
        <span class="font-bold text-white text-lg">TechNews</span>
      </RouterLink>

      <ul class="hidden md:flex items-center gap-6">
        <li><RouterLink to="/" class="text-slate-400 hover:text-white transition-colors text-sm font-medium">Trang chủ</RouterLink></li>
        <li><RouterLink to="/news" class="text-slate-400 hover:text-white transition-colors text-sm font-medium">Tin tức</RouterLink></li>
      </ul>

      <button @click="isMobileMenuOpen = !isMobileMenuOpen" class="md:hidden text-white p-2">
        <i :class="isMobileMenuOpen ? 'pi pi-times' : 'pi pi-bars'" class="text-xl"></i>
      </button>
    </nav>

    <div v-if="isMobileMenuOpen" class="md:hidden border-t border-white/5 bg-[#020617] px-6 py-4 space-y-3">
      <RouterLink to="/" @click="isMobileMenuOpen = false" class="block text-slate-400 hover:text-white text-sm py-2">Trang chủ</RouterLink>
      <RouterLink to="/news" @click="isMobileMenuOpen = false" class="block text-slate-400 hover:text-white text-sm py-2">Tin tức</RouterLink>
    </div>
  </header>
</template>
