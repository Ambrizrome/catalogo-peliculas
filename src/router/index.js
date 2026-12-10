import { createRouter, createWebHistory } from 'vue-router'
import { APP_NAME } from '@/utils/constants'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
    meta: { title: 'Inicio' },
  },
  {
    path: '/search',
    name: 'search',
    component: () => import('@/views/SearchView.vue'),
    meta: { title: 'Buscar' },
  },
  {
    path: '/movie/:id(\\d+)',
    name: 'movie',
    component: () => import('@/views/MovieDetailView.vue'),
    props: (route) => ({ id: Number(route.params.id) }),
    meta: { title: 'Detalle' },
  },
  {
    path: '/my-lists',
    name: 'my-lists',
    component: () => import('@/views/MyListsView.vue'),
    meta: { title: 'Mis listas' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: 'No encontrado' },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    // Cambiar solo los filtros de búsqueda (query) no debe mandar al inicio
    if (to.name === from.name && to.name === 'search') return false
    return { top: 0 }
  },
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · ${APP_NAME}` : APP_NAME
})

export default router
