<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import DiscountQr from '../components/DiscountQr.vue'
import SitePublicHeader from '../components/SitePublicHeader.vue'
import { getCatalogCategories, getCatalogItems } from '../services/catalogService'
import { clickAd } from '../services/adsService'

const route = useRoute()
const router = useRouter()

const categories = ref(['Все'])

const search = ref('')
const sortBy = ref('По умолчанию')
const onlyFree = ref(false)
const activeCategory = ref('Все')
const items = ref([])
const loaded = ref(false)
const loadError = ref('')

const visibleItems = computed(() => {
  const q = search.value.trim().toLowerCase()

  let data = items.value.filter((item) => {
    const byCategory = activeCategory.value === 'Все' || item.category === activeCategory.value
    const byFree = !onlyFree.value || item.isFree
    const bySearch =
      q.length === 0 ||
      item.title.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.badges.some((tag) => tag.toLowerCase().includes(q))

    return byCategory && byFree && bySearch
  })

  if (sortBy.value === 'Сначала бесплатные') {
    data = [...data].sort((a, b) => Number(b.isFree) - Number(a.isFree))
  }

  if (sortBy.value === 'По алфавиту') {
    data = [...data].sort((a, b) => a.title.localeCompare(b.title, 'ru'))
  }

  return data
})

const freeCount = computed(() => visibleItems.value.filter((item) => item.isFree).length)

function discountWord(count) {
  const n = Math.abs(Number(count)) || 0
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return 'скидка'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'скидки'
  return 'скидок'
}

function freeWord(count) {
  const n = Math.abs(Number(count)) || 0
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return 'бесплатная'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'бесплатные'
  return 'бесплатных'
}

const qrOffer = ref(null)

function hasPartnerUrl(item) {
  return /^https?:\/\//i.test(String(item?.url || '').trim())
}

function openQr(item) {
  qrOffer.value = item
  const id = Number(item?.id)
  if (!Number.isFinite(id)) return
  clickAd(id).catch(() => {})
}

function closeQr() {
  qrOffer.value = null
}

function onKeydown(event) {
  if (event.key === 'Escape') closeQr()
}

function syncCategory() {
  const requested = String(route.query.category || '').trim()
  if (!requested) {
    activeCategory.value = 'Все'
    return
  }
  if (categories.value.includes(requested)) activeCategory.value = requested
}

function selectCategory(category) {
  const query = { ...route.query }
  if (!category || category === 'Все') delete query.category
  else query.category = category
  router.replace({ query })
}

watch(() => [route.query.category, categories.value.join('|')], syncCategory)

watch(qrOffer, (offer) => {
  document.body.style.overflow = offer ? 'hidden' : ''
})

onMounted(async () => {
  try {
    const [catalogItems, apiCategories] = await Promise.all([
      getCatalogItems({ limit: 100 }),
      getCatalogCategories(),
    ])
    items.value = catalogItems
    const used = new Set(catalogItems.map((item) => item.category))
    categories.value = ['Все', ...apiCategories.filter((name) => used.has(name))]
    syncCategory()
  } catch {
    loadError.value = 'Скидки пока не загрузились.'
  } finally {
    loaded.value = true
  }
})

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})
</script>

<template>
  <div class="cat-page">
    <SitePublicHeader />

    <main class="cat-container cat-main">
      <span v-if="loaded && !loadError" class="cat-counter">{{ items.length }} {{ discountWord(items.length) }} в каталоге</span>
      <h1>Каталог скидок</h1>
      <p class="cat-subtitle">Студенческие скидки на российские сервисы, учёбу, связь и отдых</p>

      <p v-if="!loaded" class="cat-status">Загрузка скидок...</p>
      <p v-else-if="loadError" class="cat-status">{{ loadError }}</p>

      <template v-else>
      <section class="cat-filters">
        <input
          v-model="search"
          class="cat-input"
          type="search"
          placeholder="Поиск по названию, категории..."
          aria-label="Поиск по названию и категории"
        />

        <select v-model="sortBy" class="cat-select" aria-label="Сортировка">
          <option>По умолчанию</option>
          <option>Сначала бесплатные</option>
          <option>По алфавиту</option>
        </select>

        <button class="cat-toggle" :class="{ 'is-active': onlyFree }" @click="onlyFree = !onlyFree">
          Только бесплатные
        </button>
      </section>

      <div class="cat-chip-row">
        <button
          v-for="category in categories"
          :key="category"
          class="cat-chip"
          :class="{ 'is-active': activeCategory === category }"
          @click="selectCategory(category)"
        >
          {{ category }}
        </button>
      </div>

      <p class="cat-found">Найдено: {{ visibleItems.length }} {{ discountWord(visibleItems.length) }} · <span>{{ freeCount }} {{ freeWord(freeCount) }}</span></p>
      <p v-if="!visibleItems.length" class="cat-status">Ничего не нашлось. Измените поиск или категорию.</p>

      <section v-else class="cat-grid">
        <article
          v-for="item in visibleItems"
          :key="item.id"
          class="cat-card"
          :class="`cat-card--${item.accent}`"
        >
          <div class="cat-card-top">
            <div>
              <h3>{{ item.title }}</h3>
              <p>{{ item.category }}</p>
            </div>
            <span>{{ item.tag }}</span>
          </div>

          <p class="cat-card-desc">{{ item.description }}</p>

          <div class="cat-tags">
            <span v-for="tag in item.badges" :key="tag">{{ tag }}</span>
          </div>

          <div class="cat-price-row">
            <div>
              <small>{{ item.oldPrice }}</small>
              <strong>{{ item.price }}</strong>
            </div>
            <em v-if="item.discount">{{ item.discount }}</em>
          </div>
          <div class="cat-actions">
            <button
              v-if="hasPartnerUrl(item)"
              type="button"
              class="cat-qr-btn"
              aria-label="Показать QR-код"
              @click="openQr(item)"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M3 3h8v8H3V3zm2 2v4h4V5H5zm8-2h8v8h-8V3zm2 2v4h4V5h-4zM3 13h8v8H3v-8zm2 2v4h4v-4H5zm10-2h2v2h-2v-2zm4 0h2v2h-2v-2zm-4 4h2v2h-2v-2zm2 2h2v2h-2v-2zm2-2h2v4h-2v-4zm0 6h2v2h-2v-2z"
                />
              </svg>
            </button>
            <RouterLink :to="`/product/${item.id}`">Получить</RouterLink>
          </div>
        </article>
      </section>
      </template>
    </main>

    <Teleport to="body">
      <div
        v-if="qrOffer"
        class="cat-qr-overlay"
        role="presentation"
        @click.self="closeQr"
      >
        <div
          class="cat-qr-modal"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="`cat-qr-title-${qrOffer.id}`"
        >
          <button type="button" class="cat-qr-close" aria-label="Закрыть" @click="closeQr">
            ×
          </button>
          <h2 :id="`cat-qr-title-${qrOffer.id}`">{{ qrOffer.title }}</h2>
          <DiscountQr :url="qrOffer.url" :size="220" />
          <p>Отсканируйте, чтобы открыть сайт партнёра</p>
        </div>
      </div>
    </Teleport>

  </div>
</template>
