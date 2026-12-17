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
  background: rgba(255, 255, 255, 0.8);
  border-radius: 10px;
  margin: 50px 100px 50px 100px;
  padding: 20px 20px 20px 40px;
  min-height: 70vh;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
.btn-container {
  display: flex;
  flex-direction: row;
  gap: 20px;
}

</style>