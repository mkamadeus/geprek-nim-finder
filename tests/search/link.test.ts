import { describe, expect, it } from 'vitest'
import { type SearchLink, decodeSearchLink, encodeSearchLink } from '~/search/link'

const LINK: SearchLink = {
  query: 'budi',
  filters: { origins: ['135', '132'], years: [2018, 2019] },
  sort: 'relevance',
  settings: { yearLimit: 2016, useSBMYear: false },
}

describe('encodeSearchLink', () => {
  it('writes a readable link and leaves out what is empty or default', () => {
    expect(encodeSearchLink(LINK)).toBe('#q=budi&origin=135,132&year=18,19&limit=2016&sbm=0')
    expect(encodeSearchLink({ ...LINK, query: ' ', filters: { origins: [], years: [2018] }, sort: 'nim' }))
      .toBe('#year=18&sort=nim&limit=2016&sbm=0')
  })
})

describe('decodeSearchLink', () => {
  // what the router does before the page sees the hash
  const open = (hash: string) => decodeSearchLink(decodeURIComponent(hash))

  it('restores everything, whatever the query contains', () => {
    const link: SearchLink = {
      ...LINK,
      query: 'budi & réna, #1 50%+ %26',
      sort: 'newest',
      settings: { yearLimit: 2014, useSBMYear: true },
    }
    expect(open(encodeSearchLink(link))).toEqual(link)
  })

  it('drops invalid and repeated values', () => {
    const hash = '#q=budi&origin=135,x,1355,135&year=18,12,27,abc,18,26&sort=random&limit=1999&sbm=2'
    expect(decodeSearchLink(hash)).toEqual({
      ...LINK,
      filters: { origins: ['135'], years: [2018, 2026] },
    })
  })

  it('is null if there is nothing to search for', () => {
    for (const hash of ['', '#foo', '#limit=2016', '#q=%20&origin=x']) {
      expect(decodeSearchLink(hash)).toBeNull()
    }
  })
})
