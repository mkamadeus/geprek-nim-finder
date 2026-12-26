import { GEPREK_NIM_DATA_BASE_URL, STUDENT_JSON_LIST } from './constants'

const NIM_FORMAT = /^\d{8}$/

export async function fetchStudents(): Promise<Student[]> {
  // fetch every year asynchronously
  const fetchPerYearResult = await Promise.all(STUDENT_JSON_LIST.map(fetchStudentsPerYear))
  return fetchPerYearResult.reverse().flat()
}

export async function fetchFaculties(): Promise<Faculty[]> {
  const rawFaculties = (await fetchJSON('/.merged/faculties.json')) as Record<string, RawFaculty>
  return Object.values(rawFaculties).map(faculty => ({
    id: faculty.id,
    name: faculty.name,
    shortName: faculty.short_name,
  }))
}

export async function fetchMajors(): Promise<Major[]> {
  const rawMajors = (await fetchJSON('/.merged/majors.json')) as Record<string, RawMajor>
  return Object.values(rawMajors).map(major => ({
    id: major.id,
    faculty: major.faculty,
    shortName: major.short_name,
    name: major.name,
  }))
}

// Short codes such as "IF" mapped to their ID. Faculties come last, so they win over majors
export async function fetchCodeToID(): Promise<Record<string, string>> {
  const [majors, faculties] = await Promise.all([fetchMajors(), fetchFaculties()])
  return Object.fromEntries([...majors, ...faculties].map(({ shortName, id }) => [shortName, id]))
}

// fetch student data per year
async function fetchStudentsPerYear(filename: string): Promise<Student[]> {
  const rawStudents = (await fetchJSON(`/students/${filename}`)) as RawStudent[]
  const students = rawStudents.map(
    s =>
      ({
        name: s[0],
        tpbID: s[1],
        majorID: s.length > 2 ? s[2] : null,
      }) as Student,
  )

  // Some upstream rows have text where the NIM should be
  return students.filter(
    s => NIM_FORMAT.test(s.tpbID) && (s.majorID === null || NIM_FORMAT.test(s.majorID)),
  )
}

async function fetchJSON(path: string): Promise<unknown> {
  const response = await fetch(`${GEPREK_NIM_DATA_BASE_URL}${path}`)
  if (!response.ok) throw new Error(`Failed to fetch ${path}: ${response.status}`)
  return response.json()
}
