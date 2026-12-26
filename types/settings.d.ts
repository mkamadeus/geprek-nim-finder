declare global {
  type MajorMode = 'LONG' | 'SHORT' | 'BOTH'

  interface Settings {
    yearLimit: number
    majorMode: MajorMode
    showYear: boolean
    useSBMYear: boolean
    showHighlights: boolean
  }
}

export {}
