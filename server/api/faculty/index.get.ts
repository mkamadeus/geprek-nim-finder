export default defineCachedEventHandler(
  async () => {
    const faculties = await useStorage().getItem<Faculty[]>('faculties')
    if (!faculties) {
      throw createError({
        statusCode: 502,
        statusMessage: 'Faculty data is not available',
      })
    }

    const remappedFaculties = Object.fromEntries(faculties.map(faculty => [faculty.id, faculty]))
    return remappedFaculties
  },
  {
    maxAge: 60,
  },
)
