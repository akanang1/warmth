'use client'

import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { updateProfile, FREE_PLAN_LIMITS } from '@/lib/supabase'
import type { Profile } from '@/lib/supabase'
import { C, G, btn, VerifiedBadge, PlusBadge, Avatar, SafetyBanner, ErrorMessage } from './ui'

export default function MyProfilePage({ profile, onUpgrade }: { profile: Profile; onUpgrade: () => void }) {
  const { refreshProfile } = useAuth()
  const [editing, setEditing] = useState(false)
  const [bio, setBio] = useState(profile.bio ?? '')
  const [seeking, setSeeking] = useState(profile.seeking ?? '')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  const handleSave = async () => {
    setSaving(true); setSaveError('')
    const { error } = await updateProfile(profile.id, { bio, seeking })
    setSaving(false)
    if (error) { setSaveError(error.message); return }
    await refreshProfile()
    setEditing(false)
  }

  const verificationSteps = [
    { label: 'Email confirmed', done: true },
    { label: 'Phone number added', done: !!profile.phone },
    { label: 'Profile photo reviewed by our team', done: profile.moderator_ok },
  ]

  const isPlus = profile.plan === 'plus'

  return (
    <div style={{ maxWidth: 660, margin: '0 auto', padding: '1.5rem 1rem' }}>
      {/* Profile card */}
      <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 16, padding: '1.5rem', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
          <Avatar name={profile.name} color={profile.avatar_color} bg={profile.avatar_bg} size={72} />
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: 24, margin: '0 0 4px' }}>{profile.name}</h2>
            <div style={{ fontSize: 14, color: C.inkMid, ...G.sans, marginBottom: 8 }}>
              {profile.age} · {profile.occupation} · {profile.city}, {profile.country}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {profile.verified
                ? <VerifiedBadge />
                : <span style={{ fontSize: 12, color: C.gold, ...G.sans }}>⏳ Pending review</span>
              }
              {isPlus && <PlusBadge />}
            </div>
          </div>
          <button style={{ ...btn.small }} onClick={() => setEditing(e => !e)}>
            {editing ? 'Cancel' : '✏️ Edit'}
          </button>
        </div>

        <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 14 }}>
          {editing ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 14 }}>
              <ErrorMessage message={saveError} />
              <div>
                <label style={G.label}>Looking for</label>
                <select style={G.input} value={seeking} onChange={e => setSeeking(e.target.value)}>
                  <option value="">Select…</option>
                  {['Friendship', 'Companionship', 'Serious relationship', 'Marriage', 'Activity partner'].map(s => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={G.label}>Bio</label>
                <textarea
                  style={{ ...G.input, minHeight: 110, resize: 'vertical', lineHeight: 1.6 }}
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  placeholder="Tell people about yourself…"
                />
              </div>
              <button style={{ ...btn.primary, opacity: saving ? 0.7 : 1 }} onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          ) : (
            <>
              {[
                ['Looking for', profile.seeking || '—'],
                ['Religion', profile.religion || 'Not specified'],
                ['Status', profile.status.charAt(0).toUpperCase() + profile.status.slice(1)],
                ['Location', `${profile.city}, ${profile.country}`],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: `1px solid ${C.border}`, fontSize: 14, ...G.sans }}>
                  <span style={{ color: C.inkLight }}>{k}</span>
                  <span style={{ fontWeight: 500 }}>{v}</span>
                </div>
              ))}
              {profile.bio && (
                <div style={{ paddingTop: 14, paddingBottom: 4 }}>
                  <div style={{ fontSize: 11, color: C.inkLight, ...G.sans, marginBottom: 6, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Bio</div>
                  <p style={{ ...G.sans, fontSize: 14, color: C.inkMid, lineHeight: 1.7, margin: 0 }}>{profile.bio}</p>
                </div>
              )}
              {(profile.interests ?? []).length > 0 && (
                <div style={{ paddingTop: 14 }}>
                  <div style={{ fontSize: 11, color: C.inkLight, ...G.sans, marginBottom: 8, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Interests</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {profile.interests.map(i => (
                      <span key={i} style={{ background: C.terracottaLight, color: C.terracottaDark, fontSize: 13, padding: '5px 12px', borderRadius: 20, ...G.sans }}>
                        {i}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Plan & usage */}
      <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 16, padding: '1.5rem', marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ fontSize: 16, margin: 0 }}>Your plan</h3>
          {isPlus ? <PlusBadge /> : <span style={{ fontSize: 12, color: C.inkLight, ...G.sans }}>Free</span>}
        </div>

        {!isPlus && (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
              <UsageBar label="Likes this month" used={profile.matches_used_this_month} limit={FREE_PLAN_LIMITS.matchesPerMonth} />
              <UsageBar label="Conversation starters this month" used={profile.intros_used_this_month} limit={FREE_PLAN_LIMITS.introsPerMonth} />
            </div>
            <button style={{ ...btn.plus, width: '100%' }} onClick={onUpgrade}>
              ✦ Upgrade to Halo Plus
            </button>
          </>
        )}
        {isPlus && (
          <p style={{ ...G.sans, fontSize: 13, color: C.inkMid, lineHeight: 1.6 }}>
            You have unlimited likes and conversation starters. Thank you for supporting Halo.
          </p>
        )}
      </div>

      {/* Verification status */}
      <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 16, padding: '1.5rem', marginBottom: 16 }}>
        <h3 style={{ fontSize: 16, marginBottom: 14 }}>Verification status</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {verificationSteps.map(s => (
            <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
                background: s.done ? C.forestLight : C.sand,
                color: s.done ? C.forest : C.inkLight,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, fontWeight: 700,
              }}>
                {s.done ? '✓' : '○'}
              </div>
              <span style={{ fontSize: 14, ...G.sans, color: s.done ? C.ink : C.inkLight }}>{s.label}</span>
            </div>
          ))}
        </div>
        {!profile.verified && (
          <p style={{ fontSize: 13, color: C.inkMid, ...G.sans, marginTop: 14, lineHeight: 1.6, padding: '10px', background: C.goldLight, borderRadius: 8 }}>
            ⏳ Our team is reviewing your profile photo. You'll receive an email once approved — usually within 24 hours.
          </p>
        )}
      </div>

      <SafetyBanner />
    </div>
  )
}

function UsageBar({ label, used, limit }: { label: string; used: number; limit: number }) {
  const pct = Math.min(100, (used / limit) * 100)
  const isNearLimit = used >= limit
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ fontSize: 12, color: C.inkMid, ...G.sans }}>{label}</span>
        <span style={{ fontSize: 12, color: isNearLimit ? C.danger : C.inkLight, ...G.sans, fontWeight: 600 }}>{used} / {limit}</span>
      </div>
      <div style={{ height: 6, background: C.sand, borderRadius: 4, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: isNearLimit ? C.danger : C.terracotta, borderRadius: 4, transition: 'width 0.3s' }} />
      </div>
    </div>
  )
}
