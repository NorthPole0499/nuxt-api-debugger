<script setup lang="ts">
import type { ApiRequestRecord } from '../types'
import { formatDuration, formatStatus, methodTone, statusTone } from '../lib/format'

defineProps<{
  records: ApiRequestRecord[]
  selectedId: string | null
}>()

const emit = defineEmits<{
  select: [id: string]
}>()
</script>

<template>
  <section class="min-h-0 overflow-auto border-r border-line max-[800px]:max-h-[40%] max-[800px]:border-r-0 max-[800px]:border-b">
    <div
      v-if="records.length === 0"
      class="px-4 py-6 text-muted"
    >
      Запросов пока нет
    </div>

    <ul
      v-else
      class="m-0 list-none p-0"
    >
      <li
        v-for="record in records"
        :key="record.id"
      >
        <button
          type="button"
          class="grid w-full cursor-pointer grid-cols-[58px_1fr_auto] gap-2 border-0 border-b border-line bg-transparent px-3 py-2.5 text-left text-inherit hover:bg-raised"
          :class="{ 'bg-raised': record.id === selectedId }"
          @click="emit('select', record.id)"
        >
          <span
            class="text-xs font-bold"
            :class="methodTone(record.method)"
          >
            {{ record.method }}
          </span>
          <span
            class="overflow-hidden text-[13px] text-ellipsis whitespace-nowrap"
            :title="record.url"
          >
            {{ record.url }}
          </span>
          <span class="flex flex-col items-end gap-1 text-[11px] text-muted">
            <span :class="statusTone(record)">
              {{ formatStatus(record) }} · {{ formatDuration(record) }}
            </span>
            <span
              class="rounded-full px-1.5 py-px text-[10px] font-bold tracking-wide"
              :class="record.source === 'server'
                ? 'bg-indigo-950 text-indigo-200'
                : 'bg-emerald-950 text-emerald-200'"
            >
              {{ record.source === 'server' ? 'SSR' : 'Client' }}
            </span>
          </span>
        </button>
      </li>
    </ul>
  </section>
</template>
