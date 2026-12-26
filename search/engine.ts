import Fuse from 'fuse.js'
import { FACULTY_SPLITS, SBM_CODES, SBM_YEAR_OFFSET } from './constants'
import { calculateAgeMultiplier, getStudentYear } from './student'

// Words shorter than this only match the start of a name, anything looser matches almost everyone
const MIN_FUZZY_LENGTH = 4
// Every word costs a pass over all known names, so cap what one request can ask for
const MAX_TOKENS = 8

const DEFAULT_YEAR_LIMIT = 2016

// The gaps between these are larger than MAX_RECENCY_BONUS, so a newer student
// never outranks a better match
const EXACT = 1
const STARTS_WITH = 0.9
const CONTAINS = 0.8
const FUZZY = 0.7
const MAX_RECENCY_BONUS = 0.05
// Prefer matches on earlier words of the name
const POSITION_PENALTY = 0.01
const MAX_POSITION_PENALTY = 0.03

interface Entry {
  student: Student
  year: number
  origins: string[] // ids of the major and the faculties the student belongs to
  isSBM: boolean
  recency: number
  words: number[] // indices into the vocabulary
}

interface Match {
  entry: Entry
  score: number
  displayedYear: number
}

interface ParsedQuery {
  words: string[]
  numbers: string[]
  years: number[]
  codes: { origin: string, year: number }[]
}

export interface SearchOptions {
  filters?: SearchFilters
  sort?: SearchSort
  settings?: Partial<SearchConfig>
}

export interface SearchMatches {
  students: Student[]
  // Matches that are only left out because of the year limit
  hiddenByLimit: number
  // Only the students on the requested page need this, so it isn't done for every match
  highlight: (student: Student) => SearchResult
}

export interface SearchEngine {
  search: (query: string, options?: SearchOptions) => SearchMatches
}

export function toWords(text: string): string[] {
  return text
    .normalize('NFD')
    .toLowerCase()
    .split(/\s+/)
    .map(word => word.replace(/[^a-z0-9]/g, ''))
    .filter(word => word.length > 0)
}

