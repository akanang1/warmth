'use client'

import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { upgradeToPlus, FREE_PLAN_LIMITS } from '@/lib/supabase'
import { C, G, btn, PlusBadge } from './ui'

export default function PlusPage() {
  const { profile, refreshProfile } = useAuth()
  const [upgrading, setUpgrading] = useState(false)
  const [done, setDone] = useState(false)

  if (!profile) return null

  const isPlus = profile.plan === 'plus'

  const handleUpgrade = async () => {
    setUpgrading(true)
    // In production this opens a Stripe/Paystack checkout instead.
    // For now it simulates instant upgrade so you can ship today.
    await upgradeToPlus(profile.id)
    await refreshProfile()
    setUpgrading(false)
    setDone(true)
  }

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '1.5rem 1rem' }}>
      {isPlus ? (
        <div style={{ background: C.plusLight, border: `1px solid ${C.plus}33`, borderRadius: 16, padding: '2rem', textAlign: 'center' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>✦</div>
          <h2 style={{ fontSize: 22, marginBottom: 8, color: C.plus }}>You're on Halo Plus</h2>
          <p style={{ ...G.sans, fontSize: 14, color: C.inkMid, lineHeight: 1.7, marginBottom: 16 }}>
            Unlimited likes, unlimited Intros, and your Halo Plus badge is visible to everyone you connect with.
          </p>
          <PlusBadge />
          {profile.plan_renews_at && (
            <p style={{ ...G.sans, fontSize: 12, color: C.inkLight, marginTop: 16 }}>
              Renews on {new Date(profile.plan_renews_at).toLocaleDateString()}
            </p>
          )}
        </div>
      ) : (
        <>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <span style={{ fontSize: 32 }}>✦</span>
            <h2 style={{ fontSize: 24, margin: '8px 0 6px' }}>Upgrade to Halo Plus</h2>
            <p style={{ ...G.sans, fontSize: 14, color: C.inkMid, lineHeight: 1.6 }}>
              For people who are serious about finding someone — and want others to know it.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: '2rem' }}>
            {/* Free column */}
            <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 16, padding: '1.5rem' }}>
              <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Free</div>
              <div style={{ fontSize: 13, color: C.inkLight, ...G.sans, marginBottom: 16 }}>Get started</div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  `${FREE_PLAN_LIMITS.matchesPerMonth} likes / month`,
                  `${FREE_PLAN_LIMITS.introsPerMonth} conversation starters / month`,
                  'Full global browsing',
                  'Verified profile badge',
                ].map(f => (
                  <li key={f} style={{ fontSize: 13, ...G.sans, color: C.inkMid, display: 'flex', gap: 8 }}>
                    <span style={{ color: C.forest }}>✓</span> {f}
                  </li>
                ))}
              </ul>
            </div>

            {/* Plus column */}
            <div style={{ background: C.plusLight, border: `1.5px solid ${C.plus}`, borderRadius: 16, padding: '1.5rem', position: 'relative' }}>
              <div style={{ position: 'absolute', top: -10, right: 16, background: C.plus, color: C.white, fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 20, ...G.sans }}>
                RECOMMENDED
              </div>
              <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4, color: C.plus }}>Halo Plus</div>
              <div style={{ fontSize: 13, color: C.inkMid, ...G.sans, marginBottom: 16 }}>$9.99 / month</div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  'Unlimited likes',
                  'Unlimited conversation starters',
                  'Halo Plus badge on your profile',
                  'Priority visibility in Browse',
                  'See who liked you first',
                ].map(f => (
                  <li key={f} style={{ fontSize: 13, ...G.sans, color: C.ink, display: 'flex', gap: 8 }}>
                    <span style={{ color: C.plus }}>✦</span> {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {done ? (
            <div style={{ textAlign: 'center', color: C.forest, ...G.sans, fontSize: 14, fontWeight: 600 }}>
              ✓ You're now on Halo Plus! Refresh to see your new badge.
            </div>
          ) : (
            <button style={{ ...btn.plus, width: '100%', opacity: upgrading ? 0.7 : 1 }} onClick={handleUpgrade} disabled={upgrading}>
              {upgrading ? 'Upgrading…' : 'Upgrade to Halo Plus — $9.99/month'}
            </button>
          )}

          <p style={{ textAlign: 'center', fontSize: 11, color: C.inkLight, ...G.sans, marginTop: 14, lineHeight: 1.6 }}>
            Cancel anytime. Payments processed securely — Stripe/Paystack integration coming at full launch.
          </p>
        </>
      )}
    </div>
  )
}
