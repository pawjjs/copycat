<script setup>
import {ref} from 'vue'
const username = ref('')
const password = ref('')
const errorMessage = ref('')
async function handleSignIn() {
  const response = await fetch("/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({login: username.value, secret: password.value})
  })
  const data = await response.json()
  if (!response.ok) {
    errorMessage.value = data.error
    return
  }
  errorMessage.value = ''
}
</script>

<template>
  <form class="signin-form" @submit.prevent="handleSignIn">
    <h1>Sign in</h1>
    <label>
      Username:
      <input v-model="username" required />
    </label>
    <label>
      Password:
      <input v-model="password" type="password" required />
    </label>
    <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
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