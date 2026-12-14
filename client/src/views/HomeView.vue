<script setup>
</script>

<template>
  <div class="main-container">
    <p>Sign in or sth</p>
    <div class="btn-container">
      <RouterLink to="/login" class="btn">Sign in</RouterLink>
      <RouterLink to="/lobbies" class ="btn">Guest</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.main-container {
  background: var(--bg-secondary);
  margin: 50px;
  padding: 50px;
  min-height: 65vh;
}
.btn-container {
  display: flex;
  flex-direction: row;
  gap: 20px;
}

</style>