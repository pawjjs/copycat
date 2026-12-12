<script setup>
import {ref} from 'vue'
const username = ref('')
const password = ref('')
const errorMessage = ref('')
const emit = defineEmits(['cancel'])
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
      <button type="button" @click="emit('cancel')">Cancel</button>
      <button type="submit">Sign In</button>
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
button {
  padding: 6px;
  border-radius: 6px;
}
.error {
  color: #990000;
  font-size: 14px;
}
</style>