import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import SignInView from '../views/SignInView.vue'
import RegisterView from '../views/RegisterView.vue'
import LobbiesView from '../views/LobbiesView.vue'
import LobbyView from '../views/LobbyView.vue'

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/',
            component: HomeView
        },
        {
            path: '/login',
            component: SignInView,
            meta: {
                guestsOnly: true
            },
        },
        {
            path: '/register',
            component: RegisterView,
            meta: {
                guestsOnly: true
            },
        },
        {
            path: '/lobbies',
            component: LobbiesView
        },
        {
            path: '/lobbies/:id',
            name: 'lobby',
            component: LobbyView
        }
    ]
})

router.beforeEach((to) => {
    const token = localStorage.getItem('access_token')

    if (to.meta.guestsOnly && token) {
        return '/lobbies'
    }
})

export default router
