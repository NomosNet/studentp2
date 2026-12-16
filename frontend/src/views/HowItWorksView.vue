<script setup>
import { RouterLink } from 'vue-router'
import SitePublicHeader from '../components/SitePublicHeader.vue'

const timelineSteps = [
  {
    side: 'left',
    label: 'Шаг 01',
    tone: 'purple',
    title: 'Выбери нужный сервис',
    text: 'Открой каталог и найди подписку, связь, книги или проезд. Используй поиск, категории и фильтр «только бесплатные».',
    icon: 'search',
  },
  {
    side: 'right',
    label: 'Шаг 02',
    tone: 'blue',
    title: 'Подтверди статус студента',
    text: 'Условия у каждого сервиса свои: обычно хватает студенческого билета или почты вуза. На карточке есть ссылка на официальную страницу.',
    icon: 'cap',
  },
  {
    side: 'left',
    label: 'Шаг 03',
    tone: 'green',
    title: 'Получи скидку легально',
    text: 'Льгота оформляется у самого партнёра: подписка, тариф, карта или проезд. StudentPass не продаёт доступ через посредников.',
    icon: 'check',
  },
  {
    side: 'right',
    label: 'Шаг 04',
    tone: 'orange',
    title: 'Пользуйся, пока учишься',
    text: 'Срок задаёт партнёр. Пока предложение в каталоге активно, им можно пользоваться на условиях сервиса.',
    icon: 'download',
  },
]

const whyCards = [
  {
    title: 'Меньше повседневных трат',
    text: 'Подписки, связь, книги и проезд собраны в одном каталоге, чтобы не искать льготу на каждом сайте отдельно.',
    icon: 'bolt',
  },
  {
    title: 'Только российские сервисы',
    text: 'В каталоге предложения, которыми можно пользоваться из России: Яндекс, VK, МТС, Литрес и другие.',
    icon: 'trophy',
  },
  {
    title: 'Понятные условия',
    text: 'У каждой скидки есть описание и ссылка на страницу партнёра, где действует льготная цена.',
    icon: 'bubble',
  },
]

const faqTwo = [
  {
    q: 'Для кого работает StudentPass?',
    a: 'Для студентов вузов и колледжей России. Каталог можно смотреть без аккаунта.',
  },
  {
    q: 'Это законно?',
    a: 'Да. Мы показываем официальные страницы российских сервисов и студенческие льготы: подписки, тарифы связи, карты и проезд.',
  },
]

const faqGrid = [
  {
    q: 'Как подтвердить, что я студент?',
    a: 'Способ указывает сам сервис: студенческий билет, почта вуза или анкета на его сайте. StudentPass ведёт на эту страницу.',
  },
  {
    q: 'Как долго действуют скидки?',
    a: 'Пока предложение есть в каталоге и партнёр его не закрыл. Срок и продление написаны на странице сервиса.',
  },
  {
    q: 'Нужна ли регистрация, чтобы смотреть каталог?',
    a: 'Нет. Каталог открыт всем. Аккаунт нужен администратору и менеджерам компаний, которые ведут свои скидки.',
  },
  {
    q: 'Сколько стоит StudentPass?',
    a: 'Смотреть каталог бесплатно. Мы не берём плату со студента за переход на страницу партнёра.',
  },
]

const audience = [
  {
    label: 'Аудитория',
    value: '450 000+',
    sub: 'Студентов в сегменте. Это оценка рынка, а не число пользователей сайта.',
  },
  {
    label: 'Каталог',
    value: 'Сервисы РФ',
    sub: 'Подписки, связь, книги, карты и проезд — то, что можно открыть из каталога.',
  },
  {
    label: 'Доступ',
    value: '₽0',
    sub: 'Каталог открыт бесплатно, без подписки на StudentPass.',
  },
]
</script>

