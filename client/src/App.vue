<script setup lang="ts">
import DebuggerToolbar from './components/DebuggerToolbar.vue'
import RequestDetails from './components/RequestDetails.vue'
import RequestList from './components/RequestList.vue'
import { useApiRecords } from './composables/useApiRecords'

const {
  records,
  selectedId,
  search,
  source,
  status,
  visibleRecords,
  selectedRecord,
  selectRecord,
  clearRecords,
} = useApiRecords()
</script>

<template>
  <div class="flex h-full flex-col bg-panel text-gray-200">
    <DebuggerToolbar
      v-model:search="search"
      v-model:source="source"
      v-model:status="status"
      :count="records.length"
      @clear="clearRecords"
    />

    <main class="grid min-h-0 flex-1 grid-cols-[minmax(280px,42%)_1fr] max-[800px]:grid-cols-1">
      <RequestList
        :records="visibleRecords"
        :selected-id="selectedId"
        @select="selectRecord"
      />
      <RequestDetails :record="selectedRecord" />
    </main>
  </div>
</template>
