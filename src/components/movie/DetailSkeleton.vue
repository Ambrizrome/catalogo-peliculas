<script setup>
/* Loading placeholder for the movie detail page, with the same layout as MovieDetailHero. */
</script>

<template>
  <div class="container detail-skeleton" aria-busy="true">
    <div class="detail-skeleton__hero">
      <div class="skeleton detail-skeleton__poster" />
      <div class="detail-skeleton__info">
        <div class="skeleton detail-skeleton__title" />
        <div class="skeleton detail-skeleton__line detail-skeleton__line--40" />
        <div class="skeleton detail-skeleton__line detail-skeleton__line--90" />
        <div class="skeleton detail-skeleton__line detail-skeleton__line--85" />
        <div class="skeleton detail-skeleton__line detail-skeleton__line--60" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.detail-skeleton {
  /* Same offset as the detail page: compensates the top padding of <main> */
  margin-top: calc(var(--space-lg) * -1);
}

.detail-skeleton__hero {
  display: grid;
  gap: var(--space-lg);
  padding-block: var(--space-xl);
}

.detail-skeleton__poster {
  width: min(220px, 55vw);
  aspect-ratio: 2 / 3;
  border-radius: var(--radius-card);
}

.detail-skeleton__info {
  display: grid;
  align-content: end;
  gap: var(--space-md);
}

.detail-skeleton__title {
  height: 3rem;
  width: 70%;
}

.detail-skeleton__line {
  height: 1rem;
}

.detail-skeleton__line--40 { width: 40%; }
.detail-skeleton__line--60 { width: 60%; }
.detail-skeleton__line--85 { width: 85%; }
.detail-skeleton__line--90 { width: 90%; }

@media (min-width: 768px) {
  .detail-skeleton__hero {
    grid-template-columns: 260px 1fr;
    align-items: end;
    gap: var(--space-xl);
    padding-block: calc(var(--space-xl) * 2) var(--space-xl);
  }

  .detail-skeleton__poster {
    width: 100%;
  }
}
</style>
