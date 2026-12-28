import type { $Fetch, FetchOptions } from 'ofetch'
import { defineNuxtPlugin } from '#app'
import { createApiDebugHooks } from './hooks'

const PATCHED_KEY = Symbol.for('nuxt-api-debugger-fetch-patched')

type PatchedFetch = $Fetch & {
  [PATCHED_KEY]?: boolean
}

function mergeHook<T>(base: T, extra?: T | T[]): T | T[] {
  if (!extra) return base
  return [base, extra].flat() as T | T[]
}

export default defineNuxtPlugin(() => {
  if (!import.meta.dev) return

  const original = globalThis.$fetch as PatchedFetch | undefined
  if (!original?.create || original[PATCHED_KEY]) return

  const source = import.meta.server ? 'server' : 'client'
  const hooks = createApiDebugHooks(source)
  const wrapped = original.create(hooks) as PatchedFetch

  const originalCreate = original.create.bind(original)
  original.create = ((defaultOptions: FetchOptions = {}, customGlobalOptions = {}) => {
    return originalCreate({
      ...defaultOptions,
      onRequest: mergeHook(hooks.onRequest, defaultOptions.onRequest),
      onResponse: mergeHook(hooks.onResponse, defaultOptions.onResponse),
      onResponseError: mergeHook(hooks.onResponseError, defaultOptions.onResponseError),
      onRequestError: mergeHook(hooks.onRequestError, defaultOptions.onRequestError),
    }, customGlobalOptions)
  }) as $Fetch['create']

  wrapped[PATCHED_KEY] = true
  original[PATCHED_KEY] = true
  globalThis.$fetch = wrapped as typeof globalThis.$fetch
})