export function createSearchEngine(
  students: Student[],
  majors: Pick<Major, 'id' | 'faculty' | 'shortName'>[],
  faculties: Pick<Faculty, 'id' | 'shortName'>[],
): SearchEngine {
  // Faculties come last, so they win over majors
  const originByCode = new Map<string, string>(
    [...majors, ...faculties].map(({ shortName, id }) => [shortName, id]),
  )
  const facultyByMajor = new Map<string, string>(majors.map(({ id, faculty }) => [id, faculty]))

  // The first 3 digits of the major NIM if they are known, otherwise those of the faculty NIM
  function getCode({ tpbID, majorID }: Student): string {
    const majorCode = majorID?.slice(0, 3)
    return majorCode && facultyByMajor.has(majorCode) ? majorCode : tpbID.slice(0, 3)
  }

  function getOrigins(code: string, year: number): string[] {
    const faculty = facultyByMajor.get(code)
    if (faculty) return [code, faculty]
    const split = FACULTY_SPLITS.find(split => split.code === code && year <= split.lastYear)
    return split?.faculties ?? [code]
  }

  // Names share most of their words, so matching the distinct words once per query
  // is much cheaper than matching every full name
  const wordIndices = new Map<string, number>()
  const entries: Entry[] = students.map(student => {
    const year = getStudentYear(student)
    const code = getCode(student)
    return {
      student,
      year,
      origins: getOrigins(code, year),
      isSBM: SBM_CODES.includes(code),
      recency: calculateAgeMultiplier(year) * MAX_RECENCY_BONUS,
      words: toWords(student.name).map(word => {
        const known = wordIndices.get(word)
        if (known !== undefined) return known
        const index = wordIndices.size
        wordIndices.set(word, index)
        return index
      }),
    }
  })
  const vocabulary = [...wordIndices.keys()]

  function parse(query: string, useSBMYear?: boolean): ParsedQuery {
    const codes: ParsedQuery['codes'] = []

    // take known codes out of the query, e.g. "if18", "if2018", "if 18", "if 2018", "stei-r18"
    const rest = query.replace(
      /([A-Z]{2,}(?:-[A-Z])?)\s?(?:20)?(\d{2})\b/gi,
      (match, code: string, yearSuffix: string) => {
        const origin = originByCode.get(code.toUpperCase())
        if (!origin) return match

        const offset = useSBMYear && SBM_CODES.includes(origin) ? SBM_YEAR_OFFSET : 0
        const year = 2000 + (Number.parseInt(yearSuffix, 10) - offset + 100) % 100
        codes.push({ origin, year })
        return ' '
      },
    )

    const tokens = [...new Set(toWords(rest))].slice(0, MAX_TOKENS)
    const words = tokens.filter(token => !/^\d+$/.test(token))
    const digits = tokens.filter(token => /^\d+$/.test(token))
    // next to a name, "18" and "2018" are an admission year rather than a part of the NIM
    const isYear = (token: string) => words.length > 0 && /^(?:20)?\d{2}$/.test(token)

    return {
      words,
      codes,
      numbers: digits.filter(token => !isYear(token)),
      years: digits.filter(isYear).map(token => 2000 + Number.parseInt(token.slice(-2), 10)),
    }
  }

  // Score every known word against one word of the query, 0 means no match
  function scoreVocabulary(token: string): Float64Array {
    const scores = new Float64Array(vocabulary.length)

    if (token.length < MIN_FUZZY_LENGTH) {
      vocabulary.forEach((word, index) => {
        if (word === token) scores[index] = EXACT
        else if (word.startsWith(token)) scores[index] = STARTS_WITH
      })
      return scores
    }

    const maxLengthDifference = token.length < 6 ? 1 : 2
    // Fuse is slow, so only give it words that could count as a typo:
    // without these limits, "budi" also finds "yudistira"
    const candidates: { word: string, index: number }[] = []
    vocabulary.forEach((word, index) => {
      if (word === token) scores[index] = EXACT
      else if (word.startsWith(token)) scores[index] = STARTS_WITH
      else if (word.includes(token)) scores[index] = CONTAINS
      else if (
        word[0] === token[0]
        && Math.abs(word.length - token.length) <= maxLengthDifference
      ) candidates.push({ word, index })
    })

    const fuse = new Fuse(candidates, {
      keys: ['word'],
      includeScore: true,
      ignoreFieldNorm: true,
      shouldSort: false,
      threshold: 0.3,
    })
    for (const { item, score = 0 } of fuse.search(token)) {
      scores[item.index] = FUZZY * (1 - score)
    }
    return scores
  }

  function search(
    query: string,
    { filters = { origins: [], years: [] }, sort = 'relevance', settings = {} }: SearchOptions = {},
  ): SearchMatches {
    const { yearLimit = DEFAULT_YEAR_LIMIT, useSBMYear, prioritizeNewerStudents = true } = settings
    const { words, numbers, years, codes } = parse(query, useSBMYear)
    const prefixes = codes.map(({ origin, year }) => `${origin}${String(year).slice(-2)}`)
    const wordScores = words.map(scoreVocabulary)

    function highlight(student: Student): SearchResult {
      const name = [...student.name.matchAll(/\S+/g)].flatMap(({ 0: word, index }) => {
        const { text, positions } = normalizeWithPositions(word)
        const wordIndex = wordIndices.get(text)
        if (wordIndex === undefined) return []

        return words.flatMap((token, i): TextRange[] => {
          if (!wordScores[i]?.[wordIndex]) return []
          // mark the typed part, or the whole word if it only matches loosely
          const start = text.indexOf(token)
          const [first, last] = start === -1
            ? [0, text.length - 1]
            : [start, start + token.length - 1]
          return [[index + positions[first]!, index + positions[last]! + 1]]
        })
      })
      const { tpbID, majorID } = student

      return {
        ...student,
        highlights: {
          name: mergeRanges(name),
          tpbID: highlightNIM(tpbID, numbers, prefixes),
          majorID: majorID ? highlightNIM(majorID, numbers, prefixes) : [],
        },
      }
    }

    const isEmpty = words.length + numbers.length + codes.length === 0
    const hasFilters = filters.origins.length + filters.years.length > 0
    if (isEmpty && (query.trim() !== '' || !hasFilters)) {
      return { students: [], hiddenByLimit: 0, highlight }
    }

    // Asking for a year is more specific than the general limit
    const hasLimit = filters.years.length + years.length + codes.length === 0
    let hiddenByLimit = 0
    const matches: Match[] = []

    for (const entry of entries) {
      const { year, origins, isSBM } = entry
      const displayedYear = useSBMYear && isSBM ? year + SBM_YEAR_OFFSET : year
      if (filters.origins.length > 0 && !filters.origins.some(id => origins.includes(id))) continue
      if (filters.years.length > 0 && !filters.years.includes(displayedYear)) continue
      if (years.length > 0 && !years.includes(displayedYear)) continue
      if (
        codes.length > 0
        && !codes.some(code => code.year === year && origins.includes(code.origin))
      ) continue

      const score = scoreEntry(entry, wordScores, numbers)
      if (score === undefined) continue
      if (hasLimit && year < yearLimit) {
        hiddenByLimit += 1
        continue
      }
      matches.push({
        entry,
        score: prioritizeNewerStudents ? score + entry.recency : score,
        displayedYear,
      })
    }

    const byName = (a: Match, b: Match) =>
      compareText(a.entry.student.name, b.entry.student.name)
    const comparators: Record<SearchSort, (a: Match, b: Match) => number> = {
      relevance: (a, b) =>
        b.score - a.score
        || (prioritizeNewerStudents ? b.entry.year - a.entry.year : 0)
        || byName(a, b),
      name: (a, b) => byName(a, b) || b.displayedYear - a.displayedYear,
      nim: (a, b) => compareText(getNIM(a.entry.student), getNIM(b.entry.student)),
      newest: (a, b) => b.displayedYear - a.displayedYear || byName(a, b),
      oldest: (a, b) => a.displayedYear - b.displayedYear || byName(a, b),
    }

    const students = matches
      .sort(comparators[sort])
      .map(({ entry }) => entry.student)
    return { students, hiddenByLimit, highlight }
  }

  return { search }
}

