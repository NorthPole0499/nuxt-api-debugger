import type { FetchResponse } from 'ofetch'
import type { ApiRequestRecord, ApiRequestSource } from './types'
import { resolveRequestUrl, serializeBody, serializeError, serializeHeaders } from './serialize'
import { upsertRecord } from './store'

type RequestOptions = {
  method?: string
  query?: Record<string, unknown>
  headers?: HeadersInit
  body?: unknown
}

type InterceptorRequest = {
  id: string
  url: unknown
  request?: unknown
  options: RequestOptions
  source: ApiRequestSource
}

type InterceptorResponse = {
  id: string
  url: unknown
  request?: unknown
  response: FetchResponse<unknown>
  duration: number
  source: ApiRequestSource
}

type InterceptorRequestError = {
  id: string
  url: unknown
  request?: unknown
  error: unknown
  duration: number
  source: ApiRequestSource
}

const pendingRecords = new Map<string, ApiRequestRecord>()
let clientQueue = Promise.resolve()

function publish(record: ApiRequestRecord) {
  pendingRecords.set(record.id, record)

  if (import.meta.server) {
    upsertRecord(record)
    return
  }

  clientQueue = clientQueue
    .then(() =>
      fetch('/__api-debugger-api/ingest', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ record }),
      }),
    )
    .then(() => undefined)
    .catch(() => undefined)
}

function getPending(id: string): ApiRequestRecord | undefined {
  return pendingRecords.get(id)
}

export const apiDebugInterceptor = {
  onRequest({ id, url, request, options, source }: InterceptorRequest) {
    const record: ApiRequestRecord = {
      id,
      source,
      url: resolveRequestUrl(url, options.query, request),
      method: String(options.method ?? 'GET').toUpperCase(),
      startedAt: Date.now(),
      requestHeaders: serializeHeaders(options.headers),
      requestBody: serializeBody(options.body),
    }

    publish(record)
  },

  onResponse({ id, url, request, response, duration, source }: InterceptorResponse) {
    const current = getPending(id)
    const record: ApiRequestRecord = {
      id,
      source,
      url: current?.url ?? resolveRequestUrl(url, undefined, request),
      method: current?.method ?? 'GET',
      startedAt: current?.startedAt ?? Date.now() - duration,
      duration,
      status: response.status,
      statusText: response.statusText,
      requestHeaders: current?.requestHeaders,
      requestBody: current?.requestBody,
      responseHeaders: serializeHeaders(response.headers),
      responseBody: serializeBody(response._data),
    }

    publish(record)
    pendingRecords.delete(id)
  },

  onResponseError({ id, url, request, response, duration, source }: InterceptorResponse) {
    const current = getPending(id)
    const record: ApiRequestRecord = {
      id,
      source,
      url: current?.url ?? resolveRequestUrl(url, undefined, request),
      method: current?.method ?? 'GET',
      startedAt: current?.startedAt ?? Date.now() - duration,
      duration,
      status: response.status,
      statusText: response.statusText,
      requestHeaders: current?.requestHeaders,
      requestBody: current?.requestBody,
      responseHeaders: serializeHeaders(response.headers),
      responseBody: serializeBody(response._data),
      error: response.statusText || `HTTP ${response.status}`,
    }

    publish(record)
    pendingRecords.delete(id)
  },

  onRequestError({ id, url, request, error, duration, source }: InterceptorRequestError) {
    const current = getPending(id)
    const record: ApiRequestRecord = {
      id,
      source,
      url: current?.url ?? resolveRequestUrl(url, undefined, request),
      method: current?.method ?? 'GET',
      startedAt: current?.startedAt ?? Date.now() - duration,
      duration,
      requestHeaders: current?.requestHeaders,
      requestBody: current?.requestBody,
      error: serializeError(error),
    }

    publish(record)
    pendingRecords.delete(id)
  },
}
