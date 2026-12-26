import { fetchCodeToID, fetchStudents } from './data'
import { createSearchEngine, type SearchEngine } from './engine'

const LIMIT = 10

let engine: Promise<SearchEngine> | undefined

export function loadEngine(): Promise<SearchEngine> {
  engine ??= createEngine().catch(error => {
    // let the next call try again
    engine = undefined
    throw error
  })
  return engine
}

async function createEngine(): Promise<SearchEngine> {
  const [students, codeToID] = await Promise.all([fetchStudents(), fetchCodeToID()])
  return createSearchEngine(students, codeToID)
}

export async function searchPage(
  { query, chips = [], page, settings }: SearchRequestBody,
): Promise<SearchResponseBody> {
  const { search } = await loadEngine()
  const { students, highlight } = search(query, chips, settings)
  return {
    results: students.slice((page - 1) * LIMIT, page * LIMIT).map(highlight),
    metadata: {
      page,
      totalPages: Math.ceil(students.length / LIMIT),
      totalResults: students.length,
    },
  }
}
