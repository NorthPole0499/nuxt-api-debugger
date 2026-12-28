import type { ApiRequestRecord, SourceFilter, StatusFilter, StatusGroup } from '../types'

export function statusGroup(record: ApiRequestRecord): StatusGroup {
  if (record.error && !record.status) return 'error'
  if (!record.status) return 'pending'
  if (record.status >= 500) return 'server-error'
  if (record.status >= 400) return 'client-error'
  if (record.status >= 300) return 'redirect'
  if (record.status >= 200) return 'success'
  return 'error'
}

export function statusTone(record: ApiRequestRecord) {
  const group = statusGroup(record)
  if (group === 'success') return 'text-emerald-400'
  if (group === 'redirect') return 'text-amber-400'
  if (group === 'pending') return 'text-blue-300'
  return 'text-red-400'
}

export function methodTone(method: string) {
  switch (method.toLowerCase()) {
    case 'get':
      return 'text-blue-400'
    case 'post':
      return 'text-emerald-400'
    case 'put':
    case 'patch':
      return 'text-amber-400'
    case 'delete':
      return 'text-red-400'
    default:
      return 'text-slate-300'
  }
}

export function formatDuration(record: ApiRequestRecord) {
  if (record.duration == null) return '…'
  return `${record.duration} ms`
}

export function formatStatus(record: ApiRequestRecord) {
  if (record.status) return String(record.status)
  if (record.error) return 'ERR'
  return '…'
}

export function pretty(value: unknown) {
  if (value == null || value === '') return '—'

  try {
    return JSON.stringify(value, null, 2)
  }
  catch {
    return String(value)
  }
}

export function matchesRecord(
  record: ApiRequestRecord,
  filters: { search: string, source: SourceFilter, status: StatusFilter },
) {
  if (filters.source !== 'all' && record.source !== filters.source) return false
  if (filters.status !== 'all' && statusGroup(record) !== filters.status) return false

  const query = filters.search.trim().toLowerCase()
  if (!query) return true

  return [record.url, record.method, record.status, record.error, record.source]
    .filter(Boolean)
    .some(value => String(value).toLowerCase().includes(query))
}
