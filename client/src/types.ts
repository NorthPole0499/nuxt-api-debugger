export type { ApiRequestRecord, ApiRequestSource } from '../../src/runtime/types'

export type SourceFilter = 'all' | 'server' | 'client'
export type StatusFilter = 'all' | 'pending' | 'success' | 'redirect' | 'client-error' | 'server-error' | 'error'
export type StatusGroup = Exclude<StatusFilter, 'all'>
