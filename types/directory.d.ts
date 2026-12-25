declare global {
  interface RawDirectory {
    id: FacultyID | MajorID
    faculty?: FacultyID
    shortName: string
    name: string
  }

  type Directory = RawDirectory

  type DirectoryMapping = Record<FacultyID | MajorID, Directory>
}

export {}
