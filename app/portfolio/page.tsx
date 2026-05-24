'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Clapperboard, Eye, Film, X } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import { supabase } from '@/lib/supabase'
import { Project } from '@/types'

const CATEGORIES = ['all', 'animation', '3d', 'vfx', 'motion', 'graphics']

export default function Portfolio() {
  const [projects, setProjects] = useState<Project[]>([])
  const [filtered, setFiltered] = useState<Project[]>([])
  const [active, setActive] = useState('all')
  const [selected, setSelected] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('projects')
      .select('*')
      .order('order_index', { ascending: true })
      .then(({ data }) => {
        if (data) { setProjects(data); setFiltered(data) }
        setLoading(false)
      })
  }, [])

  const filter = (cat: string) => {
    setActive(cat)
    setFiltered(cat === 'all' ? projects : projects.filter(p => p.category === cat))
  }

  return (
    <main className="site-bg min-h-screen">
      <Navbar />

      <section className="work-hero">
        <div className="site-container">

          {/* Header */}
          <motion.div
            className="work-heading-row"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}>
            <div>
              <p className="eyebrow mb-3">All Work</p>
              <h1 className="section-title">PORTFOLIO</h1>
            </div>
            <p className="work-intro">
              A focused collection of animation, 3D, VFX, motion, and graphic work built for fast browsing.
            </p>
          </motion.div>

          {/* Filter tabs */}
          <div className="filter-bar" aria-label="Filter projects">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => filter(cat)}
                aria-pressed={active === cat}
                className={`filter-button ${active === cat ? 'is-active' : ''}`}>
                {cat}
              </button>
            ))}
          </div>

          {/* Grid */}
          {loading ? (
            <div className="work-grid">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="panel work-skeleton" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="panel work-empty flex flex-col items-center justify-center text-center px-6 text-[#777]">
              <Film size={46} strokeWidth={1.8} className="mb-5 text-[#555]" />
              <p className="text-2xl font-black text-white mb-2">No projects here yet</p>
              <p className="max-w-md leading-relaxed">Try another category or check back after new work is added.</p>
            </div>
          ) : (
            <motion.div layout className="work-grid">
              {filtered.map((p, i) => (
                <motion.div key={p.id}
                  layout
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  onClick={() => setSelected(p)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setSelected(p)
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className="panel project-card work-card group cursor-pointer">
                  <div className="work-card-media">
                    {p.thumbnail_url ? (
                      <img src={p.thumbnail_url} alt={p.title}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#555]">
                        <Clapperboard size={48} strokeWidth={1.6} />
                      </div>
                    )}
                    <div className="work-card-overlay">
                      <span className="work-card-action"><Eye size={16} /> View Project</span>
                    </div>
                  </div>
                  <div className="work-card-body">
                    <p className="text-xs tracking-widest uppercase mb-1" style={{ color: 'var(--accent)' }}>{p.category}</p>
                    <h3 className="work-card-title">{p.title}</h3>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {p.software_used?.slice(0, 3).map(s => (
                        <span key={s} className="text-xs px-2.5 py-1 rounded-full bg-[#1a1a1a] text-[#8f8f8f] border border-[#222]">{s}</span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* Modal */}
      {selected && (
        <div className="modal-backdrop"
          onClick={() => setSelected(null)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="panel project-modal"
            onClick={e => e.stopPropagation()}>

            {/* Video */}
            {selected.video_url && (
              <div className="project-modal-media">
                <iframe src={selected.video_url} title={selected.title} allowFullScreen />
              </div>
            )}

            {/* Info */}
            <div className="project-modal-body">
              <div className="flex items-start justify-between gap-5 mb-5">
                <div>
                  <p className="text-xs tracking-widest uppercase mb-2" style={{ color: 'var(--accent)' }}>{selected.category}</p>
                  <h2 className="text-3xl font-black leading-tight">{selected.title}</h2>
                </div>
                <button onClick={() => setSelected(null)}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-[#333] text-[#aaa] transition-colors hover:border-[var(--accent)] hover:text-white"
                  aria-label="Close project modal">
                  <X size={18} />
                </button>
              </div>
              <p className="text-[#888] leading-relaxed mb-6">{selected.description}</p>

              <p className="text-xs tracking-widest uppercase mb-3 text-[#555]">Software Used</p>
              <div className="flex flex-wrap gap-2 mb-8">
                {selected.software_used?.map(s => (
                  <span key={s} className="software-chip">{s}</span>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </main>
  )
}
