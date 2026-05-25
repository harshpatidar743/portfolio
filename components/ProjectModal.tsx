'use client'

import { useEffect, useState } from 'react'
import { Box, Film, X } from 'lucide-react'
import { motion } from 'framer-motion'
import { Project } from '@/types'
import ModelViewer from './ModelViewer'

type ProjectModalProps = {
  project: Project
  onClose: () => void
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  const hasVideo = Boolean(project.video_url)
  const hasModel = Boolean(project.model_url)
  const [view, setView] = useState<'video' | 'model'>(hasVideo ? 'video' : 'model')

  useEffect(() => {
    setView(hasVideo ? 'video' : 'model')
  }, [hasVideo, project.id])

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="panel project-modal"
        onClick={e => e.stopPropagation()}>
        {(hasVideo || hasModel) && (
          <>
            {hasVideo && hasModel && (
              <div className="media-tabs">
                <button
                  type="button"
                  onClick={() => setView('video')}
                  className={`media-tab ${view === 'video' ? 'is-active' : ''}`}>
                  <Film size={16} /> Video
                </button>
                <button
                  type="button"
                  onClick={() => setView('model')}
                  className={`media-tab ${view === 'model' ? 'is-active' : ''}`}>
                  <Box size={16} /> 3D Model
                </button>
              </div>
            )}

            {view === 'video' && hasVideo && (
              <div className="project-modal-media">
                <iframe src={project.video_url} title={project.title} allowFullScreen />
              </div>
            )}

            {view === 'model' && hasModel && (
              <div className="project-modal-media model-media">
                <ModelViewer modelUrl={project.model_url!} modelType={project.model_type} />
              </div>
            )}
          </>
        )}

        <div className="project-modal-body">
          <div className="flex items-start justify-between gap-5 mb-5">
            <div>
              <p className="text-xs tracking-widest uppercase mb-2" style={{ color: 'var(--accent)' }}>{project.category?.join(', ')}</p>
              <h2 className="text-3xl font-black leading-tight">{project.title}</h2>
            </div>
            <button onClick={onClose}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-[#333] text-[#aaa] transition-colors hover:border-[var(--accent)] hover:text-white"
              aria-label="Close project modal">
              <X size={18} />
            </button>
          </div>

          {project.description && (
            <p className="text-[#888] leading-relaxed mb-6">{project.description}</p>
          )}

          {project.software_used?.length > 0 && (
            <>
              <p className="text-xs tracking-widest uppercase mb-3 text-[#555]">Software Used</p>
              <div className="flex flex-wrap gap-2">
                {project.software_used.map(s => (
                  <span key={s} className="software-chip">{s}</span>
                ))}
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  )
}
