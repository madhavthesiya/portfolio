import { useEffect, useRef, useState } from 'react'

// Keep the layout box in place and do the expensive work once, just before it is visible.
export function useNearViewport<T extends HTMLElement>(margin: number) {
  const ref = useRef<T>(null)
  const [ready, setReady] = useState(() => !('IntersectionObserver' in window))
  useEffect(() => {
    if (ready || !ref.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect()
        setReady(true)
      }
    }, { rootMargin: margin + 'px 0px' })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [margin, ready])
  return { ref, ready }
}
