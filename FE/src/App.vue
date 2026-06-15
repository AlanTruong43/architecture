<script setup>
import { ref, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Header from './components/pages/Header.vue'

const router = useRouter()
const isAdminPath = ref(false)

watch(() => router.currentRoute.value.path, (newPath) => {
  isAdminPath.value = newPath.startsWith('/admin')
})

onMounted(() => {
  isAdminPath.value = router.currentRoute.value.path.startsWith('/admin')
})
</script>

<template>
  <div>
    <Header v-if="!isAdminPath" />
    <RouterView />
  </div>
</template>

<style>
body {
  margin: 0;
  padding: 0;
  overflow-x: hidden;
}
</style>
