import { useEffect, useState } from 'react'
import { brand, nav } from '../content'
import { scrollToHref } from '../lib/lenis'

export default function Nav() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const sync = () => {
      setVisible(!document.documentElement.classList.contains('is-loading'))
    }
    sync()
    const mo = new MutationObserver(sync)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => mo.disconnect()
  }, [])

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault()
    scrollToHref(href)
  }

  return (
    <header className={`nav ${visible ? 'is-visible' : ''}`}>
      <a
        href="#top"
        className="nav__brand"
        onClick={(e) => {
          e.preventDefault()
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
      >
        <span className="nav__mark">{brand.mark}</span>
        {brand.name}
      </a>
      <nav className="nav__links" aria-label="Primary">
        {nav.map((item) => (
          <a key={item.href} href={item.href} className="nav__link" onClick={(e) => handleLink(e, item.href)}>
            {item.label}
          </a>
        ))}
      </nav>
      <a
        href="#departures"
        className="pill pill--red nav__cta"
        onClick={(e) => handleLink(e, '#departures')}
      >
        {brand.cta}
      </a>
    </header>
  )
}
