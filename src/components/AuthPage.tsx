'use client'

import { useState } from 'react'
import { signIn, signUp, supabase } from '@/lib/supabase'
import { C, G, btn, ErrorMessage } from './ui'

type Mode = 'signin' | 'signup' | 'forgot'

export default function AuthPage({ onBack }: { onBack?: () => void }) {
  const [mode, setMode] = useState<Mode>('signup')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [forgotDone, setForgotDone] = useState(false)

  const reset = () => { setError(''); setDone(false); setForgotDone(false) }

  const handleSignup = async () => {
    setError('')
    if (!email || !password) { setError('Please enter your email and password.'); return }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return }
    setLoading(true)
    const { error } = await signUp(email, password)
    setLoading(false)
    if (error) setError(error.message)
    else setDone(true)
  }

  const handleSignin = async () => {
    setError('')
    if (!email || !password) { setError('Please enter your email and password.'); return }
    setLoading(true)
    const { error } = await signIn(email, password)
    setLoading(false)
    if (error) setError('Incorrect email or password. Please try again.')
  }

  const handleForgot = async () => {
    setError('')
    if (!email) { setError('Please enter your email address first.'); return }
    setLoading(true)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    setLoading(false)
    if (error) setError(error.message)
    else setForgotDone(true)
  }

  // ── Signup success screen ──────────────────────────────────────
  if (done) return (
    <div style={{ minHeight: '100vh', background: C.cream, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 16, padding: '2.5rem', maxWidth: 440, width: '100%', textAlign: 'center' }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>📬</div>
        <h2 style={{ fontSize: 22, marginBottom: 12 }}>Check your email</h2>
        <p style={{ color: C.inkMid, ...G.sans, fontSize: 15, lineHeight: 1.7, marginBottom: 20 }}>
          We sent a confirmation link to <strong>{email}</strong>.
          Click it to verify your account, then come back here to sign in.
        </p>
        <div style={{ background: C.goldLight, border: `1px solid ${C.gold}`, borderRadius: 10, padding: '12px 14px', fontSize: 13, color: C.inkMid, ...G.sans, lineHeight: 1.6, marginBottom: 20, textAlign: 'left' }}>
          ⚠️ <strong>Important:</strong> The confirmation link will open your live Halo app — not localhost. If you see a localhost error, it means you need to update your Supabase redirect URL (see setup guide).
        </div>
        <button onClick={() => { reset(); setMode('signin') }} style={{ ...btn.primary, width: '100%' }}>
          Go to sign in
        </button>
      </div>
    </div>
  )

  // ── Forgot password success screen ────────────────────────────
  if (forgotDone) return (
    <div style={{ minHeight: '100vh', background: C.cream, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 16, padding: '2.5rem', maxWidth: 440, width: '100%', textAlign: 'center' }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>🔑</div>
        <h2 style={{ fontSize: 22, marginBottom: 12 }}>Password reset sent</h2>
        <p style={{ color: C.inkMid, ...G.sans, fontSize: 15, lineHeight: 1.7, marginBottom: 20 }}>
          We sent a password reset link to <strong>{email}</strong>. Check your inbox and follow the link to set a new password.
        </p>
        <button onClick={() => { reset(); setMode('signin') }} style={{ ...btn.primary, width: '100%' }}>
          Back to sign in
        </button>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: C.cream, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 16, padding: '2rem', maxWidth: 420, width: '100%' }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <span style={{ fontSize: 32 }}>🌿</span>
          <h2 style={{ fontSize: 22, marginTop: 8 }}>
            {mode === 'signup' ? 'Create your account' : mode === 'signin' ? 'Welcome back' : 'Reset your password'}
          </h2>
          {mode === 'forgot' && (
            <p style={{ fontSize: 14, color: C.inkMid, ...G.sans, marginTop: 6, lineHeight: 1.6 }}>
              Enter your email and we'll send you a link to reset your password.
            </p>
          )}
        </div>

        {/* Tab switcher — only for signin/signup */}
        {mode !== 'forgot' && (
          <div style={{ display: 'flex', gap: 8, marginBottom: '1.5rem' }}>
            {(['signup', 'signin'] as const).map(m => (
              <button key={m} onClick={() => { reset(); setMode(m) }} style={{
                flex: 1, padding: '10px', borderRadius: 8,
                border: `1px solid ${C.border}`,
                background: mode === m ? C.terracottaLight : 'transparent',
                color: mode === m ? C.terracottaDark : C.inkMid,
                fontWeight: mode === m ? 700 : 400,
                cursor: 'pointer', fontSize: 14, ...G.sans,
              }}>
                {m === 'signup' ? 'New member' : 'Sign in'}
              </button>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <ErrorMessage message={error} />

          {/* Email field */}
          <div>
            <label style={G.label}>Email address</label>
            <input
              style={G.input} type="email" value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              onKeyDown={e => e.key === 'Enter' && (mode === 'forgot' ? handleForgot() : mode === 'signup' ? handleSignup() : handleSignin())}
            />
          </div>

          {/* Password field — hidden on forgot screen */}
          {mode !== 'forgot' && (
            <div>
              <label style={G.label}>
                Password{' '}
                {mode === 'signup' && <span style={{ fontWeight: 400, color: C.inkLight }}>(min. 8 characters)</span>}
              </label>
              <input
                style={G.input} type="password" value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                onKeyDown={e => e.key === 'Enter' && (mode === 'signup' ? handleSignup() : handleSignin())}
              />
            </div>
          )}

          {/* Forgot password link — only on signin */}
          {mode === 'signin' && (
            <button
              onClick={() => { reset(); setMode('forgot') }}
              style={{ background: 'none', border: 'none', color: C.terracotta, fontSize: 13, cursor: 'pointer', ...G.sans, textAlign: 'right', padding: 0, marginTop: -6 }}>
              Forgot your password?
            </button>
          )}

          {/* Main action button */}
          <button
            onClick={mode === 'forgot' ? handleForgot : mode === 'signup' ? handleSignup : handleSignin}
            disabled={loading}
            style={{ ...btn.primary, width: '100%', opacity: loading ? 0.7 : 1 }}>
            {loading
              ? 'Please wait…'
              : mode === 'signup' ? 'Create account'
              : mode === 'signin' ? 'Sign in'
              : 'Send reset link'}
          </button>

          {/* Back to sign in — on forgot screen */}
          {mode === 'forgot' && (
            <button
              onClick={() => { reset(); setMode('signin') }}
              style={{ background: 'none', border: 'none', color: C.inkLight, fontSize: 13, cursor: 'pointer', ...G.sans, textAlign: 'center' }}>
              ← Back to sign in
            </button>
          )}
        </div>

        {onBack && (
          <button onClick={onBack}
            style={{ marginTop: '1rem', background: 'none', border: 'none', color: C.inkLight, fontSize: 13, cursor: 'pointer', ...G.sans, display: 'block', textAlign: 'center', width: '100%' }}>
            ← Back to home
          </button>
        )}
      </div>
    </div>
  )
}
