export default defineCachedEventHandler(async () => {
  const rawDirectory = await useStorage().getItem<Record<FacultyID, RawFacultyDirectoryEntry>>('facultyDirectory')
  if (!rawDirectory) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Faculty directory data is not available',
    })
  }

  const directory: FacultyDirectory = {} as FacultyDirectory
  for (const [id, entry] of Object.entries(rawDirectory)) {
    directory[id as FacultyID] = {
      facultyName: entry.faculty_name,
      facultyMajors: entry.faculty_majors,
    }
  }

  return directory
}, {
  maxAge: 60,
})
