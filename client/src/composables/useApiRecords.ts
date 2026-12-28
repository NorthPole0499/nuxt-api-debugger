import { computed, onMounted, onUnmounted, ref } from 'vue'
import type { ApiRequestRecord, SourceFilter, StatusFilter } from '../types'
import { matchesRecord } from '../lib/format'

const POLL_MS = 700

export function useApiRecords() {
  const records = ref<ApiRequestRecord[]>([])
  const selectedId = ref<string | null>(null)
  const search = ref('')
  const source = ref<SourceFilter>('all')
  const status = ref<StatusFilter>('all')

  const visibleRecords = computed(() => {
    return records.value.filter(record => matchesRecord(record, {
      search: search.value,
      source: source.value,
      status: status.value,
    }))
  })

  const selectedRecord = computed(() => {
    return records.value.find(record => record.id === selectedId.value) ?? null
  })

  async function loadRecords() {
    const response = await fetch('/__api-debugger-api/records', { cache: 'no-store' })
    if (!response.ok) return

    records.value = await response.json() as ApiRequestRecord[]

    if (selectedId.value && !records.value.some(record => record.id === selectedId.value)) {
      selectedId.value = records.value[0]?.id ?? null
    }
  }

  async function clearRecords() {
    await fetch('/__api-debugger-api/clear', { method: 'POST' })
    selectedId.value = null
    await loadRecords()
  }

  function selectRecord(id: string) {
    selectedId.value = id
  }

  let timer: number | undefined

  onMounted(() => {
    void loadRecords()
    timer = window.setInterval(() => {
      void loadRecords()
    }, POLL_MS)
  })

  onUnmounted(() => {
    if (timer) window.clearInterval(timer)
  })

  return {
    records,
    selectedId,
    search,
    source,
    status,
    visibleRecords,
    selectedRecord,
    selectRecord,
    clearRecords,
  }
}
