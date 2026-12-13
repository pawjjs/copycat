import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import SignInView from '../views/SignInView.vue'
import RegisterView from '../views/RegisterView.vue'
import LobbiesView from '../views/LobbiesView.vue'
import LobbyView from '../views/LobbyView.vue'

const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: '/', component: HomeView },
        { path: '/login', component: SignInView },
        { path: '/register', component: RegisterView },
        { path: '/lobbies', component: LobbiesView },
        { path: '/lobbies/:id', name: 'lobby', component: LobbyView }
    ]
})

export default router
