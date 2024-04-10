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
    settings?: Settings
  }

  interface SearchResponseBody {
    results: Student[]
    metadata: {
      page: number
      totalPages: number
      totalResults: number
    }
  }

  type SearchConfig = Settings
}

export {}
