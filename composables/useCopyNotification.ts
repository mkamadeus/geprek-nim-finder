import { toast } from 'vue-sonner'

// Shared, so that a new copy replaces the previous toast instead of stacking on it
const TOAST_ID = 'copy'

export const useCopyNotification = () => {
  const copyWithNotification = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success(`${label} disalin`, { id: TOAST_ID })
      return true
    } catch (error) {
      console.error('Failed to copy:', error)
      toast.error('Gagal menyalin', { id: TOAST_ID })
      return false
    }
  }

  return { copyWithNotification }
}
