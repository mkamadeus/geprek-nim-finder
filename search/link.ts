import { ADMISSION_YEARS, SBM_YEAR_OFFSET } from './constants'

export interface SearchLink {
  query: string
  filters: SearchFilters
  sort: SearchSort
  settings: Pick<SearchConfig, 'yearLimit' | 'useSBMYear'>
}

const DEFAULT_YEAR_LIMIT = 2016
const SORTS: SearchSort[] = ['relevance', 'name', 'nim', 'newest', 'oldest']

// For example "#q=budi&origin=135,132&year=18,19&limit=2016&sbm=0"
export function encodeSearchLink({ query, filters, sort, settings }: SearchLink): string {
  const params = new URLSearchParams()
  if (query.trim()) params.set('q', query.trim())
  if (filters.origins.length > 0) params.set('origin', filters.origins.join(','))
  if (filters.years.length > 0) {
    params.set('year', filters.years.map(year => String(year).slice(-2)).join(','))
  }
  if (sort !== 'relevance') params.set('sort', sort)
  params.set('limit', String(settings.yearLimit))
  params.set('sbm', settings.useSBMYear ? '1' : '0')
  // The router decodes the hash once before the page can read it, so the characters that
  // have a meaning in here ("&", "+", and "%") are encoded twice
  return `#${params.toString().replaceAll('%2C', ',').replace(/%(?=26|2B|25)/g, '%25')}`
}

// Takes the hash as the router gives it, decoded once. Links can be edited or outdated,
// so anything invalid is left out
export function decodeSearchLink(hash: string): SearchLink | null {
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  const list = (key: string) => [...new Set(params.get(key)?.split(',') ?? [])]

  const query = params.get('q')?.trim() ?? ''
  const origins = list('origin').filter(id => /^\d{3}$/.test(id)) as OriginID[]
  const years = list('year')
    .filter(year => /^\d{2}$/.test(year))
    .map(year => 2000 + Number.parseInt(year, 10))
    .filter(year => year >= ADMISSION_YEARS[0]! && year <= ADMISSION_YEARS.at(-1)! + SBM_YEAR_OFFSET)
  if (!query && origins.length + years.length === 0) return null

  const yearLimit = Number(params.get('limit'))
  return {
    query,
    filters: { origins, years },
    sort: SORTS.find(sort => sort === params.get('sort')) ?? 'relevance',
    settings: {
      yearLimit: ADMISSION_YEARS.includes(yearLimit) ? yearLimit : DEFAULT_YEAR_LIMIT,
      useSBMYear: params.get('sbm') === '1',
    },
  }
}
