'use client'

// ── Design tokens ──────────────────────────────────────────────
export const C = {
  cream: '#FAF7F2', sand: '#F0EBE1',
  terracotta: '#C4633A', terracottaLight: '#F2E4DA', terracottaDark: '#8C3E1E',
  forest: '#2D5A3D', forestLight: '#E3EDE6',
  gold: '#B8891A', goldLight: '#FBF3E0',
  ink: '#1A1714', inkMid: '#4A4540', inkLight: '#8A847E',
  border: '#DDD6CC', white: '#FFFFFF',
  danger: '#B83232', dangerLight: '#FDE8E8',
  plus: '#7C5CBF', plusLight: '#EFE9F9',
}

export const G = {
  sans: { fontFamily: "'Helvetica Neue', Arial, sans-serif" } as React.CSSProperties,
  card: { background: C.white, border: `1px solid ${C.border}`, borderRadius: 16, padding: '1.5rem' } as React.CSSProperties,
  input: {
    width: '100%', border: `1px solid ${C.border}`, borderRadius: 8,
    padding: '11px 14px', fontSize: 15,
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    background: C.white, color: C.ink, outline: 'none', boxSizing: 'border-box' as const,
  } as React.CSSProperties,
  label: {
    fontSize: 13, fontWeight: 600 as const, color: C.inkMid,
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    display: 'block' as const, marginBottom: 6,
  } as React.CSSProperties,
}

export const btn = {
  primary: {
    background: C.terracotta, color: C.white, border: 'none',
    borderRadius: 8, padding: '12px 24px', fontSize: 15, fontWeight: 600,
    cursor: 'pointer', fontFamily: "'Helvetica Neue', Arial, sans-serif",
    display: 'inline-block',
  } as React.CSSProperties,
  ghost: {
    background: 'transparent', color: C.terracotta, border: `1.5px solid ${C.terracotta}`,
    borderRadius: 8, padding: '11px 24px', fontSize: 15, fontWeight: 600,
    cursor: 'pointer', fontFamily: "'Helvetica Neue', Arial, sans-serif",
    display: 'inline-block',
  } as React.CSSProperties,
  small: {
    background: C.terracottaLight, color: C.terracottaDark, border: 'none',
    borderRadius: 6, padding: '7px 14px', fontSize: 13, fontWeight: 600,
    cursor: 'pointer', fontFamily: "'Helvetica Neue', Arial, sans-serif",
  } as React.CSSProperties,
  danger: {
    background: C.danger, color: C.white, border: 'none',
    borderRadius: 8, padding: '10px 20px', fontSize: 14, fontWeight: 600,
    cursor: 'pointer', fontFamily: "'Helvetica Neue', Arial, sans-serif",
  } as React.CSSProperties,
  plus: {
    background: C.plus, color: C.white, border: 'none',
    borderRadius: 8, padding: '12px 24px', fontSize: 15, fontWeight: 600,
    cursor: 'pointer', fontFamily: "'Helvetica Neue', Arial, sans-serif",
  } as React.CSSProperties,
}

// ── Global locations data ────────────────────────────────────────
export const COUNTRIES = [
  'Nigeria', 'United Kingdom', 'United States', 'Canada', 'Ghana', 'South Africa', 'Kenya', 'Other',
]

export const CITIES_BY_COUNTRY: Record<string, string[]> = {
  'Nigeria': ['Abuja', 'Lagos', 'Port Harcourt', 'Ibadan', 'Kano', 'Enugu'],
  'United Kingdom': ['London', 'Manchester', 'Birmingham', 'Leeds', 'Glasgow'],
  'United States': ['New York', 'Houston', 'Atlanta', 'Los Angeles', 'Chicago', 'Dallas'],
  'Canada': ['Toronto', 'Vancouver', 'Calgary', 'Ottawa'],
  'Ghana': ['Accra', 'Kumasi'],
  'South Africa': ['Johannesburg', 'Cape Town', 'Durban'],
  'Kenya': ['Nairobi', 'Mombasa'],
  'Other': ['Other'],
}

// ── SafetyBanner ───────────────────────────────────────────────
export function SafetyBanner({ onDismiss }: { onDismiss?: () => void }) {
  return (
    <div style={{
      background: '#FFF8E7', border: `1px solid ${C.gold}`, borderRadius: 10,
      padding: '14px 16px', display: 'flex', gap: 12, alignItems: 'flex-start',
    }}>
      <span style={{ fontSize: 20, flexShrink: 0 }}>⚠️</span>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: 13, color: C.gold, ...G.sans, marginBottom: 4 }}>Your safety matters</div>
        <div style={{ fontSize: 12.5, color: C.inkMid, ...G.sans, lineHeight: 1.6 }}>
          Never send money, gifts, or personal bank details to someone you've only met online.
          Real connections on Halo don't need your money. Halo staff will{' '}
          <strong>never</strong> ask for payment through chat. If anyone asks, please report them immediately.
        </div>
      </div>
      {onDismiss && (
        <button onClick={onDismiss}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.inkLight, fontSize: 18, padding: 0, flexShrink: 0 }}>
          ✕
        </button>
      )}
    </div>
  )
}

