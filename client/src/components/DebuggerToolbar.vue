<script setup lang="ts">
import type { SourceFilter, StatusFilter } from '../types'

defineProps<{
  count: number
}>()

const search = defineModel<string>('search', { required: true })
const source = defineModel<SourceFilter>('source', { required: true })
const status = defineModel<StatusFilter>('status', { required: true })

const emit = defineEmits<{
  clear: []
}>()

const sourceFilters: Array<{ value: SourceFilter, label: string }> = [
  { value: 'all', label: 'Все' },
  { value: 'server', label: 'SSR' },
  { value: 'client', label: 'Client' },
]

const statusFilters: Array<{ value: StatusFilter, label: string }> = [
  { value: 'all', label: 'Любой статус' },
  { value: 'pending', label: 'Pending' },
  { value: 'success', label: '2xx' },
  { value: 'redirect', label: '3xx' },
  { value: 'client-error', label: '4xx' },
  { value: 'server-error', label: '5xx' },
  { value: 'error', label: 'Ошибки' },
]
</script>

<template>
  <header class="flex flex-wrap items-center gap-2.5 border-b border-line bg-raised px-4 py-3">
    <div class="mr-2 flex items-center gap-2">
      <h1 class="m-0 text-base font-semibold">
        API Debugger
      </h1>
      <span class="min-w-[22px] rounded-full bg-line px-1.5 py-px text-center text-xs text-blue-300">
        {{ count }}
      </span>
    </div>

    <input
      v-model="search"
      class="h-8 min-w-[180px] flex-1 rounded-lg border border-gray-700 bg-panel px-2.5 text-inherit outline-none"
      type="search"
      placeholder="Поиск по URL, методу или статусу"
    >

    <div class="flex flex-wrap gap-1.5">
      <button
        v-for="filter in sourceFilters"
        :key="filter.value"
        type="button"
        class="h-8 cursor-pointer rounded-lg border px-2.5"
        :class="source === filter.value
          ? 'border-blue-600 bg-blue-700 text-white'
          : 'border-gray-700 bg-raised text-gray-300'"
        @click="source = filter.value"
      >
        {{ filter.label }}
      </button>
    </div>

    <div class="flex flex-wrap gap-1.5">
      <button
        v-for="filter in statusFilters"
        :key="filter.value"
        type="button"
        class="h-8 cursor-pointer rounded-lg border px-2.5"
        :class="status === filter.value
          ? 'border-blue-600 bg-blue-700 text-white'
          : 'border-gray-700 bg-raised text-gray-300'"
        @click="status = filter.value"
      >
        {{ filter.label }}
      </button>
    </div>

    <button
      type="button"
      class="ml-auto h-8 cursor-pointer rounded-lg border border-red-900 bg-raised px-2.5 text-red-200"
      @click="emit('clear')"
    >
      Очистить
    </button>
  </header>
</template>
