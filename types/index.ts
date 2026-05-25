export interface Project {
  id: string
  title: string
  category: string[]
  description: string
  thumbnail_url: string
  video_url: string
  model_url?: string
  model_type?: 'glb' | 'gltf' | 'fbx' | string
  software_used: string[]
  featured: boolean
  order_index: number
  created_at: string
}

export interface Contact {
  id: string
  name: string
  email: string
  message: string
  read: boolean
  created_at: string
}
