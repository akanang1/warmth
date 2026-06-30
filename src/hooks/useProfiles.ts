'use client'

import { useEffect, useState, useCallback } from 'react'
import {
  browseProfiles,
  getMyLikes,
  likeProfile,
  passProfile,
  type Profile,
  type Like,
} from '@/lib/supabase'

export function useProfiles(filters: { country?: string; city?: string; religion?: string } = {}) {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [myLikes, setMyLikes] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [limitReached, setLimitReached] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    const [{ data: profileData, error: pErr }, { data: likeData }] = await Promise.all([
      browseProfiles(filters),
      getMyLikes(),
    ])

    if (pErr) setError(pErr.message)
    else {
      setProfiles(profileData ?? [])
      setMyLikes(new Set((likeData ?? []).map((l: Like) => l.liked_id)))
    }
    setLoading(false)
  }, [filters.country, filters.city, filters.religion])

  useEffect(() => { load() }, [load])

  const like = useCallback(async (profileId: string) => {
    // Optimistic update
    setProfiles(prev => prev.filter(p => p.id !== profileId))
    setMyLikes(prev => new Set(prev).add(profileId))

    const { error, limitReached: hitLimit } = await likeProfile(profileId)

    if (hitLimit) {
      setLimitReached(true)
      // Roll back optimistic removal — they didn't actually get to like
      load()
      return { limitReached: true }
    }
    if (error) {
      load() // rollback by reloading
      return { limitReached: false }
    }
    return { limitReached: false }
  }, [load])

  const pass = useCallback(async (profileId: string) => {
    // Soft decline — silently remove from rotation, no notification
    setProfiles(prev => prev.filter(p => p.id !== profileId))
    try {
      await passProfile(profileId)
    } catch {
      // Non-critical if this fails — just reload next time
    }
  }, [])

  return { profiles, myLikes, loading, error, limitReached, like, pass, reload: load }
}
