declare global {
  type OriginID = FacultyID | MajorID

  // A student has to match one of the origins and one of the years. Empty means any
  interface SearchFilters {
    origins: OriginID[]
    years: number[]
  }

  type SearchSort = 'relevance' | 'name' | 'nim' | 'newest' | 'oldest'

  interface SearchRequestBody {
    query: string
    page: number
    filters?: SearchFilters
    sort?: SearchSort
    settings?: Partial<SearchConfig>
  }

  // start and end (exclusive) of a match in a text
  type TextRange = [number, number]

  interface SearchResult extends Student {
    highlights: Record<'name' | 'tpbID' | 'majorID', TextRange[]>
  }

  interface SearchResponseBody {
    results: SearchResult[]
    metadata: {
      page: number
      totalPages: number
      totalResults: number
      // matches that are only left out because of the year limit
      hiddenByLimit: number
    }
  }

  interface SearchConfig extends Pick<Settings, 'yearLimit' | 'useSBMYear'> {
    prioritizeNewerStudents?: boolean
  }
}

export {}
