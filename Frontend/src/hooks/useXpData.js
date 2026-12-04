import { useEffect, useState } from 'react'

// undefined while loading, null on failure. Only the current session can read its result.
export default function useXpData(token, load, revision, members) {
  const [result, setResult] = useState(null)
  useEffect(() => {
    if (!token) return
    let latest = 0
    async function refresh() {
      const request = ++latest
      let data
      try {
        data = await load(token)
      } catch {
        data = null
      }
      if (request === latest) setResult({ token, data })
    }
    refresh()
    const timer = window.setInterval(refresh, 60000)
    window.addEventListener('focus', refresh)
    return () => {
      latest++
      window.clearInterval(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [token, load, revision, members])

  return token && result?.token === token ? result.data : undefined
}
