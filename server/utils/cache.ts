interface CacheEntry<T> {
  data: T
  timestamp: number
  ttl: number
}

export class SearchCache {
  private cache = new Map<string, CacheEntry<SearchResponseBody>>()
  private readonly DEFAULT_TTL = 5 * 60 * 1000 // 5 minutes

  generateKey(query: string, chips: string[], page: number, settings?: Partial<SearchConfig>): string {
    // Normalize the key to ensure consistent caching
    const normalizedQuery = query.toLowerCase().trim()
    const normalizedChips = chips
      .map(c => c.toLowerCase())
      .sort()
      .join(',')

    // Include relevant settings in cache key to ensure different settings don't share cache
    const settingsKey = settings
      ? JSON.stringify({
        yearLimit: settings.yearLimit,
        prioritizeNewerStudents: settings.prioritizeNewerStudents,
        useSBMYear: settings.useSBMYear,
      })
      : 'default'

    return `${normalizedQuery}:${normalizedChips}:${page}:${settingsKey}`
  }

  get(key: string): SearchResponseBody | null {
    const entry = this.cache.get(key)
    if (!entry || Date.now() > entry.timestamp + entry.ttl) {
      this.cache.delete(key)
      return null
    }
    return entry.data
  }

  set(key: string, data: SearchResponseBody, ttl = this.DEFAULT_TTL): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    })
  }

  clear(): void {
    this.cache.clear()
  }

  size(): number {
    return this.cache.size
  }

  // Clean expired entries
  cleanup(): void {
    const now = Date.now()
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.timestamp + entry.ttl) {
        this.cache.delete(key)
      }
    }
  }
}

// Global cache instance
let searchCache: SearchCache | null = null

export function getSearchCache(): SearchCache {
  if (!searchCache) {
    searchCache = new SearchCache()

    // Cleanup expired entries every 10 minutes
    setInterval(
      () => {
        searchCache?.cleanup()
      },
      10 * 60 * 1000,
    )
  }
  return searchCache
}
