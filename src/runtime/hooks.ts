import type { FetchContext } from 'ofetch'
import { apiDebugInterceptor } from './interceptor'
import { createApiDebugId } from './serialize'

const requestMeta = new WeakMap<object, { id: string, startedAt: number }>()

export function shouldIgnoreRequest(request: unknown) {
  const url = typeof request === 'string'
    ? request
    : request instanceof Request
      ? request.url
      : String(request ?? '')

  return url.includes('/__api-debugger')
}

export function createApiDebugHooks(source: 'server' | 'client') {
  return {
    onRequest({ request, options }: FetchContext) {
      if (shouldIgnoreRequest(request)) return

      const id = createApiDebugId()
      requestMeta.set(options, { id, startedAt: Date.now() })

      apiDebugInterceptor.onRequest({
        id,
        url: request,
        request,
        options,
        source,
      })
    },

    onResponse({ request, options, response }: FetchContext) {
      const meta = requestMeta.get(options)
      if (!meta || !response) return

      apiDebugInterceptor.onResponse({
        id: meta.id,
        url: request,
        request,
        response,
        duration: Date.now() - meta.startedAt,
        source,
      })
      requestMeta.delete(options)
    },

    onResponseError({ request, options, response }: FetchContext) {
      const meta = requestMeta.get(options)
      if (!meta || !response) return

      apiDebugInterceptor.onResponseError({
        id: meta.id,
        url: request,
        request,
        response,
        duration: Date.now() - meta.startedAt,
        source,
      })
      requestMeta.delete(options)
    },

    onRequestError({ request, options, error }: FetchContext) {
      const meta = requestMeta.get(options)
      if (!meta) return

      apiDebugInterceptor.onRequestError({
        id: meta.id,
        url: request,
        request,
        error,
        duration: Date.now() - meta.startedAt,
        source,
      })
      requestMeta.delete(options)
    },
  }
}
