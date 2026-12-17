/*
 * StaggeredMenu — basado en el componente «Staggered Menu» de React Bits
 * (https://reactbits.dev), adaptado para este portfolio.
 *
 * Copyright (c) 2026 David Haz
 * Licencia: MIT + Commons Clause License Condition v1.0
 * (https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md).
 *
 * Cambios respecto al original: barra flotante con el logo (nodo React) y un
 * botón de llamada a la acción (Specular Button, cargado solo en escritorio);
 * colores, capas y tipografía del portfolio; enlaces a las secciones con la
 * activa marcada; bloque de redes con un botón que copia el email; cierre al
 * elegir un enlace, con Escape o pulsando fuera; foco atrapado en el panel y
 * devuelto al botón; panel inerte mientras está cerrado; apertura inmediata,
 * sin escalonado, con `prefers-reduced-motion`.
 */
import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { useCopyToClipboard } from '../../../hooks/useCopyToClipboard'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { trackProps } from '../../../lib/analytics'
import './StaggeredMenu.css'

// Carga diferida: solo se descarga en escritorio (el botón no se ve en móvil)
const SpecularButton = lazy(() => import('../reactbits/SpecularButton'))

const PANEL_ID = 'menu-principal'

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

// useLayoutEffect avisa en el servidor; allí no hace falta
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

const FOCUSABLE = 'a[href], button:not([disabled])'

/**
 * @param {object} props
 * @param {React.ReactNode} props.logo marca (nodo React)
 * @param {string} props.logoHref destino del logo
 * @param {string} props.logoLabel nombre accesible del logo
 * @param {{label: string, href: string}[]} props.items enlaces a las secciones
 * @param {object[]} props.socials enlaces del bloque inferior (href o copy)
 * @param {string} props.socialsTitle título del bloque inferior
 * @param {{label: string, href: string}} props.cta botón de la barra
 * @param {string} props.activeHref enlace de la sección visible
 * @param {string[]} props.layerColors colores de las capas que preceden al panel
 */
