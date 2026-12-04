<script setup>
import {ref} from 'vue'
import SignInForm from './components/SignInForm.vue'
const showSignIn = ref(false)
</script>

<template>
  <div class="main-container" v-if="!showSignIn">
    <h1>KALAMBURY MULTIPLAYER</h1>
    <p>Sign in or sth</p>
    <div class="btn-container">
      <button type="button" @click="showSignIn = true">Sign in</button>
      <button type="button">Guest</button>
    </div>
  </div>
  <SignInForm
      v-else
      @cancel="showSignIn = false"
  />
</template>

<style scoped>
.btn-container {
  display: flex;
  flex-direction: row;
  gap: 20px;
}
button {
  background: #add8e6;
  padding: 6px;
  border-radius: 6px;
}
</style>
