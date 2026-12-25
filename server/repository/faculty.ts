import { GEPREK_NIM_DATA_BASE_URL } from './constants'

export async function setupFacultiesData() {
  const faculties = await fetchFaculties()
  await useStorage().setItem<Faculty[]>('faculties', faculties)
}

async function fetchFaculties() {
  const response = await fetch(`${GEPREK_NIM_DATA_BASE_URL}/.merged/faculties.json`)
  if (!response.ok) throw new Error('Failed to fetch faculties data')

  const rawFaculties = (await response.json()) as { [key: string]: RawFaculty }
  const faculties = Object.entries(rawFaculties).map(
    ([_, faculty]) =>
      ({
        id: faculty.id,
        name: faculty.name,
        shortName: faculty.short_name,
      }) as Faculty,
  )

  return faculties
}
