import { addImports, addPlugin, addServerHandler, createResolver, defineNuxtModule } from '@nuxt/kit'
import { onDevtoolsReady } from '@nuxt/devtools-kit'
import { clearRecords, getRecords, subscribeRecords } from './runtime/store'

export type ModuleOptions = Record<string, never>

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: 'api-debugger',
    configKey: 'apiDebugger',
  },
  defaults: {},
  setup(_options, nuxt) {
    if (!nuxt.options.dev) return

    const resolver = createResolver(import.meta.url)
    const clientPath = resolver.resolve('./runtime/client')

    addPlugin(resolver.resolve('./runtime/plugin'))

    addImports({
      name: '$fetch',
      as: '$fetch',
      from: resolver.resolve('./runtime/fetch'),
      priority: 10,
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