// ── VerifiedBadge ──────────────────────────────────────────────
export function VerifiedBadge() {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      background: C.forestLight, color: C.forest, fontSize: 11,
      fontWeight: 700, padding: '2px 8px', borderRadius: 20, ...G.sans,
    }}>
      ✓ Verified
    </span>
  )
}

// ── PlusBadge ──────────────────────────────────────────────────
export function PlusBadge() {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      background: C.plusLight, color: C.plus, fontSize: 11,
      fontWeight: 700, padding: '2px 8px', borderRadius: 20, ...G.sans,
    }}>
      ✦ Halo Plus
    </span>
  )
}

// ── Avatar ─────────────────────────────────────────────────────
export function Avatar({
  name, color = C.terracottaDark, bg = C.terracottaLight, size = 52,
}: { name: string; color?: string; bg?: string; size?: number }) {
  const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', background: bg, color,
      fontWeight: 700, fontSize: size * 0.3,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'Helvetica Neue', Arial, sans-serif", flexShrink: 0,
    }}>
      {initials}
    </div>
  )
}

// ── NavBar ─────────────────────────────────────────────────────
export function NavBar({
  page, setPage, unreadCount, onSignOut, plan,
}: {
  page: string
  setPage: (p: string) => void
  unreadCount: number
  onSignOut: () => void
  plan?: 'free' | 'plus'
}) {
  return (
    <nav style={{
      background: C.white, borderBottom: `1px solid ${C.border}`,
      position: 'sticky', top: 0, zIndex: 100,
      padding: '0 1.5rem', display: 'flex',
      alignItems: 'center', justifyContent: 'space-between', height: 60,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 22 }}>✦</span>
        <span style={{ fontSize: 20, fontWeight: 700, color: C.terracotta, letterSpacing: '-0.5px' }}>Halo</span>
      </div>
      <div style={{ display: 'flex', gap: 4, alignItems: 'center', ...G.sans }}>
        {[
          { id: 'browse', label: 'Browse' },
          { id: 'matches', label: 'Matches' },
          { id: 'messages', label: unreadCount > 0 ? `Messages (${unreadCount})` : 'Messages' },
          { id: 'plus', label: plan === 'plus' ? 'Halo Plus ✦' : 'Upgrade ✦' },
          { id: 'profile', label: 'My Profile' },
        ].map(n => (
          <button key={n.id} onClick={() => setPage(n.id)} style={{
            background: page === n.id ? C.terracottaLight : 'transparent',
            color: n.id === 'plus' ? C.plus : (page === n.id ? C.terracottaDark : C.inkMid),
            border: 'none', borderRadius: 8, padding: '7px 14px',
            fontSize: 14, fontWeight: page === n.id || n.id === 'plus' ? 700 : 400, cursor: 'pointer',
          }}>
            {n.label}
          </button>
        ))}
        <button onClick={onSignOut} style={{
          background: 'transparent', color: C.inkLight, border: 'none',
          fontSize: 13, cursor: 'pointer', padding: '7px 10px',
        }}>
          Sign out
        </button>
      </div>
    </nav>
  )
}

// ── ErrorMessage ───────────────────────────────────────────────
export function ErrorMessage({ message }: { message: string }) {
  if (!message) return null
  return (
    <div style={{
      background: C.dangerLight, border: `1px solid ${C.danger}`, borderRadius: 8,
      padding: '10px 14px', fontSize: 13, color: C.danger, ...G.sans,
    }}>
      {message}
    </div>
  )
}

// ── Spinner ────────────────────────────────────────────────────
export function Spinner() {
  return (
    <div style={{ textAlign: 'center', padding: '3rem', color: C.inkLight, ...G.sans }}>
      <div style={{ fontSize: 28, marginBottom: 8 }}>✦</div>
      Loading…
    </div>
  )
}

// ── UpgradeModal — shown when a free-plan limit is hit ─────────
export function UpgradeModal({
  title, message, onClose, onUpgrade,
}: { title: string; message: string; onClose: () => void; onUpgrade: () => void }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(26,23,20,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem',
    }}>
      <div style={{ background: C.white, borderRadius: 16, padding: '2rem', maxWidth: 400, width: '100%', textAlign: 'center' }}>
        <div style={{ fontSize: 36, marginBottom: 12 }}>✦</div>
        <h3 style={{ fontSize: 20, marginBottom: 10 }}>{title}</h3>
        <p style={{ ...G.sans, fontSize: 14, color: C.inkMid, lineHeight: 1.7, marginBottom: 22 }}>{message}</p>
        <button style={{ ...btn.plus, width: '100%', marginBottom: 10 }} onClick={onUpgrade}>
          Upgrade to Halo Plus
        </button>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: C.inkLight, fontSize: 13, cursor: 'pointer', ...G.sans }}>
          Not now
        </button>
      </div>
    </div>
  )
}
