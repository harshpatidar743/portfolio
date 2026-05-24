'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter, useParams } from 'next/navigation'
import { ArrowLeft, Upload } from 'lucide-react'

const CATEGORIES = ['animation', '3d', 'vfx', 'motion', 'graphics']
const SOFTWARE_LIST = ['Photoshop', 'Premiere Pro', 'After Effects', 'Maya', 'Blender', 'ZBrush', 'Substance 3D', 'Nuke', 'Silhouette', 'Rotoartist']

export default function EditProject() {
  const router = useRouter()
  const { id } = useParams()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)
  const [thumbnailPreview, setThumbnailPreview] = useState('')
  const [form, setForm] = useState({
    title: '',
    category: 'animation',
    description: '',
    video_url: '',
    software_used: [] as string[],
    featured: false,
    order_index: 0,
    thumbnail_url: '',
  })

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) router.push('/admin/login')
    })

    supabase.from('projects').select('*').eq('id', id).single()
      .then(({ data }) => {
        if (data) {
          setForm(data)
          setThumbnailPreview(data.thumbnail_url || '')
        }
        setFetching(false)
      })
  }, [id, router])

  const handleThumbnail = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setThumbnailFile(file)
    setThumbnailPreview(URL.createObjectURL(file))
  }

  const toggleSoftware = (s: string) => {
    setForm(prev => ({
      ...prev,
      software_used: prev.software_used.includes(s)
        ? prev.software_used.filter(x => x !== s)
        : [...prev.software_used, s]
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      let thumbnail_url = form.thumbnail_url

      if (thumbnailFile) {
        const ext = thumbnailFile.name.split('.').pop()
        const fileName = `${Date.now()}.${ext}`
        const { error: uploadError } = await supabase.storage
          .from('thumbnails')
          .upload(fileName, thumbnailFile)
        if (uploadError) throw uploadError
        const { data: urlData } = supabase.storage
          .from('thumbnails')
          .getPublicUrl(fileName)
        thumbnail_url = urlData.publicUrl
      }

      const { error } = await supabase.from('projects')
        .update({ ...form, thumbnail_url })
        .eq('id', id)

      if (error) throw error
      router.push('/admin/dashboard')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      alert('Error: ' + message)
      setLoading(false)
    }
  }

  if (fetching) return (
    <main className="admin-shell flex items-center justify-center">
      <p className="text-[#555] tracking-widest">Loading...</p>
    </main>
  )

  return (
    <main className="admin-shell">
      <div className="admin-topbar">
        <div className="admin-topbar-inner">
        <div>
          <p className="eyebrow">Admin</p>
          <h1 className="text-2xl font-black leading-tight">EDIT PROJECT</h1>
        </div>
        <button onClick={() => router.back()} className="admin-link">
          <ArrowLeft size={16} /> Back
        </button>
        </div>
      </div>

      <div className="admin-narrow">
        <form onSubmit={handleSubmit} className="panel form-card flex flex-col gap-6">

          {/* Thumbnail */}
          <div className="form-section">
            <label className="form-label">Thumbnail Image</label>
            <label className="cursor-pointer block">
              <input type="file" accept="image/*" onChange={handleThumbnail} className="hidden" />
              {thumbnailPreview ? (
                <div className="upload-zone aspect-video">
                  <img src={thumbnailPreview} alt="preview" />
                  <div className="upload-overlay">
                    <p className="text-sm font-bold tracking-wider uppercase">Click to change</p>
                  </div>
                </div>
              ) : (
                <div className="upload-zone">
                  <Upload size={32} />
                  <p className="mt-3 text-sm font-bold tracking-wider uppercase">Click to upload thumbnail</p>
                </div>
              )}
            </label>
          </div>

          {/* Title */}
          <div className="form-section">
            <label className="form-label">Project Title *</label>
            <input required value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="field" />
          </div>

          {/* Category */}
          <div className="form-section">
            <label className="form-label">Category *</label>
            <div className="choice-group">
              {CATEGORIES.map(cat => (
                <button key={cat} type="button" onClick={() => setForm({ ...form, category: cat })}
                  className={`choice-button uppercase tracking-widest ${form.category === cat ? 'is-active' : ''}`}>
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="form-section">
            <label className="form-label">Description</label>
            <textarea rows={4} value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="field resize-none" />
          </div>

          {/* Video URL */}
          <div className="form-section">
            <label className="form-label">Video URL (Vimeo embed)</label>
            <input value={form.video_url}
              onChange={e => setForm({ ...form, video_url: e.target.value })}
              placeholder="https://player.vimeo.com/video/YOUR_ID"
              className="field" />
          </div>

          {/* Software */}
          <div className="form-section">
            <label className="form-label">Software Used</label>
            <div className="choice-group">
              {SOFTWARE_LIST.map(s => (
                <button key={s} type="button" onClick={() => toggleSoftware(s)}
                  className={`choice-button ${form.software_used.includes(s) ? 'is-active' : ''}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Featured + Order */}
          <div className="inline-setting-row">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" checked={form.featured}
                onChange={e => setForm({ ...form, featured: e.target.checked })}
                className="w-4 h-4 accent-[var(--accent)]" />
              <span className="text-sm text-[#aaa]">Feature on homepage</span>
            </label>
            <div className="flex items-center gap-3">
              <label className="form-label">Order</label>
              <input type="number" value={form.order_index}
                onChange={e => setForm({ ...form, order_index: parseInt(e.target.value) || 0 })}
                className="field w-24 text-center" />
            </div>
          </div>

          <button type="submit" disabled={loading}
            className="btn btn-primary disabled:opacity-50 disabled:transform-none mt-2">
            {loading ? 'Saving...' : 'Save Changes'}
          </button>

        </form>
      </div>
    </main>
  )
}
