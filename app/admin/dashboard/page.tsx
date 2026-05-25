'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Project, Contact } from '@/types'
import { Plus, Trash2, Star, StarOff, Mail, LogOut, Edit } from 'lucide-react'

export default function Dashboard() {
  const [projects, setProjects] = useState<Project[]>([])
  const [contacts, setContacts] = useState<Contact[]>([])
  const [tab, setTab] = useState<'projects' | 'contacts'>('projects')
  const [loading, setLoading] = useState(true)
  const router = useRouter()


  useEffect(() => {
    let active = true

    const loadAdminData = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        router.push('/admin/login')
        return
      }

      const [{ data: projectsData }, { data: contactsData }] = await Promise.all([
        supabase.from('projects').select('*').order('order_index', { ascending: true }),
        supabase.from('contacts').select('*').order('created_at', { ascending: false }),
      ])

      if (!active) return
      if (projectsData) setProjects(projectsData)
      if (contactsData) setContacts(contactsData)
      setLoading(false)
    }

    loadAdminData()

    return () => {
      active = false
    }
  }, [router])

  const deleteProject = async (id: string) => {
    if (!confirm('Delete this project?')) return
    await supabase.from('projects').delete().eq('id', id)
    setProjects(prev => prev.filter(p => p.id !== id))
  }

  const toggleFeatured = async (p: Project) => {
    await supabase.from('projects').update({ featured: !p.featured }).eq('id', p.id)
    setProjects(prev => prev.map(x => x.id === p.id ? { ...x, featured: !x.featured } : x))
  }

  const markRead = async (id: string) => {
    await supabase.from('contacts').update({ read: true }).eq('id', id)
    setContacts(prev => prev.map(c => c.id === id ? { ...c, read: true } : c))
  }

  const logout = async () => {
    await supabase.auth.signOut()
    router.push('/admin/login')
  }

  const unread = contacts.filter(c => !c.read).length

  return (
    <main className="admin-shell">
      {/* Top bar */}
      <div className="admin-topbar">
        <div className="admin-topbar-inner">
        <div>
          <p className="eyebrow">Admin</p>
          <h1 className="text-2xl font-black leading-tight">DASHBOARD</h1>
        </div>
        <div className="flex gap-4 items-center flex-wrap">
          <Link href="/" className="admin-link">View Site</Link>
          <button onClick={logout} className="admin-link">
            <LogOut size={16} /> Logout
          </button>
        </div>
        </div>
      </div>

      <div className="admin-container">
        {/* Tabs */}
        <div className="admin-tabs">
          {(['projects', 'contacts'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`admin-tab ${tab === t ? 'is-active' : ''}`}>
              {t} {t === 'contacts' && unread > 0 && `(${unread} new)`}
            </button>
          ))}
        </div>

        {/* PROJECTS TAB */}
        {tab === 'projects' && (
          <div>
            <div className="admin-action-row">
              <p className="admin-meta">{projects.length} projects total</p>
              <Link href="/admin/projects/new"
                className="btn btn-primary">
                <Plus size={16} /> Add Project
              </Link>
            </div>

            {loading ? (
              <div className="admin-list">
                {[...Array(3)].map((_, i) => <div key={i} className="panel h-24 work-skeleton" />)}
              </div>
            ) : projects.length === 0 ? (
              <div className="panel work-empty flex flex-col items-center justify-center text-center px-6 text-[#777]">
                <p className="text-5xl mb-4">🎬</p>
                <p className="text-2xl font-black text-white mb-2">No projects yet</p>
                <p className="admin-meta mb-6">Create your first project to show it on the Work page.</p>
                <Link href="/admin/projects/new"
                  className="btn btn-primary">
                  Add First Project
                </Link>
              </div>
            ) : (
              <div className="admin-list">
                {projects.map((p, i) => (
                  <motion.div key={p.id}
                    initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="panel admin-row">
                    {/* Thumbnail */}
                    <div className="admin-thumb">
                      {p.thumbnail_url
                        ? <img src={p.thumbnail_url} alt={p.title} className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center text-[#333]">🎬</div>}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-black truncate">{p.title}</h3>
                      <p className="text-xs text-[#666] uppercase tracking-wider">{p.category?.join(', ')}</p>
                    </div>

                    {/* Actions */}
                    <div className="admin-row-actions flex items-center gap-2 flex-shrink-0">
                      <button onClick={() => toggleFeatured(p)} title={p.featured ? 'Unfeature' : 'Feature'} className="icon-button">
                        {p.featured
                          ? <Star size={18} fill="var(--accent)" color="var(--accent)" />
                          : <StarOff size={18} />}
                      </button>
                      <Link href={`/admin/projects/edit/${p.id}`} className="icon-button" title="Edit">
                        <Edit size={18} />
                      </Link>
                      <button onClick={() => deleteProject(p.id)} className="icon-button is-danger" title="Delete">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* CONTACTS TAB */}
        {tab === 'contacts' && (
          <div className="admin-list">
            {contacts.length === 0 ? (
              <div className="panel work-empty flex flex-col items-center justify-center text-center px-6 text-[#777]">
                <Mail size={48} className="mx-auto mb-4 opacity-30" />
                <p className="text-2xl font-black text-white mb-2">No messages yet</p>
                <p className="admin-meta">Contact form submissions will appear here.</p>
              </div>
            ) : contacts.map((c, i) => (
              <motion.div key={c.id}
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`panel contact-card ${c.read ? '' : 'is-unread'}`}>
                <div className="flex justify-between items-start gap-4 mb-3">
                  <div>
                    <h3 className="font-black">{c.name}
                      {!c.read && <span className="badge ml-2">NEW</span>}
                    </h3>
                    <a href={`mailto:${c.email}`} className="text-sm hover:text-white transition-colors"
                      style={{ color: 'var(--accent)' }}>{c.email}</a>
                  </div>
                  <p className="text-xs text-[#555]">{new Date(c.created_at).toLocaleDateString()}</p>
                </div>
                <p className="text-[#888] leading-relaxed mb-4">{c.message}</p>
                {!c.read && (
                  <button onClick={() => markRead(c.id)}
                    className="btn btn-outline min-h-0 px-4 py-2 text-xs">
                    Mark as Read
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
