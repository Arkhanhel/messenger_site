import { useEffect, useRef } from 'react'

export function useReveal() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
          }
        })
      },
      { threshold: 0.12 }
    )

    const targets = el.querySelectorAll('.reveal')
    // Blocks already on screen show at once (no waiting for the observer's
    // first callback, which can lag on slow devices); the rest fade in.
    targets.forEach((t) => {
      if (t.getBoundingClientRect().top < window.innerHeight * 0.92) t.classList.add('is-visible')
      else observer.observe(t)
    })

    return () => observer.disconnect()
  }, [])

  return ref
}

export function useSingleReveal() {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.1 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return ref
}
