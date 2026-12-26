import { fetchFaculties } from '~/search/data'

// Fetched while prerendering, browsers read it from the page payload
export async function useFaculties() {
  const nuxtApp = useNuxtApp()
  const { data, error } = await useAsyncData<Record<string, Faculty>>(
    'faculties',
    async () => Object.fromEntries((await fetchFaculties()).map(faculty => [faculty.id, faculty])),
    {
      getCachedData(key) {
        return nuxtApp.payload.data[key] || nuxtApp.static.data[key]
      },
    },
  )
  if (error.value) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Faculty data is not available',
    })
  }

  return data
}

export async function useFaculty(id: FacultyID) {
  const faculties = await useFaculties()
  if (!faculties.value) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Faculty data is not available',
    })
  }

  const result = computed(() => faculties.value?.[id] ?? null)
  return result
}
