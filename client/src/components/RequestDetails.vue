<script setup lang="ts">
import type { ApiRequestRecord } from '../types'
import { formatDuration, formatStatus, pretty } from '../lib/format'

defineProps<{
  record: ApiRequestRecord | null
}>()
</script>

<template>
  <section class="min-h-0 overflow-auto">
    <div
      v-if="!record"
      class="px-4 py-6 text-muted"
    >
      Выберите запрос, чтобы посмотреть Request и Response
    </div>

    <div
      v-else
      class="p-4"
    >
      <h2 class="mb-2 break-all text-[15px] font-semibold">
        {{ record.method }} {{ record.url }}
      </h2>

      <div class="mb-4 flex flex-wrap gap-2 text-xs text-muted">
        <span>{{ record.source === 'server' ? 'SSR' : 'Client' }}</span>
        <span>Status: {{ formatStatus(record) }}{{ record.statusText ? ` ${record.statusText}` : '' }}</span>
        <span>Time: {{ formatDuration(record) }}</span>
        <span>{{ new Date(record.startedAt).toLocaleTimeString() }}</span>
      </div>

      <div
        v-if="record.error"
        class="mb-4"
      >
        <h3 class="mb-2 text-xs tracking-wide text-blue-300 uppercase">
          Error
        </h3>
        <pre class="m-0 overflow-auto rounded-lg bg-raised p-3 text-xs leading-relaxed break-words whitespace-pre-wrap">{{ record.error }}</pre>
      </div>

      <div class="mb-4">
        <h3 class="mb-2 text-xs tracking-wide text-blue-300 uppercase">
          Request headers
        </h3>
        <pre class="m-0 overflow-auto rounded-lg bg-raised p-3 text-xs leading-relaxed break-words whitespace-pre-wrap">{{ pretty(record.requestHeaders) }}</pre>
      </div>

      <div class="mb-4">
        <h3 class="mb-2 text-xs tracking-wide text-blue-300 uppercase">
          Request body
        </h3>
        <pre class="m-0 overflow-auto rounded-lg bg-raised p-3 text-xs leading-relaxed break-words whitespace-pre-wrap">{{ pretty(record.requestBody) }}</pre>
      </div>

      <div class="mb-4">
        <h3 class="mb-2 text-xs tracking-wide text-blue-300 uppercase">
          Response headers
        </h3>
        <pre class="m-0 overflow-auto rounded-lg bg-raised p-3 text-xs leading-relaxed break-words whitespace-pre-wrap">{{ pretty(record.responseHeaders) }}</pre>
      </div>

      <div class="mb-4">
        <h3 class="mb-2 text-xs tracking-wide text-blue-300 uppercase">
          Response body
        </h3>
        <pre class="m-0 overflow-auto rounded-lg bg-raised p-3 text-xs leading-relaxed break-words whitespace-pre-wrap">{{ pretty(record.responseBody) }}</pre>
      </div>
    </div>
  </section>
</template>
