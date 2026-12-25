type CopyNotificationStatus = 'success' | 'error'

interface CopyNotification {
  id: string
  message: string
  status: CopyNotificationStatus
  timestamp: number
}

// Shared by every caller: timestamps collide when two copies land in the same millisecond
let lastId = 0

export const useCopyNotification = () => {
  const notifications = useState<CopyNotification[]>('copy.notifications', () => [])

  const showNotification = (
    message: string,
    duration = 3000,
    status: CopyNotificationStatus = 'success',
  ) => {
    lastId += 1
    const id = lastId.toString()
    const notification: CopyNotification = {
      id,
      message,
      status,
      timestamp: Date.now(),
    }

    notifications.value.push(notification)

    // Auto remove after duration
    setTimeout(() => {
      removeNotification(id)
    }, duration)

    return id
  }

  const removeNotification = (id: string) => {
    const index = notifications.value.findIndex(n => n.id === id)
    if (index > -1) {
      notifications.value.splice(index, 1)
    }
  }

  const copyWithNotification = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      showNotification(`${label} disalin ke clipboard`)
      return true
    } catch (error) {
      console.error('Failed to copy:', error)
      showNotification('Gagal menyalin ke clipboard', 3000, 'error')
      return false
    }
  }

  return {
    notifications: readonly(notifications),
    showNotification,
    removeNotification,
    copyWithNotification,
  }
}
