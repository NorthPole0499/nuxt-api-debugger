import type { ApiRequestRecord } from './types'

const STORE_KEY = '__NUXT_API_DEBUGGER_STORE__'
const MAX_RECORDS = 200

interface ApiDebuggerStore {
  records: ApiRequestRecord[]
  listeners: Set<() => void>
}

function getStore(): ApiDebuggerStore {
  const globalState = globalThis as typeof globalThis & {
    [STORE_KEY]?: ApiDebuggerStore
  }

  if (!globalState[STORE_KEY]) {
    globalState[STORE_KEY] = {
      records: [],
      listeners: new Set(),
    }
  }

  return globalState[STORE_KEY]
}

function notify() {
  for (const listener of getStore().listeners) {
    listener()
  }
}

export function getRecords(): ApiRequestRecord[] {
  return getStore().records
}

export function upsertRecord(record: ApiRequestRecord) {
  const store = getStore()
  const index = store.records.findIndex(item => item.id === record.id)

  if (index === -1) {
    store.records.unshift(record)
  }
  else {
    const previous = store.records[index]

    store.records[index] = {
      ...previous,
      ...record,
      status: record.status ?? previous?.status,
      statusText: record.statusText ?? previous?.statusText,
      duration: record.duration ?? previous?.duration,
      responseHeaders: record.responseHeaders ?? previous?.responseHeaders,
      responseBody: record.responseBody ?? previous?.responseBody,
      error: record.error ?? previous?.error,
    }
  }

  if (store.records.length > MAX_RECORDS) {
    store.records.length = MAX_RECORDS
  }

  notify()
}

export function clearRecords() {
  getStore().records = []
  notify()
}

export function subscribeRecords(listener: () => void) {
  const store = getStore()
  store.listeners.add(listener)

  return () => {
    store.listeners.delete(listener)
  }
}
