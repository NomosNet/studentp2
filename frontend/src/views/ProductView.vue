<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import DiscountQr from '../components/DiscountQr.vue'
import SitePublicHeader from '../components/SitePublicHeader.vue'
import { getAdById } from '../services/adsService'

const route = useRoute()
const productId = computed(() => route.params.id)
const item = ref(null)
const loadError = ref('')
const loading = ref(true)

const endLabel = computed(() => {
  const value = item.value?.end_date
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('ru-RU')
})

async function loadProduct(id) {
  loading.value = true
  loadError.value = ''
  item.value = null
  try {
    item.value = await getAdById(id)
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Не удалось загрузить скидку'
  } finally {
    loading.value = false
  }
}

watch(productId, (id) => {
  void loadProduct(id)
}, { immediate: true })
</script>

<template>
  <div class="cat-page">
    <SitePublicHeader />

    <main class="cat-container offer-page">
      <RouterLink class="offer-back" :to="{ name: 'catalog' }">← В каталог</RouterLink>

      <p v-if="loading" class="cat-subtitle">Загрузка...</p>
      <p v-else-if="loadError" class="cat-subtitle">{{ loadError }}</p>

      <article v-else-if="item" class="offer-card">
        <div class="offer-copy">
          <p class="cat-counter">{{ item.partner_name || 'Партнёр' }}</p>
          <h1>{{ item.title }}</h1>
          <p class="offer-percent">-{{ item.discount_percent }}%</p>
          <p class="offer-desc">{{ item.description }}</p>
          <dl class="offer-meta">
            <div>
              <dt>Адрес</dt>
              <dd>{{ item.address }}</dd>
            </div>
            <div v-if="endLabel">
              <dt>Действует до</dt>
              <dd>{{ endLabel }}</dd>
            </div>
            <div v-if="item.categories?.length">
              <dt>Категории</dt>
              <dd>{{ item.categories.join(', ') }}</dd>
            </div>
          </dl>
          <a class="sp-btn offer-go" :href="item.url" target="_blank" rel="noopener noreferrer">Перейти на сайт</a>
        </div>
        <div class="offer-qr">
          <DiscountQr :url="item.url" :size="220" />
          <p>Отсканируйте, чтобы открыть сайт партнёра</p>
        </div>
      </article>
    </main>
  </div>
</template>
