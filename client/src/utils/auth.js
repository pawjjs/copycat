import { ref } from 'vue'

export const isLoggedIn = ref(
    localStorage.getItem('access_token') !== null
)