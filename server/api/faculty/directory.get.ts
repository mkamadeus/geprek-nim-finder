export default defineCachedEventHandler(
  async () => {
    const rawDirectory
      = await useStorage().getItem<Record<FacultyID, RawFacultyDirectoryEntry>>('facultyDirectory')

    if (!rawDirectory) {
      console.warn('Faculty directory data is not available, returning empty directory')
      return {} as FacultyDirectory
    }

    const directory: FacultyDirectory = {} as FacultyDirectory
    for (const [id, entry] of Object.entries(rawDirectory)) {
      directory[id as FacultyID] = {
        facultyName: entry.faculty_name,
        facultyMajors: entry.faculty_majors,
      }
    }

    return directory
  },
  {
    maxAge: 60,
  },
)
