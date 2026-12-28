import type { $Fetch, FetchOptions } from 'ofetch'
import { createApiDebugHooks } from './hooks'

const PATCHED_KEY = Symbol.for('nuxt-api-debugger-fetch-patched')

type PatchedFetch = $Fetch & {
  [PATCHED_KEY]?: boolean
}

type FetchHooks = ReturnType<typeof createApiDebugHooks>

function mergeHook<T>(base: T, extra?: T | T[]): T | T[] {
  if (!extra) return base
  return [base, extra].flat() as T | T[]
}

function patchCreate(fetcher: PatchedFetch, hooks: FetchHooks) {
  const originalCreate = fetcher.create.bind(fetcher)

  fetcher.create = ((defaultOptions: FetchOptions = {}, customGlobalOptions = {}) => {
    return originalCreate({
      ...defaultOptions,
      onRequest: mergeHook(hooks.onRequest, defaultOptions.onRequest),
      onResponse: mergeHook(hooks.onResponse, defaultOptions.onResponse),
      onResponseError: mergeHook(hooks.onResponseError, defaultOptions.onResponseError),
      onRequestError: mergeHook(hooks.onRequestError, defaultOptions.onRequestError),
    }, customGlobalOptions)
  }) as $Fetch['create']
}

export function wrapApiDebuggerFetch<T extends $Fetch>(original: T): T {
  if (!import.meta.dev) return original

  const current = original as PatchedFetch
  if (!current?.create || current[PATCHED_KEY]) return original

  const source = import.meta.server ? 'server' : 'client'
  const hooks = createApiDebugHooks(source)
  const wrapped = current.create(hooks) as PatchedFetch

  patchCreate(current, hooks)
  patchCreate(wrapped, hooks)

  current[PATCHED_KEY] = true
  wrapped[PATCHED_KEY] = true
  globalThis.$fetch = wrapped as typeof globalThis.$fetch

  return wrapped as T
}
