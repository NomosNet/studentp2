<script setup>
import { RouterLink } from 'vue-router'
import SitePublicHeader from '../components/SitePublicHeader.vue'
</script>

<template>
  <div class="sp-page">
    <SitePublicHeader />
    <section class="sp-section sp-container not-found">
      <p class="sp-section-tag">404</p>
      <h1>Страница не найдена</h1>
      <p class="sp-muted">Такого адреса на StudentPass нет. Проверьте ссылку или вернитесь на главную.</p>
      <RouterLink class="sp-btn" :to="{ name: 'home' }">На главную</RouterLink>
    </section>
  </div>
</template>
