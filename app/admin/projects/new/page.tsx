'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Upload } from 'lucide-react'

const CATEGORIES = ['animation', '3d', 'vfx', 'motion graphics', 'graphics']
const SOFTWARE_LIST = ['Photoshop', 'Premiere Pro', 'After Effects', 'Maya', 'Blender', 'ZBrush', 'Substance 3D', 'Nuke', 'Silhouette', 'Rotoartist']

export default function NewProject() {
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) router.push('/admin/login')
    })
  }, [router])

  const [loading, setLoading] = useState(false)
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)
  const [thumbnailPreview, setThumbnailPreview] = useState('')
  const [modelFile, setModelFile] = useState<File | null>(null)
  const [form, setForm] = useState({
    title: '',
    category: [] as string[],
    description: '',
    video_url: '',
    software_used: [] as string[],
    featured: false,
    order_index: 0,
  })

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
      let thumbnail_url = ''
      let model_url = ''
      let model_type = ''

      // Upload thumbnail to Supabase Storage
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

      // Upload 3D model to Supabase Storage
      if (modelFile) {
        const ext = modelFile.name.split('.').pop()?.toLowerCase() || ''
        model_type = ext
        const fileName = `${Date.now()}_model.${ext}`
        const { error: uploadError } = await supabase.storage
          .from('models')
          .upload(fileName, modelFile)

        if (uploadError) throw uploadError

        const { data: urlData } = supabase.storage
          .from('models')
          .getPublicUrl(fileName)

        model_url = urlData.publicUrl
      }

      // Insert project into DB
      const { error } = await supabase.from('projects').insert([{
        ...form,
        thumbnail_url,
        ...(model_url ? { model_url, model_type } : {})
      }])

      if (error) throw error

      router.push('/admin/dashboard')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      alert('Error: ' + message)
      setLoading(false)
    }
  }

  return (
    <main className="admin-shell">
      <div className="admin-topbar">
        <div className="admin-topbar-inner">
        <div>
          <p className="eyebrow">Admin</p>
          <h1 className="text-2xl font-black leading-tight">ADD PROJECT</h1>
        </div>
        <button onClick={() => router.back()} className="admin-link">
          <ArrowLeft size={16} /> Back
        </button>
        </div>
      </div>

      <div className="admin-narrow">
        <form onSubmit={handleSubmit} className="panel form-card flex flex-col gap-6">

          {/* Thumbnail Upload */}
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
                  <p className="text-xs mt-1">PNG, JPG, WEBP</p>
                </div>
              )}
            </label>
          </div>

          {/* 3D Model Upload */}
          <div className="form-section">
            <label className="form-label">3D Model File (Optional)</label>
            <label className="cursor-pointer block">
              <input type="file" accept=".fbx,.glb,.gltf" onChange={e => setModelFile(e.target.files?.[0] || null)} className="hidden" />
              <div className="upload-zone">
                <Upload size={32} />
                <p className="mt-3 text-sm font-bold tracking-wider uppercase">
                  {modelFile ? modelFile.name : 'Click to upload 3D model'}
                </p>
                <p className="text-xs mt-1">.FBX, .GLB, .GLTF</p>
              </div>
            </label>
          </div>

          {/* Title */}
          <div className="form-section">
            <label className="form-label">Project Title *</label>
            <input required value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Dragon Animation Reel"
              className="field" />
          </div>

          {/* Category */}
          <div className="form-section">
            <label className="form-label">Category *</label>
            <div className="choice-group">
              {CATEGORIES.map(cat => (
                <button key={cat} type="button" onClick={() => setForm(prev => ({
                  ...prev,
                  category: prev.category.includes(cat) ? prev.category.filter(x => x !== cat) : [...prev.category, cat]
                }))}
                  className={`choice-button uppercase tracking-widest ${form.category.includes(cat) ? 'is-active' : ''}`}>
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
              placeholder="Describe the project, tools used, your role..."
              className="field resize-none" />
          </div>

          {/* Video URL */}
          <div className="form-section">
            <label className="form-label">Video URL (Vimeo embed)</label>
            <input value={form.video_url}
              onChange={e => setForm({ ...form, video_url: e.target.value })}
              placeholder="https://player.vimeo.com/video/YOUR_ID"
              className="field" />
            <p className="text-xs text-[#555] mt-2">On Vimeo → Share → Embed → copy src URL from iframe</p>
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

          {/* Submit */}
          <button type="submit" disabled={loading}
            className="btn btn-primary disabled:opacity-50 disabled:transform-none mt-2">
            {loading ? 'Publishing...' : 'Publish Project'}
          </button>

        </form>
      </div>
    </main>
  )
}
