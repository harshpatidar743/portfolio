'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const links = [
    { href: '/', label: 'Home' },
    { href: '/portfolio', label: 'Work' },
    { href: '/#about', label: 'About' },
    { href: '/#contact', label: 'Contact' },
  ]

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-[#0a0a0a]/90 backdrop-blur-xl border-b border-[#222]' : 'bg-[#0a0a0a]/55 backdrop-blur-sm'
      }`}>
      <div className="site-container py-4 flex items-center justify-between gap-6">
        <Link href="/" className="text-xl font-black tracking-wider leading-none">
          <span style={{ color: 'var(--accent)' }}>S</span>AMARTH
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-10">
          {links.map(l => (
            <Link key={l.href} href={l.href}
              className="nav-link">
              {l.label}
            </Link>
          ))}
        </div>

        <Link href="/#contact"
          className="btn btn-outline hidden md:inline-flex min-h-0 px-4 py-2 text-xs">
          Hire Me
        </Link>

        {/* Mobile */}
        <button
          className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-[8px] border border-[#222] text-white"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-[#111] border-t border-[#222] px-6 py-6 flex flex-col gap-6">
          {links.map(l => (
            <Link key={l.href} href={l.href}
              onClick={() => setOpen(false)}
              className="nav-link">
              {l.label}
            </Link>
          ))}
          <Link href="/#contact"
            onClick={() => setOpen(false)}
            className="btn btn-outline">
            Hire Me
          </Link>
        </div>
      )}
    </nav>
  )
}
