'use client'

import { useState } from 'react'
import { useProfiles } from '@/hooks/useProfiles'
import { C, G, btn, SafetyBanner, VerifiedBadge, Avatar, Spinner, UpgradeModal, COUNTRIES, CITIES_BY_COUNTRY } from './ui'
import type { Profile } from '@/lib/supabase'

export default function BrowsePage({
  onViewProfile,
  onUpgrade,
}: {
  onViewProfile: (p: Profile) => void
  onUpgrade: () => void
}) {
  const [countryFilter, setCountryFilter] = useState('')
  const [cityFilter, setCityFilter] = useState('')
  const [religionFilter, setReligionFilter] = useState('')
  const [bannerVisible, setBannerVisible] = useState(true)

  const { profiles, loading, limitReached, like, pass } = useProfiles({
    country: countryFilter, city: cityFilter, religion: religionFilter,
  })

  const cityOptions = countryFilter ? (CITIES_BY_COUNTRY[countryFilter] ?? []) : []

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '1.5rem 1rem' }}>
      {limitReached && (
        <UpgradeModal
          title="You've reached your monthly match limit"
          message="Free members can like up to 20 profiles a month. Upgrade to Halo Plus for unlimited likes and unlimited conversation starters."
          onClose={() => {}}
          onUpgrade={onUpgrade}
        />
      )}

      {bannerVisible && <SafetyBanner onDismiss={() => setBannerVisible(false)} />}
      {bannerVisible && <div style={{ marginBottom: '1.25rem' }} />}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: 10 }}>
        <h2 style={{ fontSize: 22, margin: 0 }}>Browse members</h2>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', ...G.sans }}>
          <select style={{ ...G.input, width: 'auto', fontSize: 13, padding: '8px 12px' }}
            value={countryFilter} onChange={e => { setCountryFilter(e.target.value); setCityFilter('') }}>
            <option value="">Everywhere</option>
            {COUNTRIES.map(c => <option key={c}>{c}</option>)}
          </select>
          {countryFilter && (
            <select style={{ ...G.input, width: 'auto', fontSize: 13, padding: '8px 12px' }}
              value={cityFilter} onChange={e => setCityFilter(e.target.value)}>
              <option value="">All cities</option>
              {cityOptions.map(c => <option key={c}>{c}</option>)}
            </select>
          )}
          <select style={{ ...G.input, width: 'auto', fontSize: 13, padding: '8px 12px' }}
            value={religionFilter} onChange={e => setReligionFilter(e.target.value)}>
            <option value="">All religions</option>
            <option>Christian</option><option>Muslim</option><option>Other</option><option>None</option>
          </select>
        </div>
      </div>

      {loading ? <Spinner /> : (
        <>
          {profiles.length === 0 && (
            <div style={{ textAlign: 'center', padding: '3rem', color: C.inkLight, ...G.sans }}>
              No more profiles to show right now. Try widening your filters, or check back soon — new members join every day.
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 16 }}>
            {profiles.map(p => (
              <div key={p.id} style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 16, padding: '1.25rem', cursor: 'pointer' }}
                onClick={() => onViewProfile(p)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <Avatar name={p.name} color={p.avatar_color} bg={p.avatar_bg} size={56} />
                  <div style={{ textAlign: 'right' }}>
                    {p.verified && <VerifiedBadge />}
                    <div style={{ fontSize: 12, color: C.inkLight, ...G.sans, marginTop: 4 }}>{p.city}, {p.country}</div>
                  </div>
                </div>
                <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 2 }}>{p.name}</div>
                <div style={{ fontSize: 13, color: C.inkMid, ...G.sans, marginBottom: 8 }}>{p.age} · {p.occupation}</div>
                {p.bio && (
                  <div style={{ fontSize: 13, color: C.inkLight, ...G.sans, lineHeight: 1.6, marginBottom: 12, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' } as any}>
                    {p.bio}
                  </div>
                )}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
                  {(p.interests ?? []).slice(0, 3).map(i => (
                    <span key={i} style={{ background: C.sand, color: C.inkMid, fontSize: 11, padding: '3px 9px', borderRadius: 20, ...G.sans }}>{i}</span>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button style={{ ...btn.small, flex: 1, background: C.sand, color: C.inkMid }}
                    onClick={e => { e.stopPropagation(); pass(p.id) }}>
                    Pass
                  </button>
                  <button style={{ ...btn.small, flex: 1 }}
                    onClick={e => { e.stopPropagation(); like(p.id) }}>
                    🤍 Like
                  </button>
                  <button style={{ ...btn.primary, flex: 1, padding: '7px 10px', fontSize: 13 }}
                    onClick={e => { e.stopPropagation(); onViewProfile(p) }}>
                    View
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
