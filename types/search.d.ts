declare global {
  interface Query {
    keywords: string[]
    chips: Chip[]
  }

  interface Chip {
    name: string
  }

  interface SearchRequestBody {
    query: string
    page: number
    chips?: string[]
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
    }
  }

  interface SearchConfig extends Pick<Settings, 'yearLimit' | 'useSBMYear'> {
    prioritizeNewerStudents?: boolean
  }
}

export {}
