export async function useFaculties() {
  const nuxtApp = useNuxtApp()
  const { data, error } = await useFetch<Record<string, Faculty>>('/api/faculty', {
    getCachedData(key) {
      return nuxtApp.payload.data[key] || nuxtApp.static.data[key]
    },
    lazy: true,
    key: 'faculties',
  })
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

  const result = computed(() => (faculties.value)?.[id] ?? null)
  return result
}
