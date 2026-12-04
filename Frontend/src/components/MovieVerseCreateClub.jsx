
import { useState } from 'react'
import '../styles/create-club.css'

export default function MovieVerseCreateClub({ onClose, onCreate, pending }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [maxMembers, setMaxMembers] = useState(10)

  function handleSubmit(event) {
    event.preventDefault()
    if (pending) return
    onCreate({ name: name.trim(), description, max_members: Number(maxMembers) })
  }

  return (
    <div className="club-modal-backdrop" onMouseDown={(e) => {
      if (e.target === e.currentTarget) onClose()
    }}>
      <form className="club-modal" onSubmit={handleSubmit} role="dialog" aria-modal="true" aria-labelledby="create-club-title">
        <h2 id="create-club-title">Create Club</h2>

        <label htmlFor="club-name">Club name</label>
        <input
          id="club-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          minLength={3}
          maxLength={100}
          required
        />

        <label htmlFor="club-description">Description</label>
        <textarea
          id="club-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={1000}
          rows={4}
        />

        <label htmlFor="club-max">Maximum members</label>
        <input
          id="club-max"
          type="number"
          min="2"
          max="100"
          value={maxMembers}
          onChange={(e) => setMaxMembers(e.target.value)}
          required
        />

        <div className="club-modal-actions">
          <button type="button" onClick={onClose} disabled={pending}>Cancel</button>
          <button type="submit" disabled={pending || name.trim().length < 3}>
            {pending ? 'Creating…' : 'Create Club'}
          </button>
        </div>
      </form>
    </div>
  )
}
