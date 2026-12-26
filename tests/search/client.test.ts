import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { SearchWorkerRequest, SearchWorkerResponse } from '~/search/worker'

class FakeWorker {
  static created: FakeWorker[] = []

  onmessage?: (event: { data: SearchWorkerResponse }) => void
  onerror?: () => void
  terminate = vi.fn()
  requests: SearchWorkerRequest[] = []

  constructor() {
    FakeWorker.created.push(this)
  }

  postMessage(message: SearchWorkerRequest) {
    this.requests.push(message)
  }
}

function respond(totalResults: number): SearchResponseBody {
  return { results: [], metadata: { page: 1, totalPages: 1, totalResults, hiddenByLimit: 0 } }
}

beforeEach(() => {
  // The worker is kept in the module, so every test imports a fresh copy
  vi.resetModules()
  FakeWorker.created = []
  vi.stubGlobal('Worker', FakeWorker)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

it('matches responses to requests, whatever order they arrive in', async () => {
  const { searchStudents } = await import('~/search/client')
  const first = searchStudents({ query: 'budi', page: 1 })
  const second = searchStudents({ query: 'santoso', page: 1 })

  const worker = FakeWorker.created[0]!
  const [a, b] = worker.requests
  worker.onmessage?.({ data: { id: b!.id, response: respond(2) } })
  worker.onmessage?.({ data: { id: a!.id, response: respond(1) } })

  expect((await first).metadata.totalResults).toBe(1)
  expect((await second).metadata.totalResults).toBe(2)
  expect(FakeWorker.created).toHaveLength(1)
})

it('rejects only the request that failed', async () => {
  const { searchStudents } = await import('~/search/client')
  const first = searchStudents({ query: 'budi', page: 1 })
  const second = searchStudents({ query: 'santoso', page: 1 })

  const worker = FakeWorker.created[0]!
  const [a, b] = worker.requests
  worker.onmessage?.({ data: { id: a!.id, error: 'no data' } })
  worker.onmessage?.({ data: { id: b!.id, response: respond(2) } })

  await expect(first).rejects.toThrow('no data')
  expect((await second).metadata.totalResults).toBe(2)
})

it('rejects everything when the worker crashes, then starts a new one', async () => {
  const { searchStudents } = await import('~/search/client')
  const first = searchStudents({ query: 'budi', page: 1 })
  const second = searchStudents({ query: 'santoso', page: 1 })
  const crashed = FakeWorker.created[0]!
  crashed.onerror?.()

  await expect(first).rejects.toThrow('Search worker failed')
  await expect(second).rejects.toThrow('Search worker failed')
  expect(crashed.terminate).toHaveBeenCalled()

  const third = searchStudents({ query: 'budi', page: 1 })
  const replacement = FakeWorker.created[1]!
  replacement.onmessage?.({ data: { id: replacement.requests[0]!.id, response: respond(3) } })
  expect((await third).metadata.totalResults).toBe(3)
})
