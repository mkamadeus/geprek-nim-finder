export default defineCachedEventHandler(
  async () => {
    const codes = await useStorage().getItem<Record<string, string>>('codeToID')
    return codes
  },
  {
    maxAge: 60 * 60 * 24 * 7, // 1 week
  },
)
