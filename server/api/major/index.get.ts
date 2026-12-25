export default defineCachedEventHandler(
  async () => {
    const majors = await useStorage().getItem<Major[]>('majors')
    if (!majors) {
      throw createError({
        statusCode: 502,
        statusMessage: 'Major data is not available',
      })
    }

    const remappedMajors = Object.fromEntries(majors.map(major => [major.id, major]))
    return remappedMajors
  },
  {
    maxAge: 60 * 60 * 24 * 7, // 1 week
  },
)
