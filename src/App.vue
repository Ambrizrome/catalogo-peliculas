<script setup>
import AppHeader from '@/components/common/AppHeader.vue'
import AppFooter from '@/components/common/AppFooter.vue'
import ToastHost from '@/components/common/ToastHost.vue'
</script>

<template>
  <a href="#main" class="skip-link">Saltar al contenido</a>
  <AppHeader />
  <main id="main" class="main">
    <!-- KeepAlive conserva los resultados y el scroll de la búsqueda al volver del detalle -->
    <RouterView v-slot="{ Component }">
      <KeepAlive include="SearchView">
        <component :is="Component" />
      </KeepAlive>
    </RouterView>
  </main>
  <AppFooter />
  <ToastHost />
</template>

<style scoped>
.main {
  min-height: calc(100vh - var(--header-height));
  padding-block: var(--space-lg);
}

.skip-link {
  position: absolute;
  left: var(--space-md);
  top: -100px;
  z-index: 100;
  padding: var(--space-sm) var(--space-md);
  background: var(--color-accent);
  color: var(--color-accent-contrast);
  border-radius: var(--radius-2);
}

.skip-link:focus {
  top: var(--space-sm);
}
</style>
