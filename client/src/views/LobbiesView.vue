<script setup>
import { ref, onMounted } from 'vue'
import { apiFetch } from '@/utils/api'
const lobbies = ref([])
async function loadLobbies() {
  const response = await apiFetch('/api/lobbies')
  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status}`)
  }
  lobbies.value = await response.json()
}
onMounted(loadLobbies)
</script>

<template>
  <h2>Lobbies:</h2>
  <ul v-if="lobbies.length">
    <li v-for="lobby in lobbies" :key="lobby.id">
      <RouterLink :to="{ name: 'lobby', params: { id: lobby.id }}">
        Lobby #{{ lobby.id }} status: {{lobby.status}}
      </RouterLink>
    </li>
  </ul>
  <p v-else>No lobbies found</p>
</template>

<style scoped>

</style>