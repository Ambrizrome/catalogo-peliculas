<template>
  <div class="skeleton-card" aria-hidden="true">
    <div class="skeleton skeleton-card__poster" />
    <div class="skeleton skeleton-card__line" />
    <div class="skeleton skeleton-card__line skeleton-card__line--short" />
  </div>
</template>

<style scoped>
.skeleton-card {
  display: grid;
  gap: var(--space-sm);
}

.skeleton-card__poster {
  aspect-ratio: 2 / 3;
  border-radius: var(--radius-card);
}

.skeleton-card__line {
  height: 0.9rem;
}

.skeleton-card__line--short {
  width: 45%;
}
</style>
