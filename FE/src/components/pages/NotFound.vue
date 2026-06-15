<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="min-h-screen bg-[#020617] text-slate-200 pt-16 flex items-center justify-center px-6">
    <div class="text-center">
      <div class="text-8xl font-extrabold bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent mb-4">404</div>
      <h1 class="text-2xl font-bold text-white mb-2">Trang không tồn tại</h1>
      <p class="text-slate-400 mb-8">Trang bạn đang tìm kiếm không tồn tại hoặc đã bị xóa.</p>
      <RouterLink to="/" class="px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-[#020617] font-bold rounded-xl transition-colors">
        Về trang chủ
      </RouterLink>
    </div>
  </div>
</template>
