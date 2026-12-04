import { Sparkles } from 'lucide-react'

export default function MovieVerseToast({ toast }) {
  if (!toast?.message) return null
  const isXp = toast.kind === 'xp'
  return (
    <div className={isXp ? 'toast toast-xp' : 'toast'} role="status">
      <Sparkles size={isXp ? 21 : 15} aria-hidden="true" />
      {toast.message}
    </div>
  )
}
