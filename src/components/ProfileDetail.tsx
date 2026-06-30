'use client'

import { useState } from 'react'
import { useProfiles } from '@/hooks/useProfiles'
import { reportProfile } from '@/lib/supabase'
import { C, G, btn, SafetyBanner, VerifiedBadge, Avatar, ErrorMessage, UpgradeModal } from './ui'
import type { Profile } from '@/lib/supabase'

const REPORT_REASONS = [
  'Asked me for money',
  'Fake profile / impersonation',
  'Abusive or inappropriate messages',
  'Spam or scam behaviour',
  'Other',
]

export default function ProfileDetail({
  profile,
  onBack,
  onUpgrade,
}: {
  profile: Profile
  onBack: () => void
  onUpgrade: () => void
}) {
  const { myLikes, like, pass, limitReached } = useProfiles()
  const liked = myLikes.has(profile.id)

  const [showReport, setShowReport] = useState(false)
  const [reportReason, setReportReason] = useState('')
  const [reportDetail, setReportDetail] = useState('')
  const [reported, setReported] = useState(false)
  const [reportError, setReportError] = useState('')
  const [reporting, setReporting] = useState(false)
  const [passed, setPassed] = useState(false)

  const handleReport = async () => {
    if (!reportReason) { setReportError('Please select a reason.'); return }
    setReporting(true)
    const { error } = await reportProfile(profile.id, reportReason, reportDetail)
    setReporting(false)
    if (error) { setReportError(error.message); return }
    setReported(true)
    setShowReport(false)
  }

  const handlePass = async () => {
    setPassed(true)
    await pass(profile.id)
    onBack()
  }

  return (
    <div style={{ maxWidth: 660, margin: '0 auto', padding: '1.5rem 1rem' }}>
      {limitReached && (
        <UpgradeModal
          title="You've reached your monthly match limit"
          message="Free members can like up to 20 profiles a month. Upgrade to Halo Plus for unlimited likes."
          onClose={() => {}}
          onUpgrade={onUpgrade}
        />
      )}

      <button style={{ ...btn.ghost, marginBottom: '1rem', padding: '8px 16px', fontSize: 13 }} onClick={onBack}>
        ← Back to browse
      </button>

      <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 16, padding: '1.5rem' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
          <Avatar name={profile.name} color={profile.avatar_color} bg={profile.avatar_bg} size={76} />
          <div>
            <h2 style={{ fontSize: 24, margin: '0 0 4px' }}>{profile.name}</h2>
            <div style={{ fontSize: 14, color: C.inkMid, ...G.sans, marginBottom: 8 }}>
              {profile.age} · {profile.occupation} · {profile.city}, {profile.country}
            </div>
            {profile.verified && <VerifiedBadge />}
          </div>
        </div>

        {/* Bio */}
        {profile.bio && (
          <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 16, marginBottom: 16 }}>
            <div style={{ fontSize: 11, color: C.inkLight, ...G.sans, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>About</div>
            <p style={{ lineHeight: 1.8, color: C.inkMid, ...G.sans, fontSize: 15, margin: 0 }}>{profile.bio}</p>
          </div>
        )}

        {/* Details grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
          {[
            ['Looking for', profile.seeking || '—'],
            ['Religion', profile.religion || 'Not specified'],
            ['Status', profile.status.charAt(0).toUpperCase() + profile.status.slice(1)],
            ['Location', `${profile.city}, ${profile.country}`],
          ].map(([k, v]) => (
            <div key={k} style={{ background: C.sand, borderRadius: 8, padding: '10px 14px' }}>
              <div style={{ fontSize: 11, color: C.inkLight, ...G.sans, marginBottom: 2 }}>{k}</div>
              <div style={{ fontSize: 14, fontWeight: 600, ...G.sans }}>{v}</div>
            </div>
          ))}
        </div>

        {/* Interests */}
        {(profile.interests ?? []).length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 11, color: C.inkLight, ...G.sans, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>Interests</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {profile.interests.map(i => (
                <span key={i} style={{ background: C.terracottaLight, color: C.terracottaDark, fontSize: 13, padding: '5px 12px', borderRadius: 20, ...G.sans }}>
                  {i}
                </span>
              ))}
            </div>
          </div>
        )}

        <SafetyBanner />

        {/* Actions */}
        <div style={{ display: 'flex', gap: 10, marginTop: 16, marginBottom: 16 }}>
          <button style={{ ...btn.small, flex: 1, padding: '11px', background: C.sand, color: C.inkMid }}
            onClick={handlePass} disabled={passed}>
            Pass
          </button>
          <button
            style={{ ...btn.primary, flex: 2, opacity: liked ? 0.7 : 1 }}
            onClick={async () => {
              const result = await like(profile.id)
              if (!result.limitReached) onBack()
            }}
            disabled={liked}
          >
            {liked ? '✓ Liked — waiting on them' : '🤍 Like this profile'}
          </button>
        </div>

        <p style={{ fontSize: 12, color: C.inkLight, ...G.sans, marginTop: -8, marginBottom: 16, lineHeight: 1.5 }}>
          If you both like each other, you'll match and be able to message — your first message uses one of your monthly Intros.
        </p>

        {/* Report */}
        {reported ? (
          <div style={{ color: C.forest, fontSize: 13, ...G.sans }}>
            ✓ Report submitted. Our moderation team will review within 24 hours.
          </div>
        ) : (
          <>
            <button
              style={{ background: 'none', border: 'none', color: C.inkLight, fontSize: 13, cursor: 'pointer', ...G.sans, textDecoration: 'underline', padding: 0 }}
              onClick={() => setShowReport(v => !v)}
            >
              🚩 Report this profile
            </button>

            {showReport && (
              <div style={{ marginTop: 12, background: C.dangerLight, border: `1px solid ${C.danger}`, borderRadius: 10, padding: 16 }}>
                <div style={{ fontWeight: 700, color: C.danger, marginBottom: 12, ...G.sans }}>Report this member</div>
                <ErrorMessage message={reportError} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, margin: '10px 0' }}>
                  {REPORT_REASONS.map(r => (
                    <label key={r} style={{ display: 'flex', gap: 10, alignItems: 'center', ...G.sans, fontSize: 13, cursor: 'pointer' }}>
                      <input type="radio" name="reason" value={r} checked={reportReason === r}
                        onChange={() => setReportReason(r)} style={{ accentColor: C.danger }} />
                      {r}
                    </label>
                  ))}
                </div>
                <textarea
                  style={{ ...G.input, minHeight: 70, resize: 'vertical', fontSize: 13, marginBottom: 12 }}
                  placeholder="Additional details (optional)…"
                  value={reportDetail}
                  onChange={e => setReportDetail(e.target.value)}
                />
                <div style={{ display: 'flex', gap: 8 }}>
                  <button style={{ ...btn.danger }} onClick={handleReport} disabled={reporting}>
                    {reporting ? 'Submitting…' : 'Submit report'}
                  </button>
                  <button style={{ ...btn.ghost, padding: '9px 16px', fontSize: 13 }} onClick={() => setShowReport(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
