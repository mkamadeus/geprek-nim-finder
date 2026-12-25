import { getSearchCache } from '../utils/cache'
import { getSearchEngine } from '../utils/searchEngine'

const LIMIT = 10

export default defineEventHandler(async event => {
  const { query, chips = [], page, settings }: SearchRequestBody = await readBody(event)

  const cache = getSearchCache()
  const cacheKey = cache.generateKey(query, chips, page, settings)
  const cachedResult = cache.get(cacheKey)
  if (cachedResult) return cachedResult

  const { students, highlight } = getSearchEngine().search(query, chips, settings)
  const response: SearchResponseBody = {
    results: students.slice((page - 1) * LIMIT, page * LIMIT).map(highlight),
    metadata: {
      page,
      totalPages: Math.ceil(students.length / LIMIT),
      totalResults: students.length,
    },
  }

  cache.set(cacheKey, response)
  return response
})
