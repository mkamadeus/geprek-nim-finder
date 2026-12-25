export default defineCachedEventHandler(
  async event => {
    const id = getRouterParam(event, 'id')

    const majors = await useStorage().getItem<Major[]>('majors')
    if (!majors) {
      throw createError({
        statusCode: 502,
        statusMessage: 'Major data is not available',
      })
    }

    for (const major of majors) {
      if (major.id === id) return major
    }

    throw createError({
      statusCode: 404,
      statusMessage: 'Major not found',
    })
  },
  {
    maxAge: 60 * 60 * 24 * 7, // 1 week
  },
)
