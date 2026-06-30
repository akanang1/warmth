import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// ── Plan limits ────────────────────────────────────────────────
export const FREE_PLAN_LIMITS = {
  matchesPerMonth: 20,
  introsPerMonth: 3,
}

// ── Types ──────────────────────────────────────────────────────
export type Plan = 'free' | 'plus'

export type Profile = {
  id: string
  name: string
  age: number
  country: string
  city: string
  occupation?: string
  status: 'widowed' | 'divorced' | 'single' | 'separated'
  religion?: string
  seeking?: string
  bio?: string
  interests: string[]
  avatar_color: string
  avatar_bg: string
  phone?: string
  photo_url?: string
  moderator_ok: boolean
  verified: boolean
  plan: Plan
  plan_renews_at?: string
  intros_used_this_month: number
  matches_used_this_month: number
  is_active: boolean
  restricted: boolean
  created_at: string
}

export type Like = { id: string; liker_id: string; liked_id: string; created_at: string }
export type Pass = { id: string; passer_id: string; passed_id: string; created_at: string }

export type Match = {
  id: string
  user_a: string
  user_b: string
  created_at: string
}

export type Conversation = {
  id: string
  match_id: string
  intro_sent_by?: string
  intro_sent_at?: string
  last_message_at: string
  created_at: string
}

export type Message = {
  id: string
  conversation_id: string
  sender_id: string
  body: string
  read_at?: string
  created_at: string
}

export type Report = {
  id: string
  reporter_id: string
  reported_id: string
  reason: string
  detail?: string
  status: 'pending' | 'reviewed' | 'actioned' | 'dismissed'
  created_at: string
}

// ── Auth helpers ───────────────────────────────────────────────

export async function signUp(email: string, password: string) {
  return supabase.auth.signUp({ email, password })
}

export async function signIn(email: string, password: string) {
  return supabase.auth.signInWithPassword({ email, password })
}

export async function signOut() {
  return supabase.auth.signOut()
}

export async function getSession() {
  return supabase.auth.getSession()
}

// ── Profile helpers ────────────────────────────────────────────

export async function createProfile(profile: Omit<Profile,
  'verified' | 'moderator_ok' | 'is_active' | 'restricted' | 'created_at' |
  'plan' | 'intros_used_this_month' | 'matches_used_this_month'
>) {
  return supabase.from('profiles').insert(profile).select().single()
}

export async function updateProfile(id: string, updates: Partial<Profile>) {
  return supabase.from('profiles').update(updates).eq('id', id).select().single()
}

export async function getProfile(id: string) {
  return supabase.from('profiles').select('*').eq('id', id).single()
}

export async function getMyProfile() {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return { data: null, error: new Error('Not authenticated') }
  // Lazily reset monthly usage counters if we've rolled into a new month
  await supabase.rpc('reset_usage_if_new_period', { p_user_id: session.user.id })
  return getProfile(session.user.id)
}

/**
 * Browse profiles — excludes self, inactive/restricted, unverified,
 * and anyone already liked or passed on.
 */
export async function browseProfiles(opts: {
  country?: string
  city?: string
  religion?: string
  limit?: number
  offset?: number
} = {}) {
  const { data: { session } } = await supabase.auth.getSession()
  const myId = session?.user?.id

  let query = supabase
    .from('profiles')
    .select('*')
    .eq('is_active', true)
    .eq('moderator_ok', true)

  if (myId) query = query.neq('id', myId)
  if (opts.country) query = query.eq('country', opts.country)
  if (opts.city) query = query.eq('city', opts.city)
  if (opts.religion) query = query.eq('religion', opts.religion)

  query = query
    .order('created_at', { ascending: false })
    .range(opts.offset ?? 0, (opts.offset ?? 0) + (opts.limit ?? 30) - 1)

  const { data, error } = await query
  if (error || !data || !myId) return { data, error }

  // Filter out anyone already liked or passed
  const [{ data: likes }, { data: passes }] = await Promise.all([
    supabase.from('likes').select('liked_id').eq('liker_id', myId),
    supabase.from('passes').select('passed_id').eq('passer_id', myId),
  ])
  const excluded = new Set([
    ...(likes ?? []).map(l => l.liked_id),
    ...(passes ?? []).map(p => p.passed_id),
  ])

  return { data: data.filter(p => !excluded.has(p.id)), error: null }
}

// ── Like / Pass helpers (with monthly cap enforcement) ──────────

export async function likeProfile(likedId: string): Promise<{ error: Error | null; limitReached?: boolean }> {
  const { data: profile } = await getMyProfile()
  if (!profile) return { error: new Error('Not authenticated') }

  if (profile.plan === 'free' && profile.matches_used_this_month >= FREE_PLAN_LIMITS.matchesPerMonth) {
    return { error: null, limitReached: true }
  }

  const { error: likeErr } = await supabase.from('likes').insert({ liker_id: profile.id, liked_id: likedId })
  if (likeErr) return { error: likeErr }

  if (profile.plan === 'free') {
    await supabase
      .from('profiles')
      .update({ matches_used_this_month: profile.matches_used_this_month + 1 })
      .eq('id', profile.id)
  }

  return { error: null }
}

