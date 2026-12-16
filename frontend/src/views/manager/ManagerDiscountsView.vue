<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import DiscountQr from '../../components/DiscountQr.vue'
import { useManagerDiscounts } from '../../composables/useManagerDiscounts'

const { items: managerDiscounts, deleteDiscount, load, isManager, selectedPartnerId, loading, loadError } = useManagerDiscounts()
const actionError = ref('')

void load()

async function handleDelete(card) {
  if (!window.confirm(`Удалить скидку «${card.title}»?`)) return
  actionError.value = ''
  try {
    await deleteDiscount(card.id)
  } catch (error) {
    actionError.value = error instanceof Error ? error.message : 'Не удалось удалить скидку'
  }
}
</script>

<template>
  <div class="admin-page admin-container">
    <header class="admin-page-head admin-page-head--row">
      <div class="admin-page-title">
        <span class="admin-page-icon admin-page-icon--blue" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M4 8.5h10.5l5.5 3.5-5.5 3.5H4V8.5z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
            <circle cx="8" cy="12" r="1.1" fill="currentColor" />
          </svg>
        </span>
        <div>
          <h1>Мои скидки</h1>
          <p>Управление предложениями вашей компании</p>
        </div>
      </div>
      <RouterLink :to="{ name: 'manager-discount-create' }" class="admin-btn admin-btn--primary">
        + Создать скидку
      </RouterLink>
    </header>

    <p v-if="loading" class="admin-empty">Загрузка...</p>
    <p v-else-if="loadError" class="admin-empty">{{ loadError }}</p>
    <p v-else-if="isManager && !selectedPartnerId" class="admin-empty">
      Нет закреплённых компаний. Попросите администратора назначить компанию.
    </p>
    <p v-else-if="!managerDiscounts.length" class="admin-empty">Скидок пока нет.</p>

    <template v-else>
      <p v-if="actionError" class="admin-empty">{{ actionError }}</p>
      <section class="mgr-discount-grid">
        <article v-for="card in managerDiscounts" :key="card.id" class="mgr-discount-card">
          <div class="mgr-discount-card__top">
            <DiscountQr :url="card.linkUrl" :size="96" />
            <div class="mgr-discount-tools">
              <RouterLink
                :to="{ name: 'manager-discount-edit', params: { id: card.id } }"
                class="admin-icon-btn"
                aria-label="Редактировать"
              >
                ✎
              </RouterLink>
              <button
                type="button"
                class="admin-icon-btn admin-icon-btn--danger"
                aria-label="Удалить"
                @click="handleDelete(card)"
              >
                🗑
              </button>
            </div>
          </div>
          <h2>{{ card.title }}</h2>
          <p class="mgr-discount-desc">{{ card.description }}</p>
          <div class="mgr-discount-tags">
            <span class="mgr-tag mgr-tag--percent">{{ card.percent }}</span>
            <span class="mgr-tag mgr-tag--cat">{{ card.category }}</span>
          </div>
          <a
            v-if="card.linkUrl"
            class="mgr-discount-link"
            :href="card.linkUrl"
            target="_blank"
            rel="noopener noreferrer"
          >{{ card.linkUrl }}</a>
          <div class="mgr-discount-stats">
            <span>Клики: {{ card.clicks }}</span>
          </div>
        </article>
      </section>
    </template>
  </div>
</template>