export default function StaggeredMenu({
  logo,
  logoHref = '#inicio',
  logoLabel = 'Inicio',
  items = [],
  socials = [],
  socialsTitle = 'Redes',
  cta,
  activeHref,
  layerColors = ['#b8f7e4', '#2c4740'],
}) {
  const [open, setOpen] = useState(false)
  const openRef = useRef(false)
  const wrapperRef = useRef(null)
  const panelRef = useRef(null)
  const backdropRef = useRef(null)
  const layersRef = useRef([])
  const toggleRef = useRef(null)
  const barRef = useRef(null)
  const tlRef = useRef(null)
  const barTlRef = useRef(null)

  const isDesktop = useMediaQuery('(min-width: 768px)')
  const [copied, copy] = useCopyToClipboard()

  // Estado inicial (cerrado): panel y capas fuera de la pantalla, a la derecha.
  // El CSS ya los deja así en el HTML prerenderizado; aquí GSAP toma el relevo.
  useIsoLayoutEffect(() => {
    const panel = panelRef.current
    const layers = layersRef.current.filter(Boolean)
    gsap.set([panel, ...layers], { x: 0, xPercent: 100 })
    return () => tlRef.current?.kill()
  }, [])

  const animateOpen = useCallback(() => {
    const wrapper = wrapperRef.current
    const panel = panelRef.current
    const layers = layersRef.current.filter(Boolean)
    const lines = panel.querySelectorAll('.sm-item-label')
    const numbers = panel.querySelectorAll('.sm-item-num')
    const extras = panel.querySelectorAll('.sm-socials-title, .sm-socials-link')

    tlRef.current?.kill()
    gsap.set(wrapper, { visibility: 'visible' })

    if (prefersReducedMotion()) {
      // Apertura inmediata, sin capas ni escalonado
      gsap.set(layers, { xPercent: 100 })
      gsap.set(panel, { xPercent: 0 })
      gsap.set(backdropRef.current, { opacity: 1 })
      gsap.set([...lines, ...numbers, ...extras], { clearProps: 'all' })
      return
    }

    const tl = gsap.timeline()
    tl.to(backdropRef.current, { opacity: 1, duration: 0.4, ease: 'power2.out' }, 0)
    // Las capas de color entran primero, una tras otra, y el panel detrás
    layers.forEach((layer, i) => {
      tl.fromTo(layer, { xPercent: 100 }, { xPercent: 0, duration: 0.5, ease: 'power4.out' }, i * 0.07)
    })
    const panelStart = layers.length * 0.07 + 0.08
    tl.fromTo(panel, { xPercent: 100 }, { xPercent: 0, duration: 0.65, ease: 'power4.out' }, panelStart)
    tl.fromTo(
      lines,
      { yPercent: 140, rotate: 8 },
      { yPercent: 0, rotate: 0, duration: 0.9, ease: 'power4.out', stagger: 0.08 },
      panelStart + 0.12,
    )
    tl.fromTo(
      numbers,
      { opacity: 0 },
      { opacity: 1, duration: 0.5, ease: 'power2.out', stagger: 0.08 },
      panelStart + 0.3,
    )
    tl.fromTo(
      extras,
      { y: 18, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out', stagger: 0.06 },
      panelStart + 0.4,
    )
    tlRef.current = tl
  }, [])

  const animateClose = useCallback(() => {
    const wrapper = wrapperRef.current
    const panel = panelRef.current
    const layers = layersRef.current.filter(Boolean)
    const hide = () => gsap.set(wrapper, { visibility: 'hidden' })

    tlRef.current?.kill()
    if (prefersReducedMotion()) {
      gsap.set([panel, ...layers], { xPercent: 100 })
      gsap.set(backdropRef.current, { opacity: 0 })
      hide()
      return
    }
    const tl = gsap.timeline({ onComplete: hide })
    tl.to([panel, ...layers.slice().reverse()], {
      xPercent: 100,
      duration: 0.32,
      ease: 'power3.in',
      stagger: 0.04,
    })
    tl.to(backdropRef.current, { opacity: 0, duration: 0.3, ease: 'power2.in' }, 0)
    tlRef.current = tl
  }, [])

  // Con el panel abierto la barra entera se desvanece («Cerrar» está en el
  // propio panel). Queda inerte desde el primer momento: ni foco ni clics
  // mientras se desvanece ni mientras está oculta.
  const fadeBar = useCallback((instant) => {
    const bar = barRef.current
    bar.inert = true
    barTlRef.current?.kill()
    if (instant) {
      gsap.set(bar, { autoAlpha: 0 })
      return
    }
    barTlRef.current = gsap.to(bar, { autoAlpha: 0, duration: 0.25, ease: 'power2.out' })
  }, [])

  const restoreBar = useCallback((instant) => {
    const bar = barRef.current
    barTlRef.current?.kill()
    // Activa y visible desde el primer momento, para poder devolver el foco
    // al botón «Menú»; la opacidad sube con un fundido
    bar.inert = false
    gsap.set(bar, { visibility: 'visible' })
    const clear = () => gsap.set(bar, { clearProps: 'opacity,visibility' })
    if (instant) {
      clear()
      return
    }
    barTlRef.current = gsap.to(bar, {
      opacity: 1,
      duration: 0.3,
      delay: 0.15,
      ease: 'power2.out',
      onComplete: clear,
    })
  }, [])

  const setMenu = useCallback(
    (next, { returnFocus = false } = {}) => {
      if (openRef.current === next) return
      openRef.current = next
      setOpen(next)
      const instant = prefersReducedMotion()
      if (next) {
        animateOpen()
        fadeBar(instant)
      } else {
        animateClose()
        restoreBar(instant)
      }
      if (!next && returnFocus) toggleRef.current?.focus()
    },
    [animateOpen, animateClose, fadeBar, restoreBar],
  )

  const closeMenu = useCallback(() => setMenu(false), [setMenu])

  // Al abrir, el foco pasa al primer enlace del panel
  useEffect(() => {
    if (!open) return
    panelRef.current?.querySelector('.sm-item-link')?.focus({ preventScroll: true })
  }, [open])

  // Con el menú abierto: Escape cierra (y el foco vuelve al botón «Menú») y
  // Tab no sale del panel (su primer elemento es el botón «Cerrar»)
  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setMenu(false, { returnFocus: true })
        return
      }
      if (event.key !== 'Tab') return
      const focusables = [...panelRef.current.querySelectorAll(FOCUSABLE)]
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const current = document.activeElement
      if (!focusables.includes(current)) {
        event.preventDefault()
        first.focus()
      } else if (event.shiftKey && current === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && current === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, setMenu])

  // Botón de llamada a la acción sin efecto (mientras carga Specular Button)
  const ctaFallback = cta ? (
    <a className="sm-cta sm-cta-fallback" href={cta.href} onClick={closeMenu}>
      {cta.label}
    </a>
  ) : null

  return (
    <>
      <header className="sm-header">
        {/* Mismo ancho que el contenido de la página (container de Bootstrap) */}
        <div className="container">
          <div ref={barRef} className="sm-bar">
            <a className="sm-logo" href={logoHref} aria-label={logoLabel} onClick={closeMenu}>
              {logo}
            </a>

            <div className="sm-bar-actions">
              {/* El efecto Specular y su librería WebGL (ogl) solo se descargan
                  en escritorio; en móvil va el mismo botón sin efecto. Ese botón
                  va también en el HTML prerenderizado, para que no aparezca de
                  golpe. */}
              {cta && !isDesktop ? ctaFallback : null}
              {cta && isDesktop ? (
                <Suspense fallback={ctaFallback}>
                  <SpecularButton
                    href={cta.href}
                    onClick={closeMenu}
                    className="sm-cta"
                    size="sm"
                    radius={8}
                    tintOpacity={0}
                    textColor="#eef1f5"
                    lineColor="#ffffff"
                    baseColor="#eef1f5"
                    proximity={180}
                  >
                    {cta.label}
                  </SpecularButton>
                </Suspense>
              ) : null}

              <button
                ref={toggleRef}
                type="button"
                className={`sm-toggle ${open ? 'is-open' : ''}`}
                onClick={() => setMenu(!openRef.current)}
                aria-expanded={open}
                aria-controls={PANEL_ID}
                // Incluye la palabra visible («Menú» / «Cerrar»)
                aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
              >
                <span className="sm-toggle-text" aria-hidden="true">
                  <span className="sm-toggle-roll">
                    <span>Menú</span>
                    <span>Cerrar</span>
                  </span>
                </span>
                <span className="sm-toggle-icon" aria-hidden="true">
                  <span />
                  <span />
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Panel: oculto (y fuera del orden de tabulación) mientras está cerrado */}
      <div ref={wrapperRef} className="sm-wrapper">
        <div ref={backdropRef} className="sm-backdrop" aria-hidden="true" onClick={closeMenu} />
        {layerColors.map((color, i) => (
          <div
            key={color}
            ref={(el) => {
              layersRef.current[i] = el
            }}
            className="sm-layer"
            style={{ background: color }}
            aria-hidden="true"
          />
        ))}
        <nav
          ref={panelRef}
          id={PANEL_ID}
          className="sm-panel"
          aria-label="Navegación principal"
          inert={!open}
        >
          {/* «Cerrar» arriba del panel, a la altura de la barra */}
          <div className="sm-panel-top">
            <button
              type="button"
              className="sm-toggle sm-close is-open"
              onClick={() => setMenu(false, { returnFocus: true })}
              aria-label="Cerrar menú"
              aria-controls={PANEL_ID}
            >
              <span aria-hidden="true">Cerrar</span>
              <span className="sm-toggle-icon" aria-hidden="true">
                <span />
                <span />
              </span>
            </button>
          </div>

          <ul className="sm-items">
            {items.map((item, i) => {
              const isActive = activeHref && item.href === activeHref
              return (
                <li key={item.href} className="sm-item">
                  <a
                    className={`sm-item-link ${isActive ? 'is-active' : ''}`}
                    href={item.href}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={closeMenu}
                  >
                    <span className="sm-item-num" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="sm-item-mask">
                      <span className="sm-item-label">{item.label}</span>
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>

          {socials.length > 0 && (
            <div className="sm-socials">
              <p className="sm-socials-title">{socialsTitle}</p>
              <ul className="sm-socials-list">
                {socials.map((link) => {
                  // Botón que copia un texto (el email) en vez de navegar.
                  // No cierra el menú, para que se vea la confirmación.
                  if (link.copy) {
                    const isCopied = copied // solo hay un botón de copiar
                    return (
                      <li key={link.label}>
                        <button
                          type="button"
                          className={`sm-socials-link ${isCopied ? 'is-active' : ''}`}
                          aria-label={link.ariaLabel}
                          {...trackProps(link.track)}
                          onClick={() => copy(link.copy)}
                        >
                          {isCopied ? (
                            <Check size={15} aria-hidden="true" />
                          ) : (
                            <Copy size={15} aria-hidden="true" />
                          )}
                          {isCopied ? link.copiedLabel : link.label}
                          <span className="visually-hidden" aria-live="polite">
                            {isCopied ? `${link.copiedLabel} al portapapeles` : ''}
                          </span>
                        </button>
                      </li>
                    )
                  }
                  return (
                    <li key={link.label}>
                      <a
                        className="sm-socials-link"
                        href={link.href}
                        aria-label={link.ariaLabel}
                        target="_blank"
                        rel="noopener noreferrer"
                        {...trackProps(link.track)}
                        onClick={closeMenu}
                      >
                        <ArrowUpRight size={15} aria-hidden="true" />
                        {link.label}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </nav>
      </div>
    </>
  )
}
