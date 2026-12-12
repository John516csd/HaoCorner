'use client'

import { useEffect } from 'react'

export default function TabFavicon() {
  useEffect(() => {
    function syncIcon() {
      const icon = document.querySelector<HTMLLinkElement>(
        'link[rel="icon"][type="image/svg+xml"]'
      )
      if (icon) icon.href = document.hidden ? '/favicon-away.svg' : '/favicon.svg'
    }

    if (document.hidden) syncIcon()
    document.addEventListener('visibilitychange', syncIcon)
    return () => document.removeEventListener('visibilitychange', syncIcon)
  }, [])

  return null
}
