export type ApiRequestSource = 'server' | 'client'

export interface ApiRequestRecord {
  id: string
  source: ApiRequestSource

  method: string
  url: string

  startedAt: number
  duration?: number

  status?: number
  statusText?: string

  requestHeaders?: Record<string, string>
  requestBody?: unknown

  responseHeaders?: Record<string, string>
  responseBody?: unknown

  error?: string
}

export interface ApiDebuggerIngestPayload {
  record: ApiRequestRecord
}
