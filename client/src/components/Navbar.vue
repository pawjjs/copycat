<script setup>

</script>

<template>
  <nav class="navbar">
    <RouterLink to="/" class="app-name">
      <h1>KALAMBURY</h1>
    </RouterLink>
    <div class="router-links">
      <RouterLink to="/lobbies">Lobbies</RouterLink>
      <RouterLink to="/login">Sign in</RouterLink>
    </div>
  </nav>
</template>

<style scoped>
.navbar {
  background: var(--detail);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 25px;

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