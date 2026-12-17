import { useEffect } from 'react'

// Distancia (px) a la que el borde de una tarjeta empieza a iluminarse
const PROXIMITY = 140

/**
 * Brillo «Magic Bento»: el borde y el fondo de cada tarjeta se iluminan
 * siguiendo al cursor, con más intensidad cuanto más cerca está.
 *
 * Solo escribe variables CSS (--glow-x, --glow-y, --glow-intensity), una vez
 * por fotograma como mucho, sin tocar el layout: no hay saltos (CLS 0).
 * No se activa en pantallas táctiles ni con prefers-reduced-motion; en ese
 * caso (y en el HTML prerenderizado) la intensidad es 0 y no se ve nada.
 *
 * @param {React.RefObject<HTMLElement>} ref contenedor con las tarjetas
 * @param {boolean} enabled false cuando el contenedor no está montado
 * @param {string} selector tarjetas que reciben el brillo
 */
export function useBentoGlow(ref, enabled = true, selector = '.project-card') {
  useEffect(() => {
    const root = ref.current
    if (!enabled || !root) return undefined
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!canHover.matches || reduced.matches) return undefined

    const cards = Array.from(root.querySelectorAll(selector))
    let frame = 0
    let pointer = null
    let lit = false // si alguna tarjeta tiene brillo ahora mismo

    const paint = () => {
      frame = 0
      // Lejos de la rejilla solo hay que apagar el brillo (una vez)
      const area = root.getBoundingClientRect()
      const near =
        pointer &&
        pointer.x > area.left - PROXIMITY &&
        pointer.x < area.right + PROXIMITY &&
        pointer.y > area.top - PROXIMITY &&
        pointer.y < area.bottom + PROXIMITY
      if (!near) {
        if (lit) cards.forEach((card) => card.style.setProperty('--glow-intensity', '0'))
        lit = false
        return
      }
      lit = true
      for (const card of cards) {
        const r = card.getBoundingClientRect()
        const x = pointer.x - r.left
        const y = pointer.y - r.top
        // Distancia del cursor al rectángulo (0 si está dentro)
        const dx = Math.max(0, -x, x - r.width)
        const dy = Math.max(0, -y, y - r.height)
        const intensity = Math.max(0, 1 - Math.hypot(dx, dy) / PROXIMITY)
        card.style.setProperty('--glow-x', `${x}px`)
        card.style.setProperty('--glow-y', `${y}px`)
        card.style.setProperty('--glow-intensity', intensity.toFixed(3))
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint)
    }
    const onMove = (event) => {
      if (event.pointerType !== 'mouse') return
      pointer = { x: event.clientX, y: event.clientY }
      schedule()
    }
    const onLeave = () => {
      pointer = null
      schedule()
    }
    // Al hacer scroll con la rueda las tarjetas se mueven bajo el cursor
    const onScroll = () => {
      if (pointer) schedule()
    }

    // Se escucha en todo el documento: el borde brilla también al acercarse y
    // aunque el cursor pase por encima de la barra de navegación fija
    const doc = document.documentElement
    window.addEventListener('pointermove', onMove, { passive: true })
    doc.addEventListener('pointerleave', onLeave)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      doc.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
      for (const card of cards) {
        card.style.removeProperty('--glow-x')
        card.style.removeProperty('--glow-y')
        card.style.removeProperty('--glow-intensity')
      }
    }
  }, [ref, enabled, selector])
}
