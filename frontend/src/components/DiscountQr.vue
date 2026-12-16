<script setup>
import { ref, watch } from 'vue'
import QRCode from 'qrcode'

const props = defineProps({
  url: { type: String, default: '' },
  size: { type: Number, default: 160 },
  hint: { type: Boolean, default: false },
})

const dataUrl = ref('')

async function render(value) {
  const text = String(value || '').trim()
  if (!/^https?:\/\//i.test(text)) {
    dataUrl.value = ''
    return
  }

  try {
    dataUrl.value = await QRCode.toDataURL(text, { margin: 1, width: props.size })
  } catch {
    dataUrl.value = ''
  }
}

watch(() => [props.url, props.size], () => {
  void render(props.url)
}, { immediate: true })
</script>

<template>
  <img
    v-if="dataUrl"
    class="qr-code"
    :src="dataUrl"
    :width="size"
    :height="size"
    alt="QR-код ссылки на сайт партнёра"
  />
  <p v-else-if="hint" class="qr-code-empty">Укажите ссылку http или https, чтобы появился QR</p>
</template>
