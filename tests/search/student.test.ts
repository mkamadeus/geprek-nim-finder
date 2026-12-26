import { describe, it, expect, beforeEach, vi } from 'vitest'

import { getStudentYear, calculateAgeMultiplier } from '~/search/student'

describe('Student Repository - Year-based Functions', () => {
  beforeEach(() => {
    // Mock current year to 2024 for consistent testing
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-01-01'))
  })

  describe('getStudentYear', () => {
    it('should extract year from majorID when available', () => {
      const student: Student = {
        name: 'John Doe',
        tpbID: '16521001',
        majorID: '13522001',
      }

      const year = getStudentYear(student)
      expect(year).toBe(2022)
    })

    it('should extract year from tpbID when majorID is null', () => {
      const student: Student = {
        name: 'Jane Smith',
        tpbID: '16523002',
        majorID: null,
      }

      const year = getStudentYear(student)
      expect(year).toBe(2023)
    })

    it('should handle different faculty codes correctly', () => {
      const testCases = [
        { id: '16018001', expectedYear: 2018 },
        { id: '16519002', expectedYear: 2019 },
        { id: '19723006', expectedYear: 2023 },
      ] as const

      testCases.forEach(({ id, expectedYear }) => {
        expect(getStudentYear({ name: 'Test Student', tpbID: id, majorID: null })).toBe(expectedYear)
      })
    })
  })

  describe('calculateAgeMultiplier', () => {
    it('should return 1.0 for current year students', () => {
      const multiplier = calculateAgeMultiplier(2024)
      expect(multiplier).toBe(1.0)
    })

    it('should apply exponential decay for older students', () => {
      const testCases = [
        { year: 2024, expectedMultiplier: 1.0 },
        { year: 2023, expectedMultiplier: 0.8 },
        { year: 2022, expectedMultiplier: 0.64 },
        { year: 2021, expectedMultiplier: 0.512 },
        { year: 2020, expectedMultiplier: 0.4096 },
      ]

      testCases.forEach(({ year, expectedMultiplier }) => {
        const multiplier = calculateAgeMultiplier(year)
        expect(multiplier).toBeCloseTo(expectedMultiplier, 4)
      })
    })

    it('should enforce minimum multiplier of 0.1', () => {
      // Very old students should get minimum multiplier
      const veryOldMultiplier = calculateAgeMultiplier(2000)
      expect(veryOldMultiplier).toBe(0.1)

      const extremelyOldMultiplier = calculateAgeMultiplier(1990)
      expect(extremelyOldMultiplier).toBe(0.1)
    })
  })
})
