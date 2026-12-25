export default defineCachedEventHandler(
  async () => {
    const mapping = await useStorage().getItem<Record<string, string>>('idMapping')
    return mapping
  },
  {
    maxAge: 60 * 60 * 24 * 7, // 1 week
  },
)
