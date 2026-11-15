<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useData } from 'vitepress'

const props = defineProps<{ code: string }>()

const { isDark } = useData()
const source = computed(() => decodeURIComponent(props.code))
const svg = ref('')
const failed = ref(false)
let sequence = 0

async function render() {
  try {
    // Loaded on demand so pages without diagrams do not download Mermaid.
    const { default: mermaid } = await import('mermaid')
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: isDark.value ? 'dark' : 'neutral',
    })
    const id = `mermaid-${Math.random().toString(36).slice(2)}-${sequence++}`
    svg.value = (await mermaid.render(id, source.value)).svg
    failed.value = false
  } catch (error) {
    console.error('Mermaid diagram failed to render', error)
    failed.value = true
  }
}

onMounted(render)
watch(isDark, render)
</script>

<template>
  <div v-if="svg && !failed" class="mermaid-diagram vp-raw" v-html="svg" />
  <pre v-else class="mermaid-source"><code>{{ source }}</code></pre>
</template>
