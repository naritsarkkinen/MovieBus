import { Sparkles } from 'lucide-react'

export default function MovieVerseToast({ toast }) {
  if (!toast?.message) return null
  return (
    <div
      className={toast.kind ? 'toast toast-' + toast.kind : 'toast'}
      role="status"
    >
      <Sparkles size={toast.kind ? 21 : 15} aria-hidden="true" />
      {toast.message}
    </div>
  )
}