<template>
  <div class="how-page">
    <SitePublicHeader />

    <main class="how-main cat-container">
      <section class="how-hero">
        <p class="how-eyebrow">Инструкция</p>
        <h1 class="how-title">Как это работает</h1>
        <p class="how-lead">
          Получить студенческую скидку легально — проще, чем кажется. Вот 4 простых шага.
        </p>
      </section>

      <div class="how-timeline">
        <div class="how-timeline__line" aria-hidden="true" />
        <div
          v-for="step in timelineSteps"
          :key="step.label"
          class="how-step"
          :class="[`how-step--${step.side}`, `how-step--tone-${step.tone}`]"
        >
          <div class="how-step__icon" :class="`how-step__icon--${step.tone}`">
            <svg v-if="step.icon === 'search'" class="how-step__svg" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2" />
              <path d="M16 16l4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
            <svg v-else-if="step.icon === 'cap'" class="how-step__svg" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 4L4 8l8 4 8-4-8-4zM4 13v4l8 4 8-4v-4"
                stroke="currentColor"
                stroke-width="2"
                stroke-linejoin="round"
              />
            </svg>
            <svg v-else-if="step.icon === 'check'" class="how-step__svg" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 12l4 4 8-8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <svg v-else-if="step.icon === 'download'" class="how-step__svg" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 4v11m0 0l4-4m-4 4L8 11M4 19h16" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
          </div>
          <div class="how-step__card">
            <span class="how-step__badge">{{ step.label }}</span>
            <h2 class="how-step__title">{{ step.title }}</h2>
            <p class="how-step__text">{{ step.text }}</p>
          </div>
        </div>
      </div>

      <h2 class="how-section-title how-section-title--center">Зачем это нужно?</h2>

      <section class="how-why-grid">
        <article v-for="card in whyCards" :key="card.title" class="how-why-card">
          <div class="how-why-card__icon" aria-hidden="true">
            <svg v-if="card.icon === 'bolt'" viewBox="0 0 24 24" fill="none">
              <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
            </svg>
            <svg v-else-if="card.icon === 'trophy'" viewBox="0 0 24 24" fill="none">
              <path d="M6 4h12v3a4 4 0 01-4 4H10a4 4 0 01-4-4V4zM9 22h6M12 11v11" stroke="currentColor" stroke-width="2" />
              <path d="M4 4H2v2a4 4 0 004 4M20 4h2v2a4 4 0 01-4 4" stroke="currentColor" stroke-width="2" />
            </svg>
            <svg v-else viewBox="0 0 24 24" fill="none">
              <path d="M6 8h12v10H6V8zM9 8V6a3 3 0 013-3 3 3 0 013 3v2" stroke="currentColor" stroke-width="2" />
            </svg>
          </div>
          <h3>{{ card.title }}</h3>
          <p>{{ card.text }}</p>
        </article>
      </section>

      <h2 class="how-section-title how-section-title--center how-faq-title">Часто задаваемые вопросы</h2>

      <section class="how-faq-row">
        <article v-for="item in faqTwo" :key="item.q" class="how-faq-card">
          <h3>{{ item.q }}</h3>
          <p>{{ item.a }}</p>
        </article>
      </section>

      <section class="how-faq-grid">
        <article v-for="item in faqGrid" :key="item.q" class="how-faq-card">
          <h3>{{ item.q }}</h3>
          <p>{{ item.a }}</p>
        </article>
      </section>

      <section class="how-market">
        <h2 class="how-market__title">Кому это нужно</h2>
        <div class="how-market__row">
          <article v-for="cell in audience" :key="cell.label" class="how-market__cell">
            <span class="how-market__label">{{ cell.label }}</span>
            <strong>{{ cell.value }}</strong>
            <p>{{ cell.sub }}</p>
          </article>
        </div>
      </section>

      <section class="how-cta-wrap">
        <p class="how-cta-text">
          Готов сэкономить? Открой каталог и найди нужную скидку прямо сейчас.
        </p>
        <RouterLink class="how-cta-btn" :to="{ name: 'catalog' }">Открыть каталог →</RouterLink>
      </section>
    </main>
  </div>
</template>
