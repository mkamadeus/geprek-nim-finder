declare global {
  // TODO: define better type
  type NIM = `${FacultyID}${number}` | `${MajorID}${number}`
  interface Student {
    name: string
    tpbID: `${FacultyID}${number}`
    majorID: `${MajorID}${number}` | null
  }

  type RawStudent = ([string, NIM, NIM] | [string, NIM])
}

export {}
