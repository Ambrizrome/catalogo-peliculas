<script setup>
import { computed, useId } from 'vue'
import { User } from 'lucide-vue-next'
import { imageUrl } from '@/utils/formatters'

const props = defineProps({
  cast: { type: Array, default: () => [] },
  limit: { type: Number, default: 12 },
})

const headingId = useId()
const mainCast = computed(() => [...props.cast].sort((a, b) => a.order - b.order).slice(0, props.limit))
</script>

<template>
  <section class="cast" :aria-labelledby="headingId">
    <h2 :id="headingId">Reparto principal</h2>

    <p v-if="!mainCast.length" class="cast__empty">No hay información del reparto.</p>

    <ul v-else class="cast__list">
      <li v-for="person in mainCast" :key="person.credit_id" class="cast__item">
        <div class="cast__photo">
          <img
            v-if="person.profile_path"
            :src="imageUrl(person.profile_path, 'w185')"
            :alt="person.name"
            loading="lazy"
          />
          <User v-else :size="32" aria-hidden="true" />
        </div>
        <p class="cast__name">{{ person.name }}</p>
        <p v-if="person.character" class="cast__character">{{ person.character }}</p>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.cast__list {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 120px;
  gap: var(--space-md);
  margin: 0;
  padding: 0 0 var(--space-sm);
  list-style: none;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: thin;
  scrollbar-color: var(--color-border) transparent;
}

.cast__item {
  scroll-snap-align: start;
  text-align: center;
}

.cast__photo {
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  margin-bottom: var(--space-sm);
  overflow: hidden;
  border-radius: var(--radius-round);
  background: var(--color-surface);
  color: var(--color-text-muted);
}

.cast__photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cast__name {
  margin: 0;
  font-size: 0.9rem;
  font-weight: 500;
  line-height: 1.3;
}

.cast__character {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.8rem;
  line-height: 1.3;
}

.cast__empty {
  color: var(--color-text-muted);
}
</style>
