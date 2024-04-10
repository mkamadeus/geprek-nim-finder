declare global {
  type MajorMode = 'LONG' | 'SHORT' | 'BOTH'

  interface Settings {
    onlineMode: boolean
    yearLimit: number
    majorMode: MajorMode
    showYear: boolean
    useSBMYear: boolean
  }
}

export {}
