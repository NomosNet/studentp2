<script setup>
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useSession } from '../composables/useSession'

const router = useRouter()
const route = useRoute()
const { user, logout } = useSession()
const menuOpen = ref(false)

const displayName = computed(() => user.value?.displayName || 'Администратор')

const initials = computed(() => {
  const name = String(displayName.value || '').trim()
  if (!name) return 'SP'
  if (name.includes('@')) return name.slice(0, 2).toUpperCase()
  const parts = name.split(/\s+/).filter(Boolean)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
})

const links = [
  { name: 'admin-dashboard', label: 'Панель', exact: true },
  { name: 'admin-applications', label: 'Заявки', exact: false },
  { name: 'admin-users', label: 'Пользователи', exact: false },
  { name: 'admin-managers', label: 'Менеджеры', exact: false },
  { name: 'admin-statistics', label: 'Статистика', exact: false },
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

        <nav class="site-header__nav" aria-label="Админ-меню">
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
            aria-controls="admin-header-panel"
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
        id="admin-header-panel"
        class="site-header__panel"
        :inert="!menuOpen"
        :aria-hidden="menuOpen ? undefined : 'true'"
      >
        <div class="site-header__panel-inner">
          <nav class="site-header__mobile-nav" aria-label="Мобильное админ-меню">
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