// The average score over all words and numbers, or undefined if one of them doesn't match
function scoreEntry(
  entry: Entry,
  wordScores: Float64Array[],
  numbers: string[],
): number | undefined {
  let total = 0

  for (const scores of wordScores) {
    let best = 0
    entry.words.forEach((word, position) => {
      const score = scores[word]
      if (!score) return
      best = Math.max(best, score - Math.min(position * POSITION_PENALTY, MAX_POSITION_PENALTY))
    })
    if (best === 0) return undefined
    total += best
  }

  for (const number of numbers) {
    const score = Math.max(
      scoreNIM(entry.student.tpbID, number),
      entry.student.majorID ? scoreNIM(entry.student.majorID, number) : 0,
    )
    if (score === 0) return undefined
    total += score
  }

  const count = wordScores.length + numbers.length
  return count === 0 ? 0 : total / count
}

function scoreNIM(nim: string, number: string): number {
  if (nim === number) return EXACT
  if (nim.startsWith(number)) return STARTS_WITH
  return nim.includes(number) ? CONTAINS : 0
}

// The word as toWords() returns it, with the position in the original of each character
function normalizeWithPositions(word: string): { text: string, positions: number[] } {
  let text = ''
  const positions: number[] = []
  for (let i = 0; i < word.length; i++) {
    for (const char of toWords(word.charAt(i)).join('')) {
      text += char
      positions.push(i)
    }
  }
  return { text, positions }
}

function highlightNIM(nim: string, numbers: string[], prefixes: string[]): TextRange[] {
  const ranges = prefixes
    .filter(prefix => nim.startsWith(prefix))
    .map((prefix): TextRange => [0, prefix.length])
  for (const number of numbers) {
    const start = nim.indexOf(number)
    if (start !== -1) ranges.push([start, start + number.length])
  }
  return mergeRanges(ranges)
}

function mergeRanges(ranges: TextRange[]): TextRange[] {
  const merged: TextRange[] = []
  for (const [start, end] of ranges.toSorted((a, b) => a[0] - b[0])) {
    const previous = merged.at(-1)
    if (previous && start <= previous[1]) previous[1] = Math.max(previous[1], end)
    else merged.push([start, end])
  }
  return merged
}

function getNIM({ tpbID, majorID }: Student): string {
  return majorID ?? tpbID
}

function compareText(a: string, b: string): number {
  if (a === b) return 0
  return a < b ? -1 : 1
}
