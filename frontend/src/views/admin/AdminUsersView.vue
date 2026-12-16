<script setup>
import { onMounted, ref, watch } from 'vue'
import { getAdminUsers } from '../../services/adminService'

const search = ref('')
const role = ref('all')
const page = ref(1)
const pages = ref(1)
const total = ref(0)
const users = ref([])
const loading = ref(true)
const error = ref('')

const roleOptions = [
  { key: 'all', label: 'Все' },
  { key: 'user', label: 'Студенты' },
  { key: 'partner', label: 'Компании' },
  { key: 'manager', label: 'Менеджеры' },
  { key: 'admin', label: 'Администраторы' },
]

const roleLabel = {
  user: 'Студент',
  partner: 'Компания',
  manager: 'Менеджер',
  admin: 'Администратор',
}

function roleClass(value) {
  if (value === 'admin') return 'admin-badge--pending'
  if (value === 'manager') return 'admin-badge--warn'
  if (value === 'partner') return 'admin-badge--ok'
  return 'admin-badge--muted'
}

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString('ru-RU')
}

let requestId = 0

async function loadUsers() {
  const current = ++requestId
  error.value = ''
  const params = { page: page.value, limit: 50 }
  if (role.value !== 'all') params.role = role.value
  const term = search.value.trim()
  if (term) params.search = term

  try {
    const response = await getAdminUsers(params)
    if (current !== requestId) return
    users.value = response?.items || []
    total.value = Number(response?.total || 0)
    pages.value = Math.max(1, Number(response?.pages || 1))
  } catch (err) {
    if (current !== requestId) return
    users.value = []
    total.value = 0
    error.value = err instanceof Error ? err.message : 'Не удалось загрузить пользователей'
  } finally {
    if (current === requestId) loading.value = false
  }
}

function setRole(next) {
  if (role.value === next) return
  role.value = next
  page.value = 1
  void loadUsers()
}

function goToPage(next) {
  const value = Math.min(pages.value, Math.max(1, next))
  if (value === page.value) return
  page.value = value
  void loadUsers()
}

let searchTimer = 0
watch(search, () => {
  window.clearTimeout(searchTimer)
  searchTimer = window.setTimeout(() => {
    page.value = 1
    void loadUsers()
  }, 300)
})

onMounted(() => {
  void loadUsers()
})
</script>

<template>
  <div class="admin-page admin-container">
    <header class="admin-page-head">
      <div class="admin-page-title">
        <span class="admin-page-icon admin-page-icon--blue" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <circle cx="9" cy="8.5" r="2.6" stroke="currentColor" stroke-width="1.7" />
            <path d="M4.8 18c.7-2.2 2.3-3.3 4.2-3.3s3.5 1.1 4.2 3.3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
            <circle cx="16.4" cy="9" r="2" stroke="currentColor" stroke-width="1.7" />
            <path d="M15.8 14.8c1.4.3 2.5 1.1 3.2 2.7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
          </svg>
        </span>
        <div>
          <h1>Пользователи</h1>
          <p>Все аккаунты платформы StudentPass</p>
        </div>
      </div>
    </header>

    <div class="admin-filter-bar">
      <input
        v-model="search"
        class="admin-users-search"
        type="search"
        placeholder="Поиск по имени или email"
        aria-label="Поиск по имени или email"
      />
    </div>

    <div class="admin-filter-bar">
      <span class="admin-filter-label">Роль:</span>
      <div class="admin-filter-chips">
        <button
          v-for="opt in roleOptions"
          :key="opt.key"
          type="button"
          class="admin-chip"
          :class="{ 'is-active': role === opt.key }"
          @click="setRole(opt.key)"
        >
          {{ opt.label }}
        </button>
      </div>
    </div>

    <p v-if="loading" class="admin-empty">Загрузка...</p>
    <p v-else-if="error" class="admin-empty">{{ error }}</p>
    <p v-else class="admin-empty">Найдено: {{ total.toLocaleString('ru-RU') }}</p>

    <section v-if="!loading && !error" class="admin-panel">
      <div class="admin-table-wrap">
        <table class="admin-table admin-table--wide">
          <thead>
            <tr>
              <th>Имя</th>
              <th>Email</th>
              <th>Телефон</th>
              <th>Роль</th>
              <th>Создан</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!users.length">
              <td colspan="5">Пользователей нет</td>
            </tr>
            <tr v-for="user in users" :key="user.id">
              <td>{{ user.full_name || '—' }}</td>
              <td>{{ user.email }}</td>
              <td>{{ user.phone || '—' }}</td>
              <td>
                <span class="admin-badge" :class="roleClass(user.role)">
                  {{ roleLabel[user.role] || user.role }}
                </span>
              </td>
              <td>{{ formatDate(user.created_at) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="pages > 1" class="admin-pager">
        <button type="button" class="admin-btn admin-btn--outline" :disabled="page <= 1" @click="goToPage(page - 1)">
          Назад
        </button>
        <span>{{ page }} / {{ pages }}</span>
        <button type="button" class="admin-btn admin-btn--outline" :disabled="page >= pages" @click="goToPage(page + 1)">
          Дальше
        </button>
      </div>
    </section>
  </div>
</template>
