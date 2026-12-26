import type { SearchWorkerRequest, SearchWorkerResponse } from './worker'

interface PendingSearch {
  resolve: (response: SearchResponseBody) => void
  reject: (error: Error) => void
}

// This file is also loaded while prerendering, so only create the worker on demand
let worker: Worker | undefined
let lastId = 0
const pending = new Map<number, PendingSearch>()

function getWorker(): Worker {
  if (worker) return worker

  // Vite only bundles the worker if this expression stays in one piece
  worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })

  worker.onmessage = ({ data }: MessageEvent<SearchWorkerResponse>) => {
    const search = pending.get(data.id)
    if (!search) return
    pending.delete(data.id)
    if ('error' in data) search.reject(new Error(data.error))
    else search.resolve(data.response)
  }

  worker.onerror = () => {
    for (const { reject } of pending.values()) reject(new Error('Search worker failed'))
    pending.clear()
    // the next search starts a new one
    worker?.terminate()
    worker = undefined
  }

  return worker
}

// Starts downloading the student data, so the first search doesn't have to wait for all of it
export function preloadSearch(): void {
  getWorker()
}

export async function searchStudents(request: SearchRequestBody): Promise<SearchResponseBody> {
  const { promise, resolve, reject } = Promise.withResolvers<SearchResponseBody>()
  lastId += 1
  const message: SearchWorkerRequest = { id: lastId, request }
  // throws if the request can't be cloned, so only wait for an answer after this
  getWorker().postMessage(message)
  pending.set(message.id, { resolve, reject })
  return promise
}
