<script setup>
import { onMounted, ref } from 'vue'
import SitePublicHeader from '../components/SitePublicHeader.vue'
import { useAuthModal } from '../composables/useAuthModal'
import { getCatalogItems } from '../services/catalogService'
import homeHeroImg from '../assets/home-hero.jpg'
import homeWhyImg from '../assets/home-why.jpg'

const { openRegister } = useAuthModal()
const popular = ref([])
const popularLoaded = ref(false)
const popularError = ref('')

const problemCards = [
  {
    title: 'Студенты переплачивают',
    text: 'Кафе, кино, такси, подписки - все дорого. Стипендия в РФ 3 801 ₽, а расходы студента - 15-20 тыс/мес.',
  },
  {
    title: 'Скидки сложно получить',
    text: 'Многие сервисы требуют зарубежные email или верификацию, которую не пройти из России.',
  },
  {
    title: 'Информация разрознена',
    text: 'Часы поиска скидок по сайтам, Telegram-чатам и форумам. Единого места для всех предложений нет.',
  },
]

const benefits = [
  { title: 'Единый каталог', text: 'Все студенческие скидки в одном месте. Фильтрация по категориям и типу ПО.' },
  { title: 'Только легальные скидки', text: 'Мы работаем только с официальными партнерскими программами.' },
  { title: 'Быстрая верификация', text: 'Помогаем пройти верификацию для зарубежных сервисов с учетом российских реалий.' },
  { title: 'Безопасно и надежно', text: 'Только проверенные источники и официальные каналы получения лицензий.' },
]

onMounted(async () => {
  try {
    popular.value = await getCatalogItems({ limit: 6 })
  } catch {
    popularError.value = 'Скидки пока не загрузились.'
  } finally {
    popularLoaded.value = true
  }
})
</script>

<template>
  <div class="sp-page">
    <section class="sp-shell">
      <SitePublicHeader />

      <section class="sp-hero sp-container">
        <div>
          <span class="sp-badge">Новый сезон скидок 2025-2026</span>
          <h1>
            StudentPass — единая платформа, где студенты находят легальные скидки до
            100% на Яндекс, VK, МТС, Литрес и десятки других российских сервисов.
          </h1>
          <div class="sp-actions">
            <button type="button" class="sp-btn" @click="openRegister">Регистрация</button>
            <RouterLink class="sp-btn sp-btn--ghost" :to="{ name: 'how' }">Как это работает</RouterLink>
          </div>
          <p class="sp-students">450 000+ студентов могут воспользоваться</p>
        </div>
        <div class="sp-hero-visual">
          <img :src="homeHeroImg" alt="Студенты работают за ноутбуками в коворкинге" />
        </div>
      </section>

      <section class="sp-stats sp-container">
        <article><strong>450K+</strong><span>Студентов в сегменте</span></article>
        <article><strong>16+</strong><span>Партнерских сервисов</span></article>
        <article><strong>до 100%</strong><span>Размер скидки</span></article>
        <article><strong>₽0</strong><span>Стоимость доступа</span></article>
      </section>
    </section>

    <section class="sp-section sp-container">
      <p class="sp-section-tag">Проблема</p>
      <h2>Студенческая жизнь стоит дорого</h2>
      <p class="sp-muted sp-center">
        От кафе до подписок, от такси до учебных материалов — все требует денег.
        StudentPass помогает экономить.
      </p>
      <div class="sp-problems">
        <article v-for="card in problemCards" :key="card.title" class="sp-problem-card">
          <h3>{{ card.title }}</h3>
          <p>{{ card.text }}</p>
        </article>
      </div>
    </section>

    <section class="sp-section sp-container">
      <div class="sp-catalog-head">
        <div>
          <p class="sp-section-tag">Каталог</p>
          <h2>Популярные скидки</h2>
        </div>
        <RouterLink :to="{ name: 'catalog' }">Смотреть все</RouterLink>
      </div>
      <p v-if="!popularLoaded" class="sp-muted">Загрузка скидок...</p>
      <p v-else-if="popularError" class="sp-muted">{{ popularError }}</p>
      <p v-else-if="!popular.length" class="sp-muted">В каталоге пока нет скидок.</p>
      <div v-else class="sp-catalog-grid">
        <article v-for="item in popular" :key="item.id" class="sp-product-card">
          <div class="sp-product-top">
            <h3>{{ item.title }}</h3>
            <span>{{ item.tag }}</span>
          </div>
          <p class="sp-product-desc">{{ item.description }}</p>
          <div class="sp-product-bottom">
            <div>
              <small>{{ item.category }}</small>
              <strong>{{ item.discount }}</strong>
            </div>
            <RouterLink :to="{ name: 'product', params: { id: item.id } }">Получить</RouterLink>
          </div>
        </article>
      </div>
    </section>

    <section class="sp-section sp-container sp-why">
      <div class="sp-why-image">
        <img :src="homeWhyImg" alt="Студенты вместе работают над проектом" />
      </div>
      <div>
        <p class="sp-section-tag">Почему мы</p>
        <h2>Решение всех проблем в одном месте</h2>
        <div class="sp-benefits">
          <article v-for="item in benefits" :key="item.title" class="sp-benefit-card">
            <h3>{{ item.title }}</h3>
            <p>{{ item.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="sp-section sp-container">
      <div class="sp-cta">
        <h2>Начни экономить прямо сейчас</h2>
        <p>Воспользуйся скидками на профессиональный ПО и AI-инструменты, пока ты студент.</p>
        <RouterLink class="sp-btn" :to="{ name: 'catalog' }">Открыть каталог скидок</RouterLink>
      </div>
    </section>

  </div>
</template>