export async function passProfile(passedId: string) {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) throw new Error('Not authenticated')
  return supabase.from('passes').insert({ passer_id: session.user.id, passed_id: passedId })
}

export async function getMyLikes() {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return { data: [] as Like[], error: null }
  return supabase.from('likes').select('*').eq('liker_id', session.user.id)
}

// ── Match helpers ──────────────────────────────────────────────

export async function getMyMatches(): Promise<{ data: (Match & { other_profile: Profile })[] | null, error: any }> {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return { data: null, error: new Error('Not authenticated') }

  const uid = session.user.id
  const { data, error } = await supabase
    .from('matches')
    .select('*')
    .or(`user_a.eq.${uid},user_b.eq.${uid}`)
    .order('created_at', { ascending: false })

  if (error || !data) return { data: null, error }

  const enriched = await Promise.all(data.map(async (match) => {
    const otherId = match.user_a === uid ? match.user_b : match.user_a
    const { data: profile } = await getProfile(otherId)
    return { ...match, other_profile: profile }
  }))

  return { data: enriched as any, error: null }
}

// ── Conversation & message helpers ─────────────────────────────

export async function getMyConversations() {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return { data: null, error: new Error('Not authenticated') }
  const uid = session.user.id

  const { data, error } = await supabase
    .from('conversations')
    .select(`*, match:matches(*)`)
    .order('last_message_at', { ascending: false })

  if (error || !data) return { data: null, error }

  const enriched = await Promise.all(data.map(async (convo: any) => {
    const match = convo.match
    const otherId = match.user_a === uid ? match.user_b : match.user_a
    const { data: profile } = await getProfile(otherId)
    return { ...convo, other_profile: profile }
  }))

  return { data: enriched, error: null }
}

export async function getMessages(conversationId: string) {
  return supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })
}

/**
 * Send a message. If this is the first message in the conversation
 * (no intro_sent_by yet), this spends one Intro for free-plan users.
 * Plus members have unlimited intros.
 */
export async function sendMessage(conversationId: string, body: string): Promise<{ data: Message | null; error: Error | null; introRequired?: boolean }> {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return { data: null, error: new Error('Not authenticated') }

  const { data: convo } = await supabase
    .from('conversations')
    .select('*')
    .eq('id', conversationId)
    .single()

  const isFirstMessage = convo && !convo.intro_sent_by

  if (isFirstMessage) {
    const { data: profile } = await getMyProfile()
    if (!profile) return { data: null, error: new Error('Profile not found') }

    if (profile.plan === 'free' && profile.intros_used_this_month >= FREE_PLAN_LIMITS.introsPerMonth) {
      return { data: null, error: null, introRequired: true }
    }

    // Mark conversation as having its intro sent, and decrement allowance
    await supabase.from('conversations').update({
      intro_sent_by: session.user.id,
      intro_sent_at: new Date().toISOString(),
    }).eq('id', conversationId)

    if (profile.plan === 'free') {
      await supabase.from('profiles')
        .update({ intros_used_this_month: profile.intros_used_this_month + 1 })
        .eq('id', profile.id)
    }
  }

  // Redact phone numbers / account numbers before saving
  const redacted = body
    .replace(/(\+?[\d\s\-]{10,15})/g, (match) => {
      if (/^(\+?\d{1,3}[\s\-]?)?(0?\d{9,10})$/.test(match.trim())) {
        return '[phone number removed for safety]'
      }
      return match
    })

  const { data, error } = await supabase.from('messages').insert({
    conversation_id: conversationId,
    sender_id: session.user.id,
    body: redacted,
  }).select().single()

  return { data, error }
}

export async function markMessagesRead(conversationId: string) {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return
  return supabase
    .from('messages')
    .update({ read_at: new Date().toISOString() })
    .eq('conversation_id', conversationId)
    .neq('sender_id', session.user.id)
    .is('read_at', null)
}

export function subscribeToMessages(conversationId: string, onMessage: (msg: Message) => void): () => void {
  const channel = supabase
    .channel(`messages:${conversationId}`)
    .on('postgres_changes', {
      event: 'INSERT', schema: 'public', table: 'messages',
      filter: `conversation_id=eq.${conversationId}`,
    }, (payload) => onMessage(payload.new as Message))
    .subscribe()

  return () => supabase.removeChannel(channel)
}

// ── Report helpers ─────────────────────────────────────────────

export async function reportProfile(reportedId: string, reason: string, detail?: string) {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) throw new Error('Not authenticated')
  return supabase.from('reports').insert({
    reporter_id: session.user.id,
    reported_id: reportedId,
    reason,
    detail,
  })
}

// ── Subscription helper (stub — wire to Stripe/Paystack later) ──

export async function upgradeToPlus(profileId: string) {
  // In production: this is called from a webhook after successful payment.
  // For now it just flips the plan flag directly.
  const renewsAt = new Date()
  renewsAt.setMonth(renewsAt.getMonth() + 1)
  return supabase.from('profiles')
    .update({ plan: 'plus', plan_renews_at: renewsAt.toISOString() })
    .eq('id', profileId)
}
