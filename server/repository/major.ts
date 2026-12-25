import { GEPREK_NIM_DATA_BASE_URL } from './constants'

export async function setupMajorsData() {
  const majors = await fetchMajors()
  await useStorage().setItem<Major[]>('majors', majors)
  return majors
}

async function fetchMajors() {
  const response = await fetch(`${GEPREK_NIM_DATA_BASE_URL}/.merged/majors.json`)
  if (!response.ok) throw new Error('Failed to fetch majors data')

  const rawMajors = (await response.json()) as { [key: string]: RawMajor }
  const majors = Object.entries(rawMajors).map(
    ([_, major]) =>
      ({
        id: major.id,
        faculty: major.faculty,
        shortName: major.short_name,
        name: major.name,
      }) as Major,
  )

  return majors
}
