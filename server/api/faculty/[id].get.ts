export default defineCachedEventHandler(
  async event => {
    const id = getRouterParam(event, 'id')

    const faculties = await useStorage().getItem<Faculty[]>('faculties')
    if (!faculties) {
      throw createError({
        statusCode: 502,
        statusMessage: 'Faculty data is not available',
      })
    }

    for (const faculty of faculties) {
      if (faculty.id === id) return faculty
    }

    throw createError({
      statusCode: 404,
      statusMessage: 'Faculty not found',
    })
  },
  {
    maxAge: 60,
  },
)
