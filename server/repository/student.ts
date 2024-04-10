import { GEPREK_NIM_DATA_BASE_URL, STUDENT_JSON_LIST } from './constants'

// setup student data
export async function setupStudentsData() {
  // fetch every year asynchronously
  const fetchPerYearResult = await Promise.all(STUDENT_JSON_LIST.map(fetchStudentsPerYear))
  const finalResult = fetchPerYearResult.reverse().flat()

  await useStorage().setItem<Student[]>('students', finalResult)
}

// fetch student data per year
async function fetchStudentsPerYear(filename: string): Promise<Student[]> {
  const response = await fetch(`${GEPREK_NIM_DATA_BASE_URL}/students/${filename}`)
  if (!response.ok)
    throw new Error(`Failed to fetch student data for ${filename}`)

  const rawStudents = await response.json() as RawStudent[]
  const students: Student[] = rawStudents.map(s => ({
    name: s[0],
    tpbID: s[1],
    majorID: s.length > 2 ? s[2] : null,
  } as Student))
  return students
}
