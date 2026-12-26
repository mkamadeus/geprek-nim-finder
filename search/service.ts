import { fetchFaculties, fetchMajors, fetchStudents } from './data'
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
  return createSearchEngine(
    ...await Promise.all([fetchStudents(), fetchMajors(), fetchFaculties()]),
  )
}

export async function searchPage(
  { query, page, filters, sort, settings }: SearchRequestBody,
): Promise<SearchResponseBody> {
  const { search } = await loadEngine()
  const { students, hiddenByLimit, highlight } = search(query, { filters, sort, settings })
  return {
    results: students.slice((page - 1) * LIMIT, page * LIMIT).map(highlight),
    metadata: {
      page,
      totalPages: Math.ceil(students.length / LIMIT),
      totalResults: students.length,
      hiddenByLimit,
    },
  }
}
