'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { C, G, btn, ErrorMessage } from '@/components/ui'

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const handleReset = async () => {
    setError('')
    if (!password || !confirm) { setError('Please fill in both fields.'); return }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return }
    if (password !== confirm) { setError('Passwords do not match.'); return }
    setLoading(true)
    const { error } = await supabase.auth.updateUser({ password })
    setLoading(false)
    if (error) setError(error.message)
    else setDone(true)
  }

  if (done) return (
    <div style={{ minHeight: '100vh', background: C.cream, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 16, padding: '2.5rem', maxWidth: 420, width: '100%', textAlign: 'center' }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>✅</div>
        <h2 style={{ fontSize: 22, marginBottom: 12 }}>Password updated!</h2>
        <p style={{ color: C.inkMid, ...G.sans, fontSize: 15, lineHeight: 1.7, marginBottom: 20 }}>
          Your password has been changed successfully. You can now sign in with your new password.
        </p>
        <a href="/" style={{ ...btn.primary, textDecoration: 'none', display: 'inline-block' }}>
          Go to sign in
        </a>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: C.cream, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 16, padding: '2rem', maxWidth: 420, width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <span style={{ fontSize: 32 }}>🌿</span>
          <h2 style={{ fontSize: 22, marginTop: 8 }}>Set new password</h2>
          <p style={{ fontSize: 14, color: C.inkMid, ...G.sans, marginTop: 6 }}>Choose a strong password for your account.</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <ErrorMessage message={error} />
          <div>
            <label style={G.label}>New password <span style={{ fontWeight: 400, color: C.inkLight }}>(min. 8 characters)</span></label>
            <input style={G.input} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          <div>
            <label style={G.label}>Confirm new password</label>
            <input style={G.input} type="password" value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="••••••••"
              onKeyDown={e => e.key === 'Enter' && handleReset()} />
          </div>
          <button onClick={handleReset} disabled={loading} style={{ ...btn.primary, width: '100%', opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Updating…' : 'Update password'}
          </button>
        </div>
      </div>
    </div>
  )
}
