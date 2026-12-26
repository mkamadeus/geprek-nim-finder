import { loadEngine, searchPage } from './service'

export interface SearchWorkerRequest {
  id: number
  request: SearchRequestBody
}

export type SearchWorkerResponse
  = | { id: number, response: SearchResponseBody }
    | { id: number, error: string }

// Start downloading right away. If it fails, the next search retries and reports the error
loadEngine().catch(() => {})

self.addEventListener('message', async ({ data }: MessageEvent<SearchWorkerRequest>) => {
  const { id, request } = data
  let message: SearchWorkerResponse
  try {
    message = { id, response: await searchPage(request) }
  } catch (error) {
    message = { id, error: error instanceof Error ? error.message : String(error) }
  }
  self.postMessage(message)
})
