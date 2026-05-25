'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Clapperboard, Eye, Film, X } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import ProjectModal from '@/components/ProjectModal'
import { supabase } from '@/lib/supabase'
import { Project } from '@/types'

const CATEGORIES = ['all', 'animation', '3d', 'vfx', 'motion graphics', 'graphics']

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
    setFiltered(cat === 'all' ? projects : projects.filter(p => p.category?.includes(cat)))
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
                    <p className="text-xs tracking-widest uppercase mb-1" style={{ color: 'var(--accent)' }}>{p.category?.join(', ')}</p>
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
        <ProjectModal project={selected} onClose={() => setSelected(null)} />
      )}
    </main>
  )
}
