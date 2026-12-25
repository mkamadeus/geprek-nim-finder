export async function useDirectory() {
  const nuxtApp = useNuxtApp()
  const { data, error } = await useFetch<DirectoryMapping>('/api/faculty/directory', {
    getCachedData(key) {
      return nuxtApp.payload.data[key] || nuxtApp.static.data[key]
    },
    key: 'directoryMapping',
  })

  if (error.value || !data.value) {
    console.warn('Directory data is not available, continuing without it')
    // Return empty directory mapping instead of throwing error
    return ref({} as DirectoryMapping)
  }

  return data
}
