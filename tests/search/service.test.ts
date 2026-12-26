import { afterEach, beforeEach, expect, it, vi } from 'vitest'

// Invented students, whose names run in the opposite order of their NIMs
const STUDENTS = Array.from({ length: 12 }, (_, i) => [
  `Budi Contoh ${String.fromCharCode(65 + i)}`,
  `165189${21 - i}`,
  `135189${21 - i}`,
])

let failingFile: string | undefined

beforeEach(() => {
  // The loaded engine is kept in the module, so every test imports a fresh copy
  vi.resetModules()
  failingFile = undefined
  vi.stubGlobal('fetch', async (url: string) => {
    if (failingFile && url.endsWith(failingFile)) return new Response(null, { status: 500 })
    if (url.endsWith('/students/18.json')) return Response.json(STUDENTS)
    return Response.json(url.includes('/students/') ? [] : {})
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

it('splits results into pages of 10', async () => {
  const { searchPage } = await import('~/search/service')
  const first = await searchPage({ query: 'budi', page: 1 })
  const second = await searchPage({ query: 'budi', page: 2 })

  expect(first.results).toHaveLength(10)
  expect(first.metadata).toEqual({ page: 1, totalPages: 2, totalResults: 12, hiddenByLimit: 0 })
  expect(second.results).toHaveLength(2)
  expect(second.metadata).toEqual({ page: 2, totalPages: 2, totalResults: 12, hiddenByLimit: 0 })
  expect(new Set([...first.results, ...second.results].map(s => s.tpbID)).size).toBe(12)
})

it('continues the sorted order on the next page', async () => {
  const { searchPage } = await import('~/search/service')
  const pages = await Promise.all([1, 2].map(page => searchPage({ query: 'budi', page, sort: 'nim' })))

  const majorIDs = pages.flatMap(({ results }) => results.map(s => s.majorID))
  expect(majorIDs).toEqual(Array.from({ length: 12 }, (_, i) => `135189${10 + i}`))
})

it('fails if one student file is missing, then retries on the next search', async () => {
  const { searchPage } = await import('~/search/service')
  failingFile = '/students/20.json'
  await expect(searchPage({ query: 'budi', page: 1 })).rejects.toThrow('/students/20.json: 500')

  failingFile = undefined
  const { metadata } = await searchPage({ query: 'budi', page: 1 })
  expect(metadata.totalResults).toBe(12)
})
