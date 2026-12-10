<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { Clapperboard, Home, Search, Bookmark, Menu, X } from 'lucide-vue-next'
import { APP_NAME } from '@/utils/constants'
import { useListsStore } from '@/stores/lists'

const links = [
  { to: { name: 'home' }, label: 'Inicio', icon: Home },
  { to: { name: 'search' }, label: 'Buscar', icon: Search },
  { to: { name: 'my-lists' }, label: 'Mis listas', icon: Bookmark },
]

const lists = useListsStore()

const isOpen = ref(false)
const route = useRoute()

// Cierra el menú móvil al navegar
watch(() => route.fullPath, () => {
  isOpen.value = false
})

/* Menú móvil: Escape o un clic fuera lo cierran (Escape devuelve el foco al botón) */
const headerRef = ref(null)
const toggleRef = ref(null)

function onKeydown(e) {
  if (e.key === 'Escape' && isOpen.value) {
    isOpen.value = false
    toggleRef.value?.focus()
  }
}

function onPointerDown(e) {
  if (isOpen.value && !headerRef.value?.contains(e.target)) isOpen.value = false
}

onMounted(() => {
  document.addEventListener('keydown', onKeydown)
  document.addEventListener('pointerdown', onPointerDown)
})
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  document.removeEventListener('pointerdown', onPointerDown)
})
</script>

<template>
  <header ref="headerRef" class="header">
    <div class="container header__inner">
      <RouterLink :to="{ name: 'home' }" class="brand">
        <Clapperboard :size="26" aria-hidden="true" />
        <span>{{ APP_NAME }}</span>
      </RouterLink>

      <button
        ref="toggleRef"
        type="button"
        class="menu-toggle"
        :aria-expanded="isOpen"
        aria-controls="main-nav"
        :aria-label="isOpen ? 'Cerrar menú' : 'Abrir menú'"
        @click="isOpen = !isOpen"
      >
        <X v-if="isOpen" :size="24" aria-hidden="true" />
        <Menu v-else :size="24" aria-hidden="true" />
      </button>

      <nav id="main-nav" class="nav" :class="{ 'nav--open': isOpen }" aria-label="Principal">
        <RouterLink v-for="link in links" :key="link.label" :to="link.to" class="nav__link">
          <component :is="link.icon" :size="18" aria-hidden="true" />
          {{ link.label }}
          <span
            v-if="link.label === 'Mis listas' && lists.toWatchCount"
            class="nav__badge"
            :aria-label="`${lists.toWatchCount} por ver`"
          >
            {{ lists.toWatchCount }}
          </span>
        </RouterLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 50;
  height: var(--header-height);
  background: color-mix(in srgb, var(--color-bg) 85%, transparent);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--color-border);
}

.header__inner {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.brand {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  font-family: var(--font-display);
  font-size: 1.75rem;
  letter-spacing: 0.04em;
  color: var(--color-accent);
}

.menu-toggle {
  display: grid;
  place-items: center;
  padding: var(--space-xs);
  background: none;
  border: none;
  color: var(--color-text);
}

/* Móvil: menú desplegable bajo el header */
.nav {
  position: absolute;
  top: var(--header-height);
  left: 0;
  right: 0;
  display: none;
  flex-direction: column;
  padding: var(--space-sm) var(--space-md) var(--space-md);
  background: var(--color-bg);
  border-bottom: 1px solid var(--color-border);
}

.nav--open {
  display: flex;
}

.nav__link {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-2);
  color: var(--color-text-muted);
  transition: color var(--transition-fast), background var(--transition-fast);
}

.nav__link:hover {
  color: var(--color-text);
  background: var(--color-surface);
}

.nav__badge {
  min-width: 20px;
  padding: 0 6px;
  border-radius: var(--radius-round);
  background: var(--color-accent);
  color: var(--color-accent-contrast);
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 20px;
  text-align: center;
}

.nav__link.router-link-exact-active {
  color: var(--color-accent);
}

/* Escritorio: menú en línea */
@media (min-width: 768px) {
  .menu-toggle {
    display: none;
  }

  .nav {
    position: static;
    display: flex;
    flex-direction: row;
    gap: var(--space-xs);
    padding: 0;
    background: none;
    border: none;
  }
}
</style>
