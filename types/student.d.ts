declare global {
  // TODO: define better type
  type NIM = `${FacultyID}${number}` | `${MajorID}${number}`
  interface Student {
    name: string
    tpbID: `${FacultyID}${number}`
    majorID: `${MajorID}${number}` | null
  }

  interface StudentWithYearData extends Student {
    year: number
    ageMultiplier: number
  }

  type RawStudent = [string, NIM, NIM] | [string, NIM]
}

export {}
