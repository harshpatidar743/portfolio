'use client'
import { useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Box, Clapperboard, Eye, Scissors, X } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import { supabase } from '@/lib/supabase'
import { useState } from 'react'
import { Project } from '@/types'

export default function Home() {
  const [featured, setFeatured] = useState<Project[]>([])
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [selected, setSelected] = useState<Project | null>(null)

  useEffect(() => {
    supabase
      .from('projects')
      .select('*')
      .eq('featured', true)
      .limit(3)
      .then(({ data }) => { if (data) setFeatured(data) })
  }, [])

  const handleContact = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    await supabase.from('contacts').insert([form])
    setSent(true)
    setSending(false)
    setForm({ name: '', email: '', message: '' })
  }

  return (
    <main className="site-bg min-h-screen">
      <Navbar />

      {/* HERO */}
      <section className="min-h-screen flex flex-col justify-center pt-28 pb-20">
        <div className="site-container">
          <motion.p
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="eyebrow mb-5">
            Video Editor · 3D Artist · VFX Compositor
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            className="display-title mb-7 max-w-4xl">
            BRINGING<br />
            <span style={{ color: 'var(--accent)' }}>IDEAS</span><br />
            TO LIFE
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="body-copy max-w-2xl mb-10">
            Specializing in 3D animation, VFX compositing, motion graphics and cinematic video editing.
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.3 }}
            className="flex gap-4 flex-wrap">
            <Link href="/portfolio"
              className="btn btn-primary">
              View Work
            </Link>
            <Link href="/#contact"
              className="btn btn-outline">
              Hire Me
            </Link>
          </motion.div>
        </div>
      </section>

      {/* SKILLS */}
      <section id="about" className="section">
        <div className="site-container">
          <p className="eyebrow mb-3">Expertise</p>
          <h2 className="section-title mb-14">WHAT I DO</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
            {[
              { title: '3D Design & Modeling', desc: 'High-fidelity 3D models, sculpting and texturing using Maya, Blender and ZBrush.', icon: Box },
              { title: 'Animation & VFX', desc: 'Character animation, motion graphics and visual effects compositing in After Effects and Nuke.', icon: Clapperboard },
              { title: 'Video Editing', desc: 'Cinematic video editing, color grading and post-production using Premiere Pro.', icon: Scissors },
            ].map((s, i) => {
              const Icon = s.icon

              return (
                <motion.div key={i}
                  initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: i * 0.1 }} viewport={{ once: true }}
                  className="panel skill-card">
                  <div className="skill-icon"><Icon size={24} strokeWidth={2.4} /></div>
                  <h3 className="text-2xl font-black mb-4 leading-tight">{s.title}</h3>
                  <p className="text-[#8f8f8f] leading-relaxed">{s.desc}</p>
                </motion.div>
              )
            })}
          </div>

          {/* SOFTWARE */}
          <p className="eyebrow mb-6">Software</p>
          <div className="flex flex-wrap gap-3">
            {['Photoshop', 'Premiere Pro', 'After Effects', 'Maya', 'Blender', 'ZBrush', 'Substance 3D', 'Nuke', 'Silhouette', 'Rotoartist'].map(s => (
              <span key={s} className="software-chip">
                {s}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED WORK */}
      {featured.length > 0 && (
        <section className="section">
          <div className="site-container">
            <p className="eyebrow mb-3">Selected Work</p>
            <h2 className="section-title mb-14">FEATURED PROJECTS</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featured.map((p, i) => (
                <motion.div key={p.id}
                  initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: i * 0.1 }} viewport={{ once: true }}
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
            </div>
            <div className="mt-10 text-center">
              <Link href="/portfolio"
                className="btn btn-outline">
                View All Work
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* CONTACT */}
      <section id="contact" className="section">
        <div className="site-container max-w-3xl">
          <p className="eyebrow mb-3">Get In Touch</p>
          <h2 className="section-title mb-5">LET&apos;S WORK TOGETHER</h2>
          <p className="body-copy mb-10">Have a project in mind? Send a message and get a response within 24 hours.</p>

          {sent ? (
            <div className="panel p-8 text-center" style={{ borderColor: 'var(--accent)' }}>
              <p className="text-2xl font-bold mb-2">Message Sent ✓</p>
              <p className="text-[#888]">Will get back to you soon.</p>
            </div>
          ) : (
            <form onSubmit={handleContact} className="flex flex-col gap-5">
              <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Your Name"
                className="field" />
              <input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="Your Email"
                className="field" />
              <textarea required rows={5} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })}
                placeholder="Tell me about your project..."
                className="field resize-none" />
              <button type="submit" disabled={sending}
                className="btn btn-primary disabled:opacity-50 disabled:transform-none">
                {sending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-8 px-6 border-t border-[#1a1a1a] text-center text-[#555] text-sm">
        <p>© 2026 Harsh Patidar. All rights reserved.</p>
      </footer>

      {/* PROJECT MODAL */}
      {selected && (
        <div className="modal-backdrop"
          onClick={() => setSelected(null)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="panel project-modal"
            onClick={e => e.stopPropagation()}>
            {selected.video_url && (
              <div className="project-modal-media">
                <iframe src={selected.video_url} title={selected.title} allowFullScreen />
              </div>
            )}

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

              {selected.description && (
                <p className="text-[#888] leading-relaxed mb-6">{selected.description}</p>
              )}

              {selected.software_used?.length > 0 && (
                <>
                  <p className="text-xs tracking-widest uppercase mb-3 text-[#555]">Software Used</p>
                  <div className="flex flex-wrap gap-2">
                    {selected.software_used.map(s => (
                      <span key={s} className="software-chip">{s}</span>
                    ))}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </main>
  )
}
