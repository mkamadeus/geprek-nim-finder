export async function useMajors(facultyId?: MaybeRefOrGetter<FacultyID | undefined>) {
  const nuxtApp = useNuxtApp()
  const { data, error } = await useFetch<Record<string, Major>>('/api/major', {
    getCachedData(key) {
      return nuxtApp.payload.data[key] || nuxtApp.static.data[key]
    },
    key: 'majors',
  })
  if (error.value) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Major data is not available',
    })
  }

  // derive the filtered list, `data` is shared with every other user of this key
  return computed(() => {
    const faculty = toValue(facultyId)
    if (!faculty || !data.value) return data.value

    return Object.fromEntries(
      Object.entries(data.value).filter(([_id, major]) => major.faculty === faculty),
    )
  })
}

export async function useMajor(id: MajorID) {
  const majors = await useMajors()
  if (!majors.value) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Major data is not available',
    })
  }

  const result = computed(() => majors.value?.[id] ?? null)
  return result
}
