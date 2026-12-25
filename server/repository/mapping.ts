import { GEPREK_NIM_DATA_BASE_URL } from './constants'

export async function setupCodeToIDMapping() {
  const majors = await useStorage().getItem<Major[]>('majors')
  const faculties = await useStorage().getItem<Faculty[]>('faculties')

  if (!majors || !faculties) throw new Error('Majors or faculties data is not available')

  const majorCodes: [string, MajorID][] = majors.map(m => [m.shortName, m.id])
  const facultyCodes: [string, FacultyID][] = faculties.map(f => [f.shortName, f.id])

  const codeToID: Record<string, MajorID | FacultyID> = {}
  for (const [code, id] of majorCodes) codeToID[code] = id

  for (const [code, id] of facultyCodes) codeToID[code] = id

  await useStorage().setItem('codeToID', codeToID)
  return codeToID
}

export async function setupFacultyDirectory() {
  const response = await fetch(`${GEPREK_NIM_DATA_BASE_URL}/.merged/directory.json`)
  if (!response.ok) throw new Error('Failed to fetch directory data')

  const directory = (await response.json()) as Record<FacultyID, RawFacultyDirectoryEntry>
  await useStorage().setItem('facultyDirectory', directory)
}

export async function setupIDMapping() {
  const majors = await useStorage().getItem<Major[]>('majors')
  const faculties = await useStorage().getItem<Faculty[]>('faculties')

  if (!majors || !faculties) throw new Error('Majors or faculties data is not available')

  const idMapping: Record<FacultyID | MajorID, Faculty | Major> = {} as Record<
    FacultyID | MajorID,
    Faculty | Major
  >
  for (const major of majors) idMapping[major.id] = major

  for (const faculty of faculties) idMapping[faculty.id] = faculty

  await useStorage().setItem('idMapping', idMapping)
}
