<script setup>
import { RouterLink } from 'vue-router'

const categories = ['Развлечения', 'Книги', 'Образование', 'Связь', 'Финансы', 'Транспорт']
</script>

<template>
  <footer class="sp-footer">
    <div class="sp-container sp-footer-grid">
      <div>
        <div class="sp-logo">StudentPass</div>
        <p class="sp-muted">
          Каталог студенческих скидок на подписки, связь, книги и проезд.
        </p>
      </div>
      <div>
        <h4>Навигация</h4>
        <RouterLink :to="{ name: 'home' }">Главная</RouterLink>
        <RouterLink :to="{ name: 'catalog' }">Каталог скидок</RouterLink>
        <RouterLink :to="{ name: 'how' }">Как это работает</RouterLink>
      </div>
      <div>
        <h4>Категории</h4>
        <RouterLink
          v-for="category in categories"
          :key="category"
          :to="{ name: 'catalog', query: { category } }"
          custom
          v-slot="{ href, navigate }"
        >
          <a :href="href" @click="navigate">{{ category }}</a>
        </RouterLink>
      </div>
      <div>
        <h4>Документы</h4>
        <RouterLink :to="{ name: 'privacy' }">Политика обработки ПДн</RouterLink>
        <RouterLink :to="{ name: 'cookies' }">Политика cookies</RouterLink>
        <RouterLink :to="{ name: 'terms' }">Пользовательское соглашение</RouterLink>
      </div>
    </div>
  </footer>
</template>
