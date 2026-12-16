import { computed, ref, watch } from 'vue'
import {
  createManagerAd,
  createPartnerAd,
  deleteManagerAd,
  deletePartnerAd,
  getAdCategories,
  getManagerAds,
  getPartnerAds,
  updateManagerAd,
  updatePartnerAd,
} from '../services/adsService'
import { useManagerCompany, consumeSelectionSkip } from './useManagerCompany'
import { useSession } from './useSession'

const discounts = ref([])
const categories = ref([])
const loadedKey = ref('')
const loading = ref(true)
const loadError = ref('')
let selectionWatchReady = false

function normalizeDiscount(payload) {
  const percentNumber = Number(payload.discount_percent ?? payload.percentNumber ?? payload.percent ?? 0)
  const safePercent = Number.isFinite(percentNumber) ? Math.max(0, Math.min(100, percentNumber)) : 0
  const cat = payload.categories?.[0] || payload.category || 'Прочее'

  return {
    id: String(payload.id),
    title: String(payload.title || '').trim(),
    description: String(payload.description || '').trim(),
    percent: `-${safePercent}%`,
    percentNumber: safePercent,
    category: String(cat).trim() || 'Прочее',
    categoryIds: payload.category_ids || [],
    linkUrl: String(payload.url || payload.linkUrl || '').trim(),
    views: Number(payload.views ?? 0) || 0,
    clicks: Number(payload.clicks_count ?? payload.clicks ?? 0) || 0,
    address: String(payload.address || '').trim(),
    endDate: payload.end_date,
    raw: payload,
  }
}

function mapPayloadToApi(payload) {
  const categoryName = String(payload.category || '').trim()
  const categoryId = categories.value.find((item) => item.name === categoryName)?.id
  if (!categoryId) {
    throw new Error('Выберите категорию из списка')
  }

  return {
    title: String(payload.title || '').trim(),
    description: String(payload.description || '').trim(),
    discount_percent: Number(payload.percentNumber ?? 0),
    url: String(payload.linkUrl || '').trim(),
    address: String(payload.address || '').trim(),
    end_date: payload.endDate,
    category_ids: [categoryId],
    prioritet: Number(payload.prioritet ?? payload.raw?.prioritet ?? 0) || 0,
  }
}

export function useManagerDiscounts() {
  const { user } = useSession()
  const { selectedPartnerId, isManager, loadCompanies } = useManagerCompany()

  function scopeKey() {
    if (isManager.value) return `m:${user.value?.email || ''}:${selectedPartnerId.value ?? ''}`
    return `p:${user.value?.email || ''}`
  }

  function requirePartnerId() {
    if (!isManager.value) return null
    if (!selectedPartnerId.value) {
      throw new Error('Нет закреплённой компании')
    }
    return selectedPartnerId.value
  }

  async function fetchAds() {
    if (isManager.value) {
      const partnerId = selectedPartnerId.value
      if (!partnerId) return { items: [] }
      return getManagerAds(partnerId, { limit: 100 })
    }
    return getPartnerAds({ limit: 100 })
  }

  async function refreshAds() {
    const [adsResponse, categoriesResponse] = await Promise.all([
      fetchAds(),
      categories.value.length ? Promise.resolve(categories.value) : getAdCategories(),
    ])
    const items = Array.isArray(adsResponse?.items) ? adsResponse.items : []
    discounts.value = items.map(normalizeDiscount)
    if (!categories.value.length) {
      categories.value = Array.isArray(categoriesResponse) ? categoriesResponse : []
    }
    loadedKey.value = scopeKey()
  }

  async function load() {
    loadError.value = ''
    const key = scopeKey()
    if (loadedKey.value === key) {
      loading.value = false
      return
    }
    loading.value = true
    try {
      await loadCompanies()
      const nextKey = scopeKey()
      if (loadedKey.value !== nextKey) {
        discounts.value = []
        await refreshAds()
      }
    } catch (error) {
      loadError.value = error instanceof Error ? error.message : 'Не удалось загрузить скидки'
      discounts.value = []
    } finally {
      loading.value = false
    }
  }

  if (!selectionWatchReady) {
    selectionWatchReady = true
    watch(selectedPartnerId, () => {
      if (consumeSelectionSkip() || user.value?.role !== 'manager') return
      loadedKey.value = ''
      void load()
    })
  }

  const items = computed(() => discounts.value)
  const categoryNames = computed(() => categories.value.map((item) => item.name))
  const totalClicks = computed(() => discounts.value.reduce((sum, item) => sum + item.clicks, 0))

  function getById(id) {
    return discounts.value.find((item) => item.id === String(id)) || null
  }

  async function createDiscount(payload) {
    const body = mapPayloadToApi(payload)
    const partnerId = requirePartnerId()
    if (partnerId) await createManagerAd(partnerId, body)
    else await createPartnerAd(body)
    await refreshAds()
    return discounts.value[0] || null
  }

  async function updateDiscount(id, payload) {
    const idx = discounts.value.findIndex((item) => item.id === String(id))
    if (idx < 0) return null
    const base = discounts.value[idx]
    const body = mapPayloadToApi({ ...base, ...payload })
    const partnerId = requirePartnerId()
    if (partnerId) await updateManagerAd(partnerId, String(id), body)
    else await updatePartnerAd(String(id), body)
    await refreshAds()
    return discounts.value.find((item) => item.id === String(id)) || null
  }

  async function deleteDiscount(id) {
    const partnerId = requirePartnerId()
    if (partnerId) await deleteManagerAd(partnerId, String(id))
    else await deletePartnerAd(String(id))
    discounts.value = discounts.value.filter((item) => item.id !== String(id))
  }

  return {
    items,
    categoryNames,
    totalClicks,
    selectedPartnerId,
    isManager,
    loading,
    loadError,
    load,
    getById,
    createDiscount,
    updateDiscount,
    deleteDiscount,
  }
}
