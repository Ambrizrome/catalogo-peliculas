<script setup>
const year = new Date().getFullYear()
</script>

<template>
  <footer class="footer">
    <div class="container footer__inner">
      <p>
        Datos e imágenes proporcionados por
        <a href="https://www.themoviedb.org/" target="_blank" rel="noopener">TMDB</a>.
        Este producto usa la API de TMDB pero no está respaldado ni certificado por TMDB.
      </p>
      <p>© {{ year }} · Proyecto Frontend II · CESUN</p>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  border-top: 1px solid var(--color-border);
  padding-block: var(--space-lg);
  color: var(--color-text-muted);
  font-size: 0.85rem;
}

.footer a {
  color: var(--color-accent);
}

.footer__inner p:last-child {
  margin: 0;
}
</style>
