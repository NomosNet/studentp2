<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import DiscountQr from '../../components/DiscountQr.vue'
import { useManagerDiscounts } from '../../composables/useManagerDiscounts'

const route = useRoute()
const router = useRouter()
const { getById, createDiscount, updateDiscount, categoryNames, load, isManager, selectedPartnerId } = useManagerDiscounts()

const discountId = computed(() => String(route.params.id || ''))
const isEditMode = computed(() => Boolean(discountId.value) && Boolean(getById(discountId.value)))

const title = ref('')
const description = ref('')
const percent = ref(15)
const category = ref('')
const linkUrl = ref('')
const address = ref('')
const endDate = ref(defaultEndDate())
const formError = ref('')
const submitting = ref(false)

const previewTitle = computed(() => title.value.trim() || 'Название скидки')
const previewDesc = computed(() => description.value.trim() || 'Описание скидки...')
const previewPercent = computed(() => {
  const value = Number(percent.value)
  return Number.isFinite(value) ? `-${value}%` : '-%'
})

function defaultEndDate() {
  const date = new Date()
  date.setDate(date.getDate() + 30)
  return toDateInput(date)
}

function toDateInput(value) {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function endOfSelectedDay(dateValue) {
  const [year, month, day] = String(dateValue || '').split('-').map(Number)
  if (!year || !month || !day) return ''
  return new Date(year, month - 1, day, 23, 59, 59).toISOString()
}

function todayInput() {
  return toDateInput(new Date())
}

function validateForm() {
  if (!title.value.trim()) return 'Укажите название предложения'
  if (!description.value.trim()) return 'Укажите описание'
  const discount = Number(percent.value)
  if (!Number.isInteger(discount) || discount < 1 || discount > 100) {
    return 'Размер скидки должен быть целым числом от 1 до 100'
  }
  if (!categoryNames.value.length) return 'Нет категорий. Дождитесь загрузки каталога и обновите страницу.'
  if (!category.value || !categoryNames.value.includes(category.value)) return 'Выберите категорию'
  const url = linkUrl.value.trim()
  if (!/^https?:\/\/\S+$/i.test(url)) return 'Ссылка должна начинаться с http:// или https://'
  if (!address.value.trim()) return 'Укажите адрес или «Онлайн»'
  if (!endDate.value) return 'Укажите дату окончания'
  if (endDate.value < todayInput()) return 'Дата окончания не может быть в прошлом'
  return ''
}

function fillForm() {
  formError.value = ''
  const current = discountId.value ? getById(discountId.value) : null
  if (discountId.value && !current) {
    formError.value = 'Скидка не найдена'
  }
  title.value = current?.title || ''
  description.value = current?.description || ''
  percent.value = current?.percentNumber ?? 15
  category.value = current?.category && categoryNames.value.includes(current.category)
    ? current.category
    : (categoryNames.value[0] || '')
  linkUrl.value = current?.linkUrl || ''
  address.value = current?.address || ''
  endDate.value = current?.endDate ? toDateInput(current.endDate) : defaultEndDate()
}

watch(discountId, async () => {
  await load()
  fillForm()
}, { immediate: true })

async function submitForm() {
  if (isManager.value && !selectedPartnerId.value) return
  if (discountId.value && !getById(discountId.value)) {
    formError.value = 'Скидка не найдена'
    return
  }
  formError.value = validateForm()
  if (formError.value) return

  const payload = {
    title: title.value,
    description: description.value,
    percentNumber: percent.value,
    category: category.value,
    linkUrl: linkUrl.value.trim(),
    address: address.value,
    endDate: endOfSelectedDay(endDate.value),
  }

  submitting.value = true
  try {
    if (discountId.value && getById(discountId.value)) await updateDiscount(discountId.value, payload)
    else await createDiscount(payload)
    router.push({ name: 'manager-discounts' })
  } catch (error) {
    formError.value = error instanceof Error ? error.message : 'Не удалось сохранить скидку'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="admin-page admin-container">
    <header class="admin-page-head">
      <div class="admin-page-title">
        <span class="mgr-create-icon" aria-hidden="true">+</span>
        <div>
          <h1>{{ isEditMode ? 'Редактировать скидку' : 'Создать скидку' }}</h1>
          <p>
            {{
              isEditMode
                ? 'Обновите условия предложения и сохраните изменения'
                : 'Добавьте новое предложение для студентов'
            }}
          </p>
        </div>
      </div>
    </header>

    <div class="mgr-form-card">
      <p v-if="isManager && !selectedPartnerId" class="admin-empty">Выберите закреплённую компанию, чтобы создать скидку.</p>
      <form v-else class="mgr-form" @submit.prevent="submitForm">
        <p v-if="formError" class="mgr-form-error">{{ formError }}</p>
        <p v-if="!categoryNames.length" class="mgr-form-error">
          Категории ещё не загружены. Обновите страницу, когда сервер будет доступен.
        </p>

        <div class="mgr-form__row">
          <label class="mgr-form-label" for="offer-title">Название предложения</label>
          <input
            id="offer-title"
            v-model="title"
            type="text"
            class="mgr-form-input"
            required
            placeholder="Яндекс Плюс для студентов"
          />
        </div>

        <div class="mgr-form__row">
          <label class="mgr-form-label" for="offer-desc">Описание</label>
          <textarea
            id="offer-desc"
            v-model="description"
            class="mgr-form-textarea"
            rows="4"
            required
            placeholder="Подробное описание скидки и условий получения..."
          />
        </div>

        <div class="mgr-form__grid2">
          <div class="mgr-form__row">
            <label class="mgr-form-label" for="offer-pct">Размер скидки (%)</label>
            <input id="offer-pct" v-model.number="percent" type="number" min="1" max="100" step="1" required class="mgr-form-input" />
          </div>
          <div class="mgr-form__row">
            <label class="mgr-form-label" for="offer-cat">Категория</label>
            <div class="mgr-form-select-wrap">
              <select id="offer-cat" v-model="category" class="mgr-form-select" required>
                <option v-if="!categoryNames.length" value="" disabled>Нет категорий</option>
                <option v-for="c in categoryNames" :key="c" :value="c">{{ c }}</option>
              </select>
            </div>
          </div>
        </div>

        <div class="mgr-form__row">
          <label class="mgr-form-label" for="offer-link">Ссылка для получения скидки</label>
          <input
            id="offer-link"
            v-model="linkUrl"
            type="url"
            class="mgr-form-input"
            required
            placeholder="https://yourwebsite.com/student-discount"
          />
          <p class="mgr-form-hint">
            Эту ссылку откроет кнопка «Перейти на сайт» и QR-код на карточке
          </p>
        </div>

        <div class="mgr-form__grid2">
          <div class="mgr-form__row">
            <label class="mgr-form-label" for="offer-address">Адрес</label>
            <input
              id="offer-address"
              v-model="address"
              type="text"
              class="mgr-form-input"
              required
              placeholder="Онлайн"
            />
          </div>
          <div class="mgr-form__row">
            <label class="mgr-form-label" for="offer-end">Дата окончания</label>
            <input id="offer-end" v-model="endDate" type="date" class="mgr-form-input" required />
          </div>
        </div>

        <button type="submit" class="admin-btn admin-btn--primary mgr-form-submit" :disabled="submitting || !categoryNames.length">
          {{ isEditMode ? 'Сохранить изменения' : 'Опубликовать скидку' }}
        </button>
      </form>

      <div class="mgr-preview-block">
        <h3>Предпросмотр:</h3>
        <div class="mgr-preview-card">
          <strong>{{ previewTitle }}</strong>
          <p>{{ previewDesc }}</p>
          <div class="mgr-discount-tags">
            <span class="mgr-tag mgr-tag--percent">{{ previewPercent }}</span>
            <span class="mgr-preview-cat">{{ category || 'Категория' }}</span>
          </div>
          <DiscountQr :url="linkUrl" :size="148" hint />
        </div>
      </div>
    </div>
  </div>
</template>
