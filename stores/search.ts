import { searchStudents } from '~/search/client'
import { ADMISSION_YEARS } from '~/search/constants'
import type { SearchLink } from '~/search/link'

const MIN_QUERY_LENGTH = 2
const NO_FILTERS: SearchFilters = { origins: [], years: [] }

export const useSearch = defineStore('search', () => {
  const settings = useSettings()

  const query = ref('')
  const savedQuery = useLocalStorage('geprek-query', '')
  // Always replaced as a whole, never mutated
  const filters = ref<SearchFilters>(NO_FILTERS)
  const savedFilters = useLocalStorage<SearchFilters>('geprek-filters', NO_FILTERS)
  const sort = ref<SearchSort>('relevance')
  const savedSort = useLocalStorage<SearchSort>('geprek-sort', 'relevance')
  // Replace the user's settings until the page is reloaded or they change one of them
  const overrides = ref<Partial<SearchConfig>>({})
  const pagination = ref({
    page: 1,
    showing: 0,
    total: 0,
    hidden: 0,
  })
  const isTyping = ref(false)
  const isLoading = ref(false)
  const hasError = ref(false)
  const result = ref<SearchResult[]>([])

  const searchSettings = computed(() => ({
    yearLimit: settings.yearLimit,
    useSBMYear: settings.useSBMYear,
    ...overrides.value,
  }))
  const filterCount = computed(() => filters.value.origins.length + filters.value.years.length)

  // a filter is enough to search on, even without a query
  const isSearchable = computed(
    () => query.value.trim().length >= MIN_QUERY_LENGTH || filterCount.value > 0,
  )

  // only the newest request may change the state, slower older ones are ignored
  let latestRequest = 0

  function clearResult() {
    result.value = []
    pagination.value = { page: 1, showing: 0, total: 0, hidden: 0 }
  }

  function resetResult() {
    latestRequest += 1
    isLoading.value = false
    hasError.value = false
    clearResult()
  }

  async function fetchPage(page: number) {
    latestRequest += 1
    const request = latestRequest
    isLoading.value = true
    hasError.value = false

    try {
      const { results, metadata } = await searchStudents({
        query: query.value,
        page,
        // copies, because reactive values can't be sent to the worker
        filters: { origins: [...filters.value.origins], years: [...filters.value.years] },
        sort: sort.value,
        settings: { ...searchSettings.value },
      })
      if (request !== latestRequest) return

      result.value = page === 1 ? results : [...result.value, ...results]
      pagination.value = {
        page,
        showing: result.value.length,
        total: metadata.totalResults,
        hidden: metadata.hiddenByLimit,
      }
    } catch (error) {
      if (request !== latestRequest) return

      console.error('Failed to search:', error)
      if (page === 1) clearResult()
      hasError.value = true
    }
    isLoading.value = false
  }

  async function search() {
    isTyping.value = false
    if (isSearchable.value) await fetchPage(1)
    else resetResult()
  }

  async function fetchNextPage() {
    // the next page only makes sense for the query that is currently shown
    if (isLoading.value || isTyping.value) return
    await fetchPage(pagination.value.page + 1)
  }

  async function setFilters(change: Partial<SearchFilters>) {
    filters.value = { ...filters.value, ...change }
    await search()
  }

  async function clearFilters() {
    await setFilters(NO_FILTERS)
  }

  // Lasts as long as the other overrides, the saved limit stays the same
  async function showAllYears() {
    overrides.value = { ...overrides.value, yearLimit: ADMISSION_YEARS[0]! }
    await search()
  }

  async function setSort(value: SearchSort) {
    sort.value = value
    await search()
  }

  // Years past the last admission year only exist as SBM years
  function dropSBMYears({ origins, years }: SearchFilters): SearchFilters {
    if (searchSettings.value.useSBMYear) return { origins, years }
    return { origins, years: years.filter(year => ADMISSION_YEARS.includes(year)) }
  }

  let isRestored = false

  // prerendering can't read localStorage, so only call this once the page is mounted
  async function restore() {
    if (!isRestored) {
      isRestored = true
      filters.value = dropSBMYears(savedFilters.value)
      sort.value = savedSort.value
    }
    if (!query.value) query.value = savedQuery.value
    if (isTyping.value || result.value.length === 0) await search()
  }

  // Leaves the settings of whoever opens the link as they are
  async function openLink(link: SearchLink) {
    isRestored = true
    query.value = link.query
    filters.value = link.filters
    sort.value = link.sort
    overrides.value = link.settings
    await search()
  }

  watch(query, () => {
    savedQuery.value = query.value
  })
  watch(filters, () => {
    // Pinia also assigns the prerendered state on load, which must not replace what was saved
    if (isRestored) savedFilters.value = filters.value
  })
  watch(sort, () => {
    if (isRestored) savedSort.value = sort.value
  })
  watch(() => [settings.yearLimit, settings.useSBMYear], async () => {
    overrides.value = {}
    filters.value = dropSBMYears(filters.value)
    await search()
  })

  return {
    query,
    filters,
    filterCount,
    sort,
    searchSettings,
    pagination,
    isTyping,
    isLoading,
    hasError,
    result,
    isSearchable,
    search,
    restore,
    openLink,
    fetchNextPage,
    setFilters,
    clearFilters,
    setSort,
    showAllYears,
  }
})
