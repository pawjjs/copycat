<script setup>
import { ref } from 'vue'
import { apiFetch } from '@/utils/api'
import { useRouter } from 'vue-router'
const router = useRouter()
const login = ref('')
const password = ref('')
const errorMessage = ref('')
async function handleSignIn() {
  errorMessage.value = ''
  const response = await apiFetch("/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({login: login.value, secret: password.value})
  })
  const data = await response.json()
  if (!response.ok) {
    errorMessage.value = data.error
    return
  }
  localStorage.setItem('access_token', data.access_token)
  localStorage.setItem('refresh_token', data.refresh_token)
  router.push('/lobbies')
}
</script>

<template>
  <form class="signin-form" @submit.prevent="handleSignIn">
    <h1>Sign in</h1>
    <label>
      Login:
      <input v-model="login" required />
    </label>
    <label>
      Password:
      <input v-model="password" type="password" required />
    </label>
    <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
    <RouterLink to="/register">If you don't have an account, click here to sign up :)</RouterLink>
    <div class="btn-container">
      <RouterLink to="/" class="btn">Cancel</RouterLink>
      <button type="submit" class="btn">Sign In</button>
    </div>
  </form>
</template>

<style scoped>
.signin-form {
  background: #add8e6;
  border: 2px solid #79b6c9;
  border-radius: 12px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
label {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.btn-container {
  display: flex;
  flex-direction: row;
  gap: 20px;
  justify-content: flex-end;
}
.btn {
  background: #79b6c9;
  padding: 6px 12px;
  border-radius: 6px;
  border: 2px solid #add8e6;
  text-decoration: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.error {
  color: #990000;
  font-size: 14px;
}
</style>