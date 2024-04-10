declare global {
  interface RawDirectory {
    id: FacultyID | MajorID
    faculty?: FacultyID
    shortName: string
    name: string
  }

  interface Directory extends RawDirectory {}

  type DirectoryMapping = Record<FacultyID | MajorID, Directory>
}

export {}
