<script setup>
import { computed, ref, watch, useId } from 'vue'
import { Pencil, Trash2 } from 'lucide-vue-next'
import StarRating from '@/components/common/StarRating.vue'
import ReviewCard from './ReviewCard.vue'
import { useReviewsStore, MAX_COMMENT_LENGTH } from '@/stores/reviews'
import { useListsStore } from '@/stores/lists'
import { useToastStore } from '@/stores/toast'

/*
 * Sección "Tu reseña" del detalle.
 * - Sin reseña: muestra el formulario.
 * - Con reseña: la muestra con botones Editar / Eliminar.
 */
const props = defineProps({
  movie: { type: Object, required: true },
})

const reviews = useReviewsStore()
const lists = useListsStore()
const toast = useToastStore()

const ids = { heading: useId(), comment: useId(), error: useId() }

const existing = computed(() => reviews.getReview(props.movie.id))
const editing = ref(false)
const rating = ref(0)
const comment = ref('')
const formError = ref('')

function resetForm() {
  rating.value = existing.value?.rating ?? 0
  comment.value = existing.value?.comment ?? ''
  formError.value = ''
  editing.value = !existing.value
}

// Al cambiar de película (similares) se reinicia el formulario
watch(() => props.movie.id, resetForm, { immediate: true })

watch(rating, (value) => {
  if (value > 0) formError.value = ''
})

const remaining = computed(() => MAX_COMMENT_LENGTH - comment.value.length)

function save() {
  if (!rating.value) {
    formError.value = 'Elige una calificación de al menos media estrella.'
    return
  }

  const isNew = !existing.value
  reviews.saveReview(props.movie, { rating: rating.value, comment: comment.value })

  // Si la reseñas, es que ya la viste: se marca como vista
  if (lists.statusOf(props.movie.id) !== 'watched') {
    lists.add(props.movie, 'watched')
    toast.show('Reseña guardada. También la marcamos como Vista.')
  } else {
    toast.show(isNew ? 'Reseña guardada.' : 'Reseña actualizada.')
  }

  editing.value = false
}

function startEditing() {
  resetForm()
  editing.value = true
}

function cancel() {
  resetForm()
}

function remove() {
  if (!window.confirm('¿Eliminar tu reseña de esta película?')) return
  reviews.removeReview(props.movie.id)
  toast.show('Reseña eliminada.', { type: 'info' })
  resetForm()
}
</script>

<template>
  <section class="my-review" :aria-labelledby="ids.heading">
    <h2 :id="ids.heading">Tu reseña</h2>

    <!-- Reseña guardada -->
    <ReviewCard v-if="existing && !editing" :review="existing">
      <template #actions>
        <button type="button" class="btn" @click="startEditing">
          <Pencil :size="16" aria-hidden="true" /> Editar
        </button>
        <button type="button" class="btn btn--danger" @click="remove">
          <Trash2 :size="16" aria-hidden="true" /> Eliminar
        </button>
      </template>
    </ReviewCard>

    <!-- Formulario -->
    <form v-else class="my-review__form" novalidate @submit.prevent="save">
      <div class="my-review__field">
        <span class="my-review__label">Calificación</span>
        <div class="my-review__stars">
          <StarRating
            v-model="rating"
            label="Tu calificación"
            :aria-describedby="formError ? ids.error : undefined"
          />
          <span class="my-review__value">{{ rating ? `${rating} / 5` : 'Sin calificar' }}</span>
        </div>
        <p v-if="formError" :id="ids.error" class="my-review__error" role="alert">{{ formError }}</p>
      </div>

      <div class="my-review__field">
        <label :for="ids.comment" class="my-review__label">Comentario (opcional)</label>
        <textarea
          :id="ids.comment"
          v-model="comment"
          class="my-review__textarea"
          rows="4"
          :maxlength="MAX_COMMENT_LENGTH"
          placeholder="¿Qué te pareció? Evita spoilers para quien no la ha visto."
        />
        <span class="my-review__counter" :class="{ 'my-review__counter--low': remaining < 50 }">
          {{ remaining }} caracteres restantes
        </span>
      </div>

      <div class="my-review__actions">
        <button type="submit" class="btn btn--primary">
          {{ existing ? 'Guardar cambios' : 'Guardar reseña' }}
        </button>
        <button v-if="existing" type="button" class="btn" @click="cancel">Cancelar</button>
      </div>
    </form>
  </section>
</template>

<style scoped>
.my-review__form {
  display: grid;
  gap: var(--space-lg);
  max-width: 640px;
  padding: var(--space-lg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
}

.my-review__field {
  display: grid;
  gap: var(--space-sm);
}

.my-review__label {
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.my-review__stars {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-md);
}

.my-review__value {
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

.my-review__error {
  margin: 0;
  color: var(--color-danger);
  font-size: 0.85rem;
}

.my-review__textarea {
  width: 100%;
  padding: var(--space-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2);
  background: var(--color-bg);
  color: var(--color-text);
  font: inherit;
  resize: vertical;
}

.my-review__textarea:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgb(245 197 24 / 0.25);
  border-color: var(--color-accent);
}

.my-review__counter {
  justify-self: end;
  color: var(--color-text-muted);
  font-size: 0.8rem;
}

.my-review__counter--low {
  color: var(--color-danger);
}

.my-review__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}
</style>
