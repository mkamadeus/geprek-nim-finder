import Fuse from 'fuse.js'
import { calculateAgeMultiplier, getStudentYear } from '../repository/student'

// Words shorter than this only match the start of a name, anything looser matches almost everyone
const MIN_FUZZY_LENGTH = 4
// Every word costs a pass over all known names, so cap what one request can ask for
const MAX_TOKENS = 8

const DEFAULT_YEAR_LIMIT = 2016

// SBM years are written 3 years after the admission year in the NIM
const SBM_CODES = ['190', '192', '197']
const SBM_YEAR_OFFSET = 3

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
  recency: number
  words: number[] // indices into the vocabulary
}

interface ParsedQuery {
  words: string[]
  numbers: string[]
  years: number[]
  prefixes: string[]
}

export interface SearchMatches {
  students: Student[]
  // Only the students on the requested page need this, so it isn't done for every match
  highlight: (student: Student) => SearchResult
}

export interface SearchEngine {
  search: (query: string, chips?: string[], settings?: Partial<SearchConfig>) => SearchMatches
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
  codeToID: Record<string, string>,
): SearchEngine {
  const codes = new Map(Object.entries(codeToID))

  // Names share most of their words, so matching the distinct words once per query
  // is much cheaper than matching every full name
  const wordIndices = new Map<string, number>()
  const entries: Entry[] = students.map(student => {
    const year = getStudentYear(student)
    return {
      student,
      year,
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
  const fuse = new Fuse(vocabulary, {
    includeScore: true,
    ignoreFieldNorm: true,
    shouldSort: false,
    threshold: 0.3,
  })

  function parse(query: string, useSBMYear?: boolean): ParsedQuery {
    const prefixes: string[] = []

    // take known codes out of the query, e.g. "if18", "if2018", "if 18", "if 2018", "stei-r18"
    const rest = query.replace(
      /([A-Z]{2,}(?:-[A-Z])?)\s?(?:20)?(\d{2})\b/gi,
      (match, code: string, yearSuffix: string) => {
        const id = codes.get(code.toUpperCase())
        if (!id) return match

        const offset = useSBMYear && SBM_CODES.includes(id) ? SBM_YEAR_OFFSET : 0
        const year = (Number.parseInt(yearSuffix, 10) - offset + 100) % 100
        prefixes.push(id + year.toString().padStart(2, '0'))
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
      prefixes,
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
    for (const { item: word, refIndex, score = 0 } of fuse.search(token)) {
      if (word === token) {
        scores[refIndex] = EXACT
      } else if (word.startsWith(token)) {
        scores[refIndex] = STARTS_WITH
      } else if (word.includes(token)) {
        scores[refIndex] = CONTAINS
      } else if (
        // without these, "budi" also finds "yudistira"
        word[0] === token[0]
        && Math.abs(word.length - token.length) <= maxLengthDifference
      ) {
        scores[refIndex] = FUZZY * (1 - score)
      }
    }
    return scores
  }

  function search(
    query: string,
    chips: string[] = [],
    settings: Partial<SearchConfig> = {},
  ): SearchMatches {
    const { yearLimit = DEFAULT_YEAR_LIMIT, useSBMYear, prioritizeNewerStudents = true } = settings
    const { words, numbers, years, prefixes } = parse(query, useSBMYear)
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

    const isEmpty = words.length + numbers.length + prefixes.length === 0
    if (isEmpty && (query.trim() !== '' || chips.length === 0)) return { students: [], highlight }

    const chipPrefixes = chips.map(chip => parse(chip, useSBMYear).prefixes)
    const matches: { entry: Entry, score: number }[] = []

    for (const entry of entries) {
      const { student, year } = entry
      if (year < yearLimit) continue
      if (years.length > 0 && !years.includes(year)) continue
      if (prefixes.length > 0 && !hasPrefix(student, prefixes)) continue
      if (!chipPrefixes.every(chip => hasPrefix(student, chip))) continue

      const score = scoreEntry(entry, wordScores, numbers)
      if (score === undefined) continue
      matches.push({ entry, score: prioritizeNewerStudents ? score + entry.recency : score })
    }

    const students = matches
      .sort((a, b) =>
        b.score - a.score
        || (prioritizeNewerStudents ? b.entry.year - a.entry.year : 0)
        || compareNames(a.entry.student.name, b.entry.student.name),
      )
      .map(({ entry }) => entry.student)
    return { students, highlight }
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

function hasPrefix({ tpbID, majorID }: Student, prefixes: string[]): boolean {
  return prefixes.some(prefix => tpbID.startsWith(prefix) || majorID?.startsWith(prefix))
}

function compareNames(a: string, b: string): number {
  if (a === b) return 0
  return a < b ? -1 : 1
}

// Built once by the db plugin, before any API request is served
let engine: SearchEngine | undefined

export function setSearchEngine(value: SearchEngine): void {
  engine = value
}

export function getSearchEngine(): SearchEngine {
  if (!engine) throw new Error('Search engine is not ready')
  return engine
}
