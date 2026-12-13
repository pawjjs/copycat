<script setup>
</script>

<template>
  <div class="main-container">
    <h1>KALAMBURY MULTIPLAYER</h1>
    <p>Sign in or sth</p>
    <div class="btn-container">
      <RouterLink to="/login" class="btn">Sign in</RouterLink>
      <RouterLink to="/lobbies" class ="btn">Guest</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.btn-container {
  display: flex;
  flex-direction: row;
  gap: 20px;
}
.btn {
  background: #add8e6;
  padding: 6px 12px;
  border-radius: 6px;
  border: 2px solid #79b6c9;
  text-decoration: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
}
</style>