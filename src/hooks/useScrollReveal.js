import { useEffect } from 'react'

// Retardo entre elementos que entran en pantalla a la vez y tope del escalonado
const STAGGER_MS = 80
const MAX_STEPS = 5

/**
 * Aparición suave al hacer scroll para los elementos con `data-reveal`
 * (títulos de sección y tarjetas). Ver los estilos en index.css.
 *
 * Mejora progresiva: el HTML prerenderizado sale con todo visible. Solo
 * después de hidratar se ocultan los elementos que aún están por debajo de
 * la pantalla (lo visible no se toca, así no parpadea), y cada uno aparece
 * una única vez al entrar en ella. Sin JS, sin IntersectionObserver o con
 * `prefers-reduced-motion` no se oculta nada.
 */
export function useScrollReveal() {
  useEffect(() => {
    if (
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined
    }

    // Al terminar, se quitan los atributos para que el elemento vuelva a
    // ser exactamente como en el HTML original
    const cleanUp = (el) => {
      el.removeAttribute('data-reveal-state')
      el.style.removeProperty('--reveal-delay')
    }

    const observer = new IntersectionObserver(
      (entries) => {
        // Orden de lectura: de arriba abajo y, en la misma fila, de izquierda a derecha
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top ||
              a.boundingClientRect.left - b.boundingClientRect.left,
          )

        visible.forEach((entry, index) => {
          const el = entry.target
          observer.unobserve(el)
          el.style.setProperty('--reveal-delay', `${Math.min(index, MAX_STEPS) * STAGGER_MS}ms`)
          el.setAttribute('data-reveal-state', 'shown')
          // Solo cuenta el fundido del propio elemento, no el de sus hijos
          const onEnd = (event) => {
            if (event.target !== el || event.propertyName !== 'opacity') return
            el.removeEventListener('transitionend', onEnd)
            cleanUp(el)
          }
          el.addEventListener('transitionend', onEnd)
        })
      },
      // Empieza un poco antes de que el elemento asome del todo
      { rootMargin: '0px 0px -8% 0px' },
    )

    const viewportHeight = window.innerHeight
    document.querySelectorAll('[data-reveal]').forEach((el) => {
      // Lo que ya está en pantalla (o por encima) se queda como está
      if (el.getBoundingClientRect().top < viewportHeight) return
      el.setAttribute('data-reveal-state', 'pending')
      observer.observe(el)
    })

    return () => {
      observer.disconnect()
      document.querySelectorAll('[data-reveal-state]').forEach(cleanUp)
    }
  }, [])
}
