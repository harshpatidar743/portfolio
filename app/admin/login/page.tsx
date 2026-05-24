'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { LockKeyhole } from 'lucide-react'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
    if (authError) { setError(authError.message); setLoading(false) }
    else router.push('/admin/dashboard')
  }

  return (
    <main className="admin-shell admin-login">
      <motion.div
        initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        className="panel admin-login-card">
        <div className="skill-icon mb-6">
          <LockKeyhole size={24} strokeWidth={2.3} />
        </div>
        <p className="eyebrow mb-3">Admin Access</p>
        <h1 className="section-title mb-4">LOGIN</h1>
        <p className="admin-meta mb-8">Sign in to publish projects, update featured work, and review contact messages.</p>

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <input required type="email" value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Email"
            className="field" />
          <input required type="password" value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Password"
            className="field" />

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button type="submit" disabled={loading}
            className="btn btn-primary disabled:opacity-50 disabled:transform-none mt-2">
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </motion.div>
    </main>
  )
}
