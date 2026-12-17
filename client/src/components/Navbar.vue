<script setup>
import { isLoggedIn } from '../utils/auth.js'

function signOut() {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
  isLoggedIn.value = false
}
</script>

<template>
  <nav class="navbar">
    <RouterLink to="/" class="app-name">
      <h1>KALAMBURY</h1>
    </RouterLink>
    <div class="router-links">
      <RouterLink to="/lobbies">Lobbies</RouterLink>
      <RouterLink  v-if="!isLoggedIn" to="/login">Sign in</RouterLink>
      <RouterLink v-else to="/" @click="signOut">Sign out</RouterLink>
    </div>
  </nav>
</template>

<style scoped>
.navbar {
  background: var(--white);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 25px;
  border-bottom: 2px var(--shadow);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
.app-name {
  position: absolute;
  transform: translateX(-50%);
  left: 50%;
  margin: 0;
  text-decoration: none;
}
.router-links {
  display: flex;
  gap: 20px;
}
.router-links a {
  text-decoration: none;
}
</style>