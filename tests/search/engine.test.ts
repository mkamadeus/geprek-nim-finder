import { describe, expect, it } from 'vitest'
import { createSearchEngine } from '~/search/engine'

const MAJORS: Parameters<typeof createSearchEngine>[1] = [
  { id: '132', faculty: '165', shortName: 'EL' },
  { id: '135', faculty: '196', shortName: 'IF' },
  { id: '190', faculty: '197', shortName: 'MB' },
]
const FACULTIES: Parameters<typeof createSearchEngine>[2] = [
  { id: '161', shortName: 'SITH-S' },
  { id: '165', shortName: 'STEI-R' },
  { id: '196', shortName: 'STEI-K' },
  { id: '197', shortName: 'SBM' },
]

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
  ['Tanpa Jurusan Lama', '16518913', null],
  ['Tanpa Jurusan Baru', '16522914', null],
].map(([name, tpbID, majorID]) => ({ name, tpbID, majorID }) as Student)

const { search } = createSearchEngine(STUDENTS, MAJORS, FACULTIES)
const names = (...args: Parameters<typeof search>) => search(...args).students.map(s => s.name)

const IF = '135'
const EL = '132'
const filter = (origins: OriginID[], years: number[] = []) => ({ filters: { origins, years } })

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
    expect(names('16518')).toEqual(['Budi Santoso', 'Santoso Budi', 'Tanpa Jurusan Lama'])
    expect(names('contoh 902')).toEqual(['Budiman Contoh'])
  })

  it('accepts hyphenated faculty codes', () => {
    expect(names('sith-s20')).toHaveLength(3)
  })

  it('finds the majors of a faculty by its code', () => {
    expect(names('santoso stei-r18')).toEqual(['Santoso Budi'])
    expect(names('santoso stei-k18')).toEqual(['Budi Santoso'])
  })

  it('shifts SBM years by 3 only when useSBMYear is on', () => {
    const on = { yearLimit: 2000, useSBMYear: true }
    expect(names('mb21', { settings: on })).toEqual(['Manajer Satu'])
    expect(names('mb21')).toEqual(['Manajer Dua'])
    expect(names('sbm21', { settings: on })).toEqual(['Manajer Satu'])
    // 11 - 3 has to become "08", not "8"
    expect(names('mb11', { settings: on })).toEqual(['Manajer Lama'])
  })
})

describe('filters', () => {
  it('matches any chosen major and any chosen year', () => {
    expect(names('', filter([IF, EL], [2018]))).toEqual(['Budi Santoso', 'Santoso Budi'])
    expect(names('', filter([EL], [2018, 2022]))).toEqual(['Setiabudi Contoh', 'Santoso Budi'])
    expect(names('', filter([EL], [2020]))).toEqual([])
  })

  it('works with only majors or only years', () => {
    expect(names('', filter([EL]))).toEqual(['Setiabudi Contoh', 'Santoso Budi'])
    expect(names('', filter([], [2021]))).toEqual(['Manajer Dua'])
  })

  it('narrows a query', () => {
    expect(names('budi', filter([IF], [2022]))).toEqual(['Budiman Contoh', 'Bodi Contoh'])
    expect(names('if18', filter([EL]))).toEqual([])
  })

  it('puts STEI students without a major in both faculties until the split', () => {
    expect(names('tanpa', filter(['165']))).toEqual(['Tanpa Jurusan Baru', 'Tanpa Jurusan Lama'])
    expect(names('tanpa', filter(['196']))).toEqual(['Tanpa Jurusan Lama'])
  })

  it('uses the shown year for SBM', () => {
    const on = { useSBMYear: true }
    expect(names('', { ...filter(['190'], [2021]), settings: on })).toEqual(['Manajer Satu'])
    expect(names('', filter(['190'], [2021]))).toEqual(['Manajer Dua'])
    expect(names('manajer 2021', { settings: on })).toEqual(['Manajer Satu'])
  })
})

describe('sorting', () => {
  const sorted = (sort: SearchSort, query = 'budi') => names(query, { sort })

  it('sorts by name, then newest first', () => {
    expect(sorted('name')).toEqual([
      'Bodi Contoh', 'Budi Santoso', 'Budiman Contoh', 'Santoso Budi', 'Setiabudi Contoh',
    ])
    const twins = [['16518001', '13518001'], ['16522001', '13522001']]
      .map(([tpbID, majorID]) => ({ name: 'Kembar Contoh', tpbID, majorID }) as Student)
    const engine = createSearchEngine(twins, MAJORS, FACULTIES)
    expect(engine.search('kembar', { sort: 'name' }).students.map(s => s.tpbID))
      .toEqual(['16522001', '16518001'])
  })

  it('sorts by major NIM, or faculty NIM without a major', () => {
    expect(sorted('nim')).toEqual([
      'Santoso Budi', 'Setiabudi Contoh', 'Budi Santoso', 'Budiman Contoh', 'Bodi Contoh',
    ])
    expect(names('', { ...filter(['196'], [2018]), sort: 'nim' }))
      .toEqual(['Budi Santoso', 'Tanpa Jurusan Lama'])
  })

  it('sorts by year, then by name', () => {
    expect(sorted('newest')).toEqual([
      'Bodi Contoh', 'Budiman Contoh', 'Setiabudi Contoh', 'Budi Santoso', 'Santoso Budi',
    ])
    expect(sorted('oldest')).toEqual([
      'Budi Santoso', 'Santoso Budi', 'Bodi Contoh', 'Budiman Contoh', 'Setiabudi Contoh',
    ])
  })
})

describe('limits', () => {
  it('returns nothing without anything to search for', () => {
    expect(names('')).toEqual([])
    expect(names('---', filter([IF]))).toEqual([])
  })

  it('does not drop an unknown code', () => {
    expect(names('zz18', filter([IF], [2018]))).toEqual([])
  })

  it('applies the year limit and counts what it hides', () => {
    expect(names('manajer')).toEqual(['Manajer Dua', 'Manajer Satu'])
    expect(search('manajer').hiddenByLimit).toBe(1)
    const settings = { yearLimit: 2019 }
    expect(names('manajer', { settings })).toEqual(['Manajer Dua'])
    expect(search('manajer', { settings }).hiddenByLimit).toBe(2)
    expect(search('manajer', { ...filter([IF]), settings }).hiddenByLimit).toBe(0)
  })

  it('ignores the year limit once a year is chosen or typed', () => {
    const settings = { yearLimit: 2019 }
    expect(names('', { ...filter([IF], [2018]), settings })).toEqual(['Budi Santoso'])
    expect(names('if18', { settings })).toEqual(['Budi Santoso'])
    expect(names('manajer 18', { settings })).toEqual(['Manajer Satu'])
    expect(search('if18', { settings }).hiddenByLimit).toBe(0)
  })

  it('handles words that are also Object property names', () => {
    expect(names('constructor')).toEqual([])
    expect(names('constructor18')).toEqual([])
  })
})

describe('highlights', () => {
  // The marked parts of the first result
  function marked(...args: Parameters<typeof search>) {
    const { students, highlight } = search(...args)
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

  it('marks nothing for filters', () => {
    expect(marked('', filter([IF], [2018]))).toEqual({ name: [], tpbID: [], majorID: [] })
  })
})
