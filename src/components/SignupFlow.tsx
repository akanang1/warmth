'use client'

import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { createProfile } from '@/lib/supabase'
import { C, G, btn, SafetyBanner, ErrorMessage, COUNTRIES, CITIES_BY_COUNTRY } from './ui'

const AVATAR_COLORS = [
  { color: '#2D5A3D', bg: '#E3EDE6' }, { color: '#185FA5', bg: '#E6F1FB' },
  { color: '#993C1D', bg: '#FAECE7' }, { color: '#534AB7', bg: '#EEEDFE' },
  { color: '#0F6E56', bg: '#E1F5EE' }, { color: '#854F0B', bg: '#FAEEDA' },
]

const ALL_INTERESTS = [
  'Cooking', 'Reading', 'Faith & worship', 'Walking', 'Travel', 'Music',
  'Gardening', 'Chess', 'Family', 'Fashion', 'Business', 'Writing',
]

export default function SignupFlow() {
  const { user, refreshProfile } = useAuth()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    name: '', age: '', country: COUNTRIES[0], city: CITIES_BY_COUNTRY[COUNTRIES[0]][0],
    occupation: '', status: 'single', religion: '', seeking: '', bio: '',
    interests: [] as string[], phone: '',
  })
  const [pledges, setPledges] = useState([false, false, false, false])
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const up = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }))

  const handleCountryChange = (country: string) => {
    setForm(f => ({ ...f, country, city: CITIES_BY_COUNTRY[country][0] }))
  }

  const toggleInterest = (i: string) => {
    setForm(f => ({
      ...f,
      interests: f.interests.includes(i) ? f.interests.filter(x => x !== i) : [...f.interests, i],
    }))
  }

  const togglePledge = (i: number) => {
    setPledges(prev => prev.map((v, idx) => idx === i ? !v : v))
  }

  const handleSubmit = async () => {
    if (!user) return
    if (!pledges.every(Boolean)) { setError('Please confirm all safety pledges.'); return }
    setSubmitting(true); setError('')

    const colorIdx = user.id.charCodeAt(0) % AVATAR_COLORS.length
    const { color, bg } = AVATAR_COLORS[colorIdx]

    const { error: err } = await createProfile({
      id: user.id,
      name: form.name,
      age: parseInt(form.age),
      country: form.country,
      city: form.city,
      occupation: form.occupation,
      status: form.status as any,
      religion: form.religion,
      seeking: form.seeking,
      bio: form.bio,
      interests: form.interests,
      phone: form.phone,
      avatar_color: color,
      avatar_bg: bg,
    })

    if (err) { setError(err.message); setSubmitting(false); return }
    await refreshProfile()
  }

  const steps = ['Basic info', 'About you', 'Safety pledge']
  const cityOptions = CITIES_BY_COUNTRY[form.country] ?? []

  return (
    <div style={{ minHeight: '100vh', background: C.cream, padding: '2rem 1rem' }}>
      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <span style={{ fontSize: 28 }}>✦</span>
          <h2 style={{ fontSize: 26, margin: '8px 0 4px' }}>Join Halo</h2>
          <p style={{ color: C.inkMid, ...G.sans, fontSize: 14 }}>Step {step} of 3 — {steps[step - 1]}</p>
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: '1.5rem' }}>
          {steps.map((_, i) => (
            <div key={i} style={{
              flex: 1, height: 4, borderRadius: 2,
              background: i < step ? C.terracotta : C.border,
              transition: 'background 0.3s',
            }} />
          ))}
        </div>

        <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 16, padding: '1.5rem' }}>
          <ErrorMessage message={error} />

          {/* ── Step 1: Basic info ── */}
          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h3 style={{ marginBottom: 0 }}>Tell us about yourself</h3>
              <p style={{ color: C.inkLight, ...G.sans, fontSize: 13, margin: 0, lineHeight: 1.6 }}>
                Halo welcomes adults 18+, and most of our members are 35 and above, looking for something real.
              </p>
              <div>
                <label style={G.label}>Full name</label>
                <input style={G.input} value={form.name} onChange={e => up('name', e.target.value)} placeholder="e.g. Sarah Johnson" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={G.label}>Age</label>
                  <input style={G.input} type="number" value={form.age} onChange={e => up('age', e.target.value)} placeholder="e.g. 41" min="18" max="100" />
                </div>
                <div>
                  <label style={G.label}>Relationship status</label>
                  <select style={G.input} value={form.status} onChange={e => up('status', e.target.value)}>
                    <option value="single">Single</option>
                    <option value="divorced">Divorced</option>
                    <option value="widowed">Widowed</option>
                    <option value="separated">Separated</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={G.label}>Country</label>
                  <select style={G.input} value={form.country} onChange={e => handleCountryChange(e.target.value)}>
                    {COUNTRIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={G.label}>City</label>
                  <select style={G.input} value={form.city} onChange={e => up('city', e.target.value)}>
                    {cityOptions.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label style={G.label}>Occupation</label>
                <input style={G.input} value={form.occupation} onChange={e => up('occupation', e.target.value)} placeholder="e.g. Marketing Director" />
              </div>
              <div>
                <label style={G.label}>Phone number</label>
                <input style={G.input} value={form.phone} onChange={e => up('phone', e.target.value)} placeholder="+1 555 123 4567" />
              </div>
              <button
                style={{ ...btn.primary, width: '100%' }}
                onClick={() => {
                  setError('')
                  if (!form.name || !form.age) { setError('Please fill in your name and age.'); return }
                  if (parseInt(form.age) < 18) { setError('You must be 18 or older to join Halo.'); return }
                  if (!form.phone) { setError('Please add a phone number.'); return }
                  setStep(2)
                }}>
                Continue →
              </button>
            </div>
          )}

          {/* ── Step 2: About you ── */}
          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h3>About you</h3>
              <div>
                <label style={G.label}>I'm looking for</label>
                <select style={G.input} value={form.seeking} onChange={e => up('seeking', e.target.value)}>
                  <option value="">Select…</option>
                  {['Friendship', 'Companionship', 'Serious relationship', 'Marriage', 'Activity partner'].map(s => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={G.label}>Religion</label>
                <select style={G.input} value={form.religion} onChange={e => up('religion', e.target.value)}>
                  <option value="">Prefer not to say</option>
                  <option>Christian</option>
                  <option>Muslim</option>
                  <option>Other</option>
                  <option>None</option>
                </select>
              </div>
              <div>
                <label style={G.label}>A little about yourself</label>
                <textarea
                  style={{ ...G.input, minHeight: 110, resize: 'vertical', lineHeight: 1.6 }}
                  value={form.bio}
                  onChange={e => up('bio', e.target.value)}
                  placeholder="Write a few sentences about your life, your personality, and what you're hoping to find here…"
                />
              </div>
              <div>
                <label style={G.label}>Interests (select all that apply)</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                  {ALL_INTERESTS.map(i => (
                    <button key={i} onClick={() => toggleInterest(i)} style={{
                      background: form.interests.includes(i) ? C.terracottaLight : C.sand,
                      color: form.interests.includes(i) ? C.terracottaDark : C.inkMid,
                      border: `1px solid ${form.interests.includes(i) ? C.terracotta : C.border}`,
                      borderRadius: 20, padding: '6px 14px', fontSize: 13, cursor: 'pointer', ...G.sans,
                    }}>
                      {i}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button style={{ ...btn.ghost, flex: 1 }} onClick={() => setStep(1)}>← Back</button>
                <button style={{ ...btn.primary, flex: 2 }} onClick={() => { setError(''); setStep(3) }}>Continue →</button>
              </div>
            </div>
          )}

          {/* ── Step 3: Safety pledge ── */}
          {step === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h3>Safety pledge</h3>
              <p style={{ color: C.inkMid, ...G.sans, fontSize: 14, lineHeight: 1.6, margin: 0 }}>
                Halo is built on trust. Please read and confirm each of the following before joining our community.
              </p>
              <SafetyBanner />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  'I will never send money or gifts to someone I have only met online.',
                  'I will not share my home address or bank details through the app.',
                  'I will report any member who asks me for money or personal information.',
                  'I understand Halo staff will never ask for payment through chat.',
                ].map((pledge, i) => (
                  <label key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={pledges[i]}
                      onChange={() => togglePledge(i)}
                      style={{ marginTop: 3, flexShrink: 0, accentColor: C.terracotta, width: 16, height: 16 }}
                    />
                    <span style={{ fontSize: 14, ...G.sans, color: C.inkMid, lineHeight: 1.6 }}>{pledge}</span>
                  </label>
                ))}
              </div>

              <div style={{ background: C.forestLight, borderRadius: 10, padding: '12px 14px', fontSize: 13, color: C.forest, ...G.sans, lineHeight: 1.6 }}>
                🛡️ After joining, our team will review your profile photo within 24 hours.
                Once approved, you'll receive the <strong>Verified ✓</strong> badge.
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <button style={{ ...btn.ghost, flex: 1 }} onClick={() => setStep(2)}>← Back</button>
                <button
                  style={{ ...btn.primary, flex: 2, opacity: submitting ? 0.7 : 1 }}
                  onClick={handleSubmit}
                  disabled={submitting}>
                  {submitting ? 'Creating profile…' : 'Join Halo →'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
