import type { $Fetch } from 'ofetch'
import { defineNuxtPlugin } from '#app'
import { wrapApiDebuggerFetch } from './wrap-fetch'

export default defineNuxtPlugin(() => {
  if (!import.meta.dev) return

  const current = globalThis.$fetch as $Fetch | undefined
  if (!current?.create) return

  wrapApiDebuggerFetch(current)
})
