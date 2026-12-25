import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

it('holds API requests, but not others, until the data is loaded', async () => {
  const storage = new Map<string, unknown>()
  vi.stubGlobal('useStorage', () => ({
    getItem: async (key: string) => storage.get(key) ?? null,
    setItem: async (key: string, value: unknown) => void storage.set(key, value),
  }))
  vi.stubGlobal('defineNitroPlugin', (plugin: unknown) => plugin)
  vi.spyOn(console, 'info').mockImplementation(() => {})

  vi.stubGlobal('fetch', async (url: string) => Response.json(url.includes('/students/') ? [] : {}))
  const isLoaded = () => storage.has('idMapping')

  type RequestHook = (event: { path: string }) => Promise<void>
  let onRequest!: RequestHook
  const nitroApp = {
    hooks: { hook: (_name: string, fn: RequestHook) => {
      onRequest = fn
    } },
  }
  // Imported here because the module calls defineNitroPlugin, stubbed above, when it loads
  const plugin = (await import('~/server/plugins/db')).default as unknown as (app: typeof nitroApp) => Promise<void>
  const started = plugin(nitroApp)

  await onRequest({ path: '/favicon.ico' })
  expect(isLoaded()).toBe(false)

  await onRequest({ path: '/api/search' })
  expect(isLoaded()).toBe(true)
  await started
})
