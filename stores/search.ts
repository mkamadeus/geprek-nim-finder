import { searchStudents } from '~/search/client'

const MIN_QUERY_LENGTH = 2

export const useSearch = defineStore('search', () => {
  const settings = useSettings()

  const query = ref('')
  const savedQuery = useLocalStorage('geprek-query', '')
  const chips = ref<string[]>([])
  const pagination = ref({
    page: 1,
    showing: 0,
    total: 0,
  })
  const isTyping = ref(false)
  const isLoading = ref(false)
  const hasError = ref(false)
  const result = ref<SearchResult[]>([])

  // a chip is enough to search on, even without a query
  const isSearchable = computed(
    () => query.value.trim().length >= MIN_QUERY_LENGTH || chips.value.length > 0,
  )

  // only the newest request may change the state, slower older ones are ignored
  let latestRequest = 0

  function getResult() {
    return result.value
  }

  function clearResult() {
    result.value = []
    pagination.value = { page: 1, showing: 0, total: 0 }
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
        // a copy, because reactive arrays can't be sent to the worker
        chips: [...chips.value],
        settings: {
          yearLimit: settings.yearLimit,
          useSBMYear: settings.useSBMYear,
        },
      })
      if (request !== latestRequest) return

      result.value = page === 1 ? results : [...result.value, ...results]
      pagination.value = {
        page,
        showing: result.value.length,
        total: metadata.totalResults,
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

  async function addChip(chip: string) {
    if (chips.value.includes(chip)) return
    chips.value.push(chip)
    await search()
  }

  async function removeChip(index: number) {
    chips.value.splice(index, 1)
    await search()
  }

  // prerendering can't read localStorage, so only call this once the page is mounted
  async function restore() {
    if (!query.value) query.value = savedQuery.value
    if (isTyping.value || result.value.length === 0) await search()
  }

  watch(query, () => {
    savedQuery.value = query.value
  })
  watch(() => [settings.yearLimit, settings.useSBMYear], search)

  return {
    query,
    chips,
    pagination,
    isTyping,
    isLoading,
    hasError,
    result,
    isSearchable,
    getResult,
    resetResult,
    search,
    restore,
    fetchNextPage,
    addChip,
    removeChip,
  }
})
