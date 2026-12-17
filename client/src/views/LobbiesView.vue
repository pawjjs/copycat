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
  <div class="lobbies-container">
    <h2>Lobbies:</h2>
    <ul v-if="lobbies.length">
      <li v-for="lobby in lobbies" :key="lobby.id">
        <RouterLink :to="{ name: 'lobby', params: { id: lobby.id }}">
          Lobby #{{ lobby.id }} status: {{lobby.status}}
        </RouterLink>
      </li>
    </ul>
    <p v-else>No lobbies found</p>
  </div>
</template>

<style scoped>
.lobbies-container {
  background: rgba(255, 255, 255, 0.8);
  margin: 50px 100px 50px 100px;
  border-radius: 10px;
  padding: 20px 20px 20px 40px;
  min-height: 70vh;
  max-width: 85vw;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
</style>