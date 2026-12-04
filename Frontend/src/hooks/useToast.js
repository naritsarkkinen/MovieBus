import { useCallback, useEffect, useState } from 'react'

export default function useToast(duration = 2300) {
  const [toast, setToast] = useState(null)
  const notify = useCallback((message, kind) => setToast({ message, kind }), [])

  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), toast.kind === 'xp' ? 3500 : duration)
    return () => clearTimeout(t)
  }, [toast, duration])

  return [toast, notify]
}
