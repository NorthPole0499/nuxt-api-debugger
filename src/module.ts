import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { addPlugin, addServerHandler, addVitePlugin, createResolver, defineNuxtModule } from '@nuxt/kit'
import { onDevtoolsReady } from '@nuxt/devtools-kit'
import { clearRecords, getRecords, subscribeRecords } from './runtime/store'

export type ModuleOptions = Record<string, never>

function resolveClientPath(resolver: ReturnType<typeof createResolver>) {
  const candidates = [
    resolver.resolve('./client'),
    resolver.resolve('../dist/client'),
  ]

  const resolved = candidates.find(candidate => existsSync(join(candidate, 'index.html')))
  return resolved ?? resolver.resolve('./client')
}

function decodeModuleId(id: string) {
  const raw = id.split('?')[0] ?? ''

  try {
    return decodeURIComponent(raw).replace(/\\/g, '/')
  }
  catch {
    return raw.replace(/\\/g, '/')
  }
}

function isNuxtFetchModule(id: string, code: string) {
  const normalized = decodeModuleId(id)
  if (/(?:^|\/)fetch\.(?:client|server)(?:\.mjs)?$/.test(normalized)) return true
  if (normalized.includes('#build/fetch.client') || normalized.includes('#build/fetch.server')) return true

  return code.includes('export const $fetch =')
    && (code.includes('_$fetch.create({ baseURL: baseURL() })') || code.includes('globalThis.$fetch = _$fetch.create'))
}

function injectFetchWrap(code: string, wrapperPath: string) {
  if (code.includes('wrapApiDebuggerFetch') || !code.includes('export const $fetch =')) {
    return code
  }

  return [
    `import { wrapApiDebuggerFetch } from ${JSON.stringify(wrapperPath)}`,
    code.replace('export const $fetch =', 'const __nuxtApiDebuggerFetch ='),
    'export const $fetch = wrapApiDebuggerFetch(__nuxtApiDebuggerFetch)',
    '',
  ].join('\n')
}

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: 'api-debugger',
    configKey: 'apiDebugger',
  },
  defaults: {},
  setup(_options, nuxt) {
    if (!nuxt.options.dev) return

    const resolver = createResolver(import.meta.url)
    const clientPath = resolveClientPath(resolver)
    const wrapFetchPath = resolver.resolve('./runtime/wrap-fetch')

    addPlugin(resolver.resolve('./runtime/plugin'))

    addVitePlugin({
      name: 'nuxt-api-debugger-fetch',
      enforce: 'pre',
      transform(code, id) {
        if (!isNuxtFetchModule(id, code)) return
        const next = injectFetchWrap(code, wrapFetchPath)
        if (next === code) return
        return { code: next, map: null }
      },
    })

    addServerHandler({
      route: '/__api-debugger-api/records',
      method: 'get',
      handler: resolver.resolve('./runtime/server/records.get'),
    })

    addServerHandler({
      route: '/__api-debugger-api/ingest',
      method: 'post',
      handler: resolver.resolve('./runtime/server/ingest.post'),
    })

    addServerHandler({
      route: '/__api-debugger-api/clear',
      method: 'post',
      handler: resolver.resolve('./runtime/server/clear.post'),
    })

    onDevtoolsReady((ctx) => {
      ctx.views.hostStatic('/__api-debugger/', clientPath)

      ctx.docks.register({
        id: 'api-debugger',
        title: 'API Debugger',
        icon: 'carbon:api',
        type: 'iframe',
        url: '/__api-debugger/',
      })

      const { rpc } = ctx.scope('api-debugger')

      rpc.register({
        name: 'get-records',
        type: 'query',
        handler() {
          return getRecords()
        },
      })

      rpc.register({
        name: 'clear-records',
        type: 'action',
        handler() {
          clearRecords()
          return true
        },
      })

      subscribeRecords(() => {
        rpc.broadcast({
          method: 'records-updated',
          args: [getRecords()],
          event: true,
        })
      })
    })
  },
})
