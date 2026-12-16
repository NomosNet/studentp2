<script setup>
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useManagerCompany } from '../composables/useManagerCompany'
import { useSession } from '../composables/useSession'

const router = useRouter()
const route = useRoute()
const { user, logout } = useSession()
const { companies, selectedPartnerId, isManager, loadCompanies } = useManagerCompany()
const menuOpen = ref(false)

const displayName = computed(() => user.value?.displayName || 'Компания')

const initials = computed(() => {
  const name = String(displayName.value || '').trim()
  if (!name) return 'SP'
  if (name.includes('@')) return name.slice(0, 2).toUpperCase()
  const parts = name.split(/\s+/).filter(Boolean)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
})

const links = [
  { name: 'manager-discounts', label: 'Мои скидки', exact: true },
  { name: 'manager-statistics', label: 'Статистика', exact: true },
  { name: 'manager-discount-create', label: 'Создать скидку', exact: true },
]

function closeMenu() {
  menuOpen.value = false
}

function toggleMenu() {
  menuOpen.value = !menuOpen.value
}

function onKeydown(event) {
  if (event.key === 'Escape') closeMenu()
}

function onCompanyChange(event) {
  const value = event.target.value
  selectedPartnerId.value = value === '' ? null : Number(value)
}

async function handleLogout() {
  closeMenu()
  await logout()
  router.push({ name: 'home' })
}

watch(
  () => route.fullPath,
  () => closeMenu(),
)

watch(menuOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  void loadCompanies()
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})
</script>

<template>
  <div class="admin-layout">
    <header class="site-header" :class="{ 'is-open': menuOpen }">
      <div class="site-header__inner">
        <RouterLink :to="{ name: 'home' }" class="site-header__logo" @click="closeMenu">
          <span class="site-header__logo-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <rect x="5" y="6.5" width="14" height="11" rx="2.6" stroke="currentColor" stroke-width="1.8" />
              <circle cx="8.7" cy="12" r="1.15" fill="currentColor" />
              <path
                d="M11.6 10.15h5.1M11.6 13.85h3.4"
                stroke="currentColor"
                stroke-width="1.7"
                stroke-linecap="round"
              />
            </svg>
          </span>
          <span class="site-header__logo-text">Student<span>Pass</span></span>
        </RouterLink>

        <nav class="site-header__nav" aria-label="Меню менеджера">
          <RouterLink
            v-for="link in links"
            :key="link.name"
            :to="{ name: link.name }"
            exact-active-class="is-active"
            :active-class="link.exact ? '' : 'is-active'"
          >
            {{ link.label }}
          </RouterLink>
        </nav>

        <div class="site-header__end">
          <div class="site-header__auth-desktop">
            <div class="auth-header-actions auth-header-actions--logged">
              <label v-if="isManager" class="admin-company-switch">
                <span>Компания</span>
                <select :value="selectedPartnerId ?? ''" :disabled="!companies.length" @change="onCompanyChange">
                  <option v-if="!companies.length" value="">Нет компаний</option>
                  <option v-for="company in companies" :key="company.id" :value="company.id">
                    {{ company.company_name }}
                  </option>
                </select>
              </label>
              <span class="auth-header-user" :title="user?.email">
                <span class="auth-header-avatar" aria-hidden="true">{{ initials }}</span>
                <span class="auth-header-email">{{ displayName }}</span>
              </span>
              <button type="button" class="auth-header-btn auth-header-btn--ghost" @click="handleLogout">
                Выйти
              </button>
            </div>
          </div>
          <button
            type="button"
            class="site-header__burger"
            :class="{ 'is-open': menuOpen }"
            :aria-expanded="menuOpen"
            aria-controls="manager-header-panel"
            :aria-label="menuOpen ? 'Закрыть меню' : 'Открыть меню'"
            @click="toggleMenu"
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      <div
        id="manager-header-panel"
        class="site-header__panel"
        :inert="!menuOpen"
        :aria-hidden="menuOpen ? undefined : 'true'"
      >
        <div class="site-header__panel-inner">
          <nav class="site-header__mobile-nav" aria-label="Мобильное меню менеджера">
            <RouterLink
              v-for="link in links"
              :key="`mobile-${link.name}`"
              :to="{ name: link.name }"
              exact-active-class="is-active"
              :active-class="link.exact ? '' : 'is-active'"
              @click="closeMenu"
            >
              {{ link.label }}
            </RouterLink>
          </nav>
          <div class="site-header__auth-mobile">
            <div class="auth-header-actions auth-header-actions--logged">
              <label v-if="isManager" class="admin-company-switch">
                <span>Компания</span>
                <select :value="selectedPartnerId ?? ''" :disabled="!companies.length" @change="onCompanyChange">
                  <option v-if="!companies.length" value="">Нет компаний</option>
                  <option v-for="company in companies" :key="`m-${company.id}`" :value="company.id">
                    {{ company.company_name }}
                  </option>
                </select>
              </label>
              <span class="auth-header-user">
                <span class="auth-header-avatar" aria-hidden="true">{{ initials }}</span>
                <span class="auth-header-email">{{ displayName }}</span>
              </span>
              <button type="button" class="auth-header-btn auth-header-btn--ghost" @click="handleLogout">
                Выйти
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
    <button
      v-if="menuOpen"
      type="button"
      class="site-header__backdrop"
      aria-label="Закрыть меню"
      @click="closeMenu"
    />
    <main class="admin-body">
      <RouterView />
    </main>
  </div>
</template>
