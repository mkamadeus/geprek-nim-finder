declare global {
  type FacultyID
    = | '160'
      | '161'
      | '162'
      | '163'
      | '164'
      | '165'
      | '166'
      | '167'
      | '168'
      | '169'
      | '196'
      | '197'
      | '198'
      | '199'

  // TODO: to implement locales
  interface Faculty {
    id: FacultyID
    shortName: string
    name: string
  }

  interface RawFaculty {
    id: FacultyID
    short_name: string
    name: string
    locales: unknown
  }

  type FacultyDirectory = Record<FacultyID, FacultyDirectoryEntry>
  interface FacultyDirectoryEntry {
    facultyName: string
    facultyMajors: Record<MajorID, string>
  }
  interface RawFacultyDirectoryEntry {
    faculty_name: string
    faculty_majors: Record<MajorID, string>
  }
}

export {}
