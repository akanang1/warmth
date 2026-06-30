'use client'

import { useEffect, useState } from 'react'
import { getMyMatches, getMyConversations } from '@/lib/supabase'
import type { Match, Profile } from '@/lib/supabase'
import { C, G, btn, VerifiedBadge, Avatar, Spinner } from './ui'

type EnrichedMatch = Match & { other_profile: Profile }

export default function MatchesPage({
  onViewProfile,
  onOpenConversation,
}: {
  onViewProfile: (p: Profile) => void
  onOpenConversation: (matchId: string) => void
}) {
  const [matches, setMatches] = useState<EnrichedMatch[]>([])
  const [conversationByMatch, setConversationByMatch] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([getMyMatches(), getMyConversations()]).then(([matchRes, convoRes]) => {
      if (matchRes.error) setError(matchRes.error.message)
      else setMatches((matchRes.data as EnrichedMatch[]) ?? [])

      const map: Record<string, string> = {}
      ;(convoRes.data ?? []).forEach((c: any) => { map[c.match_id] = c.id })
      setConversationByMatch(map)

      setLoading(false)
    })
  }, [])

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: '1.5rem 1rem' }}>
      <h2 style={{ fontSize: 22, marginBottom: 6 }}>Your matches</h2>
      <p style={{ color: C.inkMid, ...G.sans, fontSize: 14, marginBottom: '1.5rem' }}>
        These are people who liked you back. Send the first message to start a conversation — it uses one of your monthly Intros.
      </p>

      {loading && <Spinner />}

      {!loading && error && (
        <div style={{ color: C.danger, ...G.sans, fontSize: 14 }}>{error}</div>
      )}

      {!loading && !error && matches.length === 0 && (
        <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 16, padding: '3rem', textAlign: 'center' }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>✦</div>
          <div style={{ ...G.sans, color: C.inkMid, fontSize: 15 }}>
            No matches yet. Head to Browse and like some profiles — when someone likes you back, they'll appear here.
          </div>
        </div>
      )}

      {!loading && matches.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {matches.map(m => {
            const p = m.other_profile
            if (!p) return null
            const conversationId = conversationByMatch[m.id]
            return (
              <div key={m.id} style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 14, padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: 14 }}>
                <Avatar name={p.name} color={p.avatar_color} bg={p.avatar_bg} size={52} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 2 }}>{p.name}</div>
                  <div style={{ fontSize: 13, color: C.inkMid, ...G.sans }}>
                    {p.age} · {p.city}, {p.country}
                  </div>
                  {p.seeking && (
                    <div style={{ fontSize: 12, color: C.inkLight, ...G.sans, marginTop: 2 }}>
                      Seeking: {p.seeking}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, flexShrink: 0 }}>
                  {p.verified && <VerifiedBadge />}
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      style={{ ...btn.small, fontSize: 12, padding: '6px 12px' }}
                      onClick={() => onViewProfile(p)}
                    >
                      Profile
                    </button>
                    <button
                      style={{ ...btn.primary, fontSize: 12, padding: '6px 14px' }}
                      onClick={() => conversationId && onOpenConversation(conversationId)}
                    >
                      💬 Message
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {matches.length > 0 && (
        <p style={{ marginTop: '1.5rem', fontSize: 13, color: C.inkLight, ...G.sans, textAlign: 'center' }}>
          {matches.length} mutual match{matches.length !== 1 ? 'es' : ''} ·{' '}
          <span style={{ color: C.forest }}>All members are verified ✓</span>
        </p>
      )}
    </div>
  )
}
