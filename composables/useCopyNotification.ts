import { toast } from 'vue-sonner'

export const useCopyNotification = () => {
  const copyWithNotification = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success(`${label} disalin ke clipboard`)
      return true
    } catch (error) {
      console.error('Failed to copy:', error)
      toast.error('Gagal menyalin ke clipboard')
      return false
    }
  }

  return { copyWithNotification }
}
