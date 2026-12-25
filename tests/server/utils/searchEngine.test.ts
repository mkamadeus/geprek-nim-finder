import { describe, expect, it } from 'vitest'
import { createSearchEngine } from '~/server/utils/searchEngine'

const CODES = { 'EL': '132', 'IF': '135', 'MB': '190', 'SITH-S': '161', 'STEI-R': '165' }

// Invented students
const STUDENTS = [
  ['Budi Santoso', '16518901', '13518901'],
  ['Budiman Contoh', '16522902', '13522902'],
  ['Santoso Budi', '16518903', '13218903'],
  ['Setiabudi Contoh', '16522904', '13222904'],
  ['Bodi Contoh', '16522905', '13522905'],
  ['Yudistira Contoh', '16522906', '13522906'],
  ['Muhammad Contoh', '16120907', null],
  ['Mochamad Contoh', '16120908', null],
  ['Nur\'aini Contoh', '16120909', null],
  ['Manajer Lama', '19708910', '19008910'],
  ['Manajer Satu', '19718911', '19018911'],
  ['Manajer Dua', '19721912', '19021912'],
].map(([name, tpbID, majorID]) => ({ name, tpbID, majorID }) as Student)

const { search } = createSearchEngine(STUDENTS, CODES)
const names = (...args: Parameters<typeof search>) => search(...args).students.map(s => s.name)

describe('names', () => {
  it('ranks exact, prefix, partial, then fuzzy matches, whatever their age', () => {
    expect(names('budi')).toEqual([
      'Budi Santoso', 'Santoso Budi', 'Budiman Contoh', 'Setiabudi Contoh', 'Bodi Contoh',
    ])
  })

  it('requires every word, in any order', () => {
    expect(names('santoso budi')).toEqual(names('budi santoso'))
    expect(names('budi santoso')).toHaveLength(2)
    expect(names('budi xqzwv')).toEqual([])
  })

  it('tolerates typos and spelling variants', () => {
    expect(names('muhamad')).toEqual(['Muhammad Contoh', 'Mochamad Contoh'])
    expect(names('santsoo')).toEqual(['Santoso Budi', 'Budi Santoso'])
  })

  it('ignores punctuation and case', () => {
    expect(names('NURAINI')).toEqual(['Nur\'aini Contoh'])
    expect(names('nur\'aini')).toEqual(['Nur\'aini Contoh'])
  })

  it('only matches the start of a word for short input', () => {
    expect(names('ud')).toEqual([])
    expect(names('yud')).toEqual(['Yudistira Contoh'])
  })
})

describe('codes, years and NIMs', () => {
  it('narrows a name by code and year', () => {
    expect(names('budi if18')).toEqual(['Budi Santoso'])
    expect(names('if 2018')).toEqual(['Budi Santoso'])
    expect(names('if18 el18')).toEqual(['Budi Santoso', 'Santoso Budi'])
  })

  it('reads a number next to a name as the admission year', () => {
    expect(names('budi 18')).toEqual(['Budi Santoso', 'Santoso Budi'])
    expect(names('budi 2018')).toEqual(names('budi 18'))
  })

  it('matches full and partial NIMs, best match first', () => {
    expect(names('13518901')).toEqual(['Budi Santoso'])
    expect(names('16518')).toEqual(['Budi Santoso', 'Santoso Budi'])
    expect(names('contoh 902')).toEqual(['Budiman Contoh'])
  })

  it('accepts hyphenated faculty codes', () => {
    expect(names('stei-r18')).toHaveLength(2)
    expect(names('contoh', ['SITH-S20'])).toHaveLength(3)
  })

  it('shifts SBM years by 3 only when useSBMYear is on', () => {
    const on = { yearLimit: 2000, useSBMYear: true }
    expect(names('mb21', [], on)).toEqual(['Manajer Satu'])
    expect(names('mb21')).toEqual(['Manajer Dua'])
    expect(names('', ['MB21'], on)).toEqual(['Manajer Satu'])
    // 11 - 3 has to become "08", not "8"
    expect(names('mb11', [], on)).toEqual(['Manajer Lama'])
  })
})

describe('chips and limits', () => {
  it('requires every chip, with or without a query', () => {
    expect(names('', ['IF18'])).toEqual(['Budi Santoso'])
    expect(names('budi', ['IF22'])).toEqual(['Budiman Contoh', 'Bodi Contoh'])
    expect(names('', ['IF18', 'EL18'])).toEqual([])
  })

  it('returns nothing without anything to search for', () => {
    expect(names('')).toEqual([])
    expect(names('---', ['IF18'])).toEqual([])
  })

  it('does not drop an unknown code', () => {
    expect(names('zz18', ['IF18'])).toEqual([])
  })

  it('applies the year limit', () => {
    expect(names('manajer')).toEqual(['Manajer Dua', 'Manajer Satu'])
    expect(names('manajer', [], { yearLimit: 2019 })).toEqual(['Manajer Dua'])
  })

  it('handles words that are also Object property names', () => {
    expect(names('constructor')).toEqual([])
    expect(names('constructor18')).toEqual([])
  })
})

describe('highlights', () => {
  // The marked parts of the first result
  function marked(query: string, chips?: string[]) {
    const { students, highlight } = search(query, chips)
    const { name, tpbID, majorID, highlights } = highlight(students[0]!)
    const cut = (text: string, ranges: TextRange[]) => ranges.map(([start, end]) => text.slice(start, end))
    return {
      name: cut(name, highlights.name),
      tpbID: cut(tpbID, highlights.tpbID),
      majorID: cut(majorID ?? '', highlights.majorID),
    }
  }

  it('marks the typed part of a name, or the whole word for a typo', () => {
    expect(marked('santoso budi').name).toEqual(['Budi', 'Santoso'])
    expect(marked('budim').name).toEqual(['Budim'])
    expect(marked('setiabud').name).toEqual(['Setiabud'])
    expect(marked('muhamad').name).toEqual(['Muhammad'])
  })

  it('keeps positions right around punctuation', () => {
    expect(marked('nuraini').name).toEqual(['Nur\'aini'])
    expect(marked('nura').name).toEqual(['Nur\'a'])
  })

  it('merges overlapping matches', () => {
    expect(marked('bud budi 18').name).toEqual(['Budi'])
    expect(marked('16518 518901').tpbID).toEqual(['16518901'])
  })

  it('marks NIMs by number and by code', () => {
    expect(marked('8901')).toEqual({ name: [], tpbID: ['8901'], majorID: ['8901'] })
    expect(marked('if18')).toEqual({ name: [], tpbID: [], majorID: ['13518'] })
  })

  it('marks nothing for chips', () => {
    expect(marked('', ['IF18'])).toEqual({ name: [], tpbID: [], majorID: [] })
  })
})
