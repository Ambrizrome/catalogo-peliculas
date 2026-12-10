<script setup>
import { computed } from 'vue'

/* Short facts list of a movie: director(s), original language and countries. */
const props = defineProps({
  movie: { type: Object, required: true },
})

const directors = computed(() =>
  (props.movie.credits?.crew ?? []).filter((p) => p.job === 'Director').map((p) => p.name),
)

const languageNames = new Intl.DisplayNames(['es'], { type: 'language' })
const originalLanguage = computed(() => {
  const code = props.movie.original_language
  if (!code) return null
  try {
    const name = languageNames.of(code)
    return name.charAt(0).toUpperCase() + name.slice(1)
  } catch {
    return code.toUpperCase()
  }
})

const countries = computed(() => (props.movie.production_countries ?? []).map((c) => c.name).join(', '))
</script>

<template>
  <dl class="facts">
    <div v-if="directors.length">
      <dt>Dirección</dt>
      <dd>{{ directors.join(', ') }}</dd>
    </div>
    <div v-if="originalLanguage">
      <dt>Idioma original</dt>
      <dd>{{ originalLanguage }}</dd>
    </div>
    <div v-if="countries">
      <dt>País</dt>
      <dd>{{ countries }}</dd>
    </div>
  </dl>
</template>

<style scoped>
.facts {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-md) var(--space-xl);
  margin: var(--space-lg) 0 0;
}

.facts dt {
  color: var(--color-text-muted);
  font-size: 0.8rem;
}

.facts dd {
  margin: 0;
  font-weight: 500;
}
</style>
