/**
 * Extract admission year from student ID
 * TPB ID format: [FacultyCode][YY][XXX] where YY is the last 2 digits of admission year
 * Major ID format: [MajorCode][YY][XXX] where YY is the last 2 digits of admission year
 */
export function getStudentYear(student: Student): number {
  // Use majorID if available, otherwise use tpbID
  const id = student.majorID || student.tpbID

  // The two digits before the 3-digit sequence number, e.g. "13522001" -> "22"
  const yearSuffix = id.match(/(\d{2})\d{3}$/)?.[1]
  if (!yearSuffix) {
    throw new Error(`Invalid student ID format: ${id}`)
  }

  const year = Number.parseInt(yearSuffix, 10)

  // Convert 2-digit year to 4-digit year
  // All years are assumed to be 20XX (2013-2099)
  return 2000 + year
}

/**
 * How recent an admission year is, from 1 for this year down to 0.1
 */
export function calculateAgeMultiplier(studentYear: number): number {
  const currentYear = new Date().getFullYear()
  const age = currentYear - studentYear

  // Age-based multiplier with exponential decay
  // Current year students: 1.0x
  // 1 year old: 0.8x
  // 2 years old: 0.64x
  // 3 years old: 0.51x
  // 4 years old: 0.41x
  // 5+ years old: minimum 0.1x
  const multiplier = 0.8 ** age

  // Ensure minimum multiplier of 0.1 for very old students
  return Math.max(0.1, multiplier)
}

/**
 * Get student with calculated year and age multiplier
 * This is a helper function for search operations
 */
export function getStudentWithYearData(student: Student): StudentWithYearData {
  const year = getStudentYear(student)
  const ageMultiplier = calculateAgeMultiplier(year)

  return {
    ...student,
    year,
    ageMultiplier,
  }
}
