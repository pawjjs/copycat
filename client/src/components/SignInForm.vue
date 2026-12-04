<script setup>
import {ref} from 'vue'
const username = ref('')
const password = ref('')
const emit = defineEmits(['cancel'])
</script>

<template>
  <form class="signin-form">
    <h1>Sign in</h1>
    <label>
      Username:
      <input v-model="username" />
    </label>
    <label>
      Password:
      <input v-model="password" type="password" />
    </label>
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
</style>