<template>
  <section class="container not-found">
    <p class="not-found__code">404</p>
    <h1>Esta escena no existe</h1>
    <p>La página que buscas no está en nuestra cartelera.</p>
    <RouterLink :to="{ name: 'home' }" class="btn btn--primary">Volver al inicio</RouterLink>
  </section>
</template>

<style scoped>
.not-found {
  display: grid;
  justify-items: center;
  text-align: center;
  padding-block: var(--space-xl);
}

.not-found__code {
  font-family: var(--font-display);
  font-size: clamp(5rem, 20vw, 9rem);
  line-height: 1;
  color: var(--color-accent);
  margin: 0;
}
</style>
