'use client'

import { useState } from 'react'
import { C, G, btn, SafetyBanner } from './ui'
import AuthPage from './AuthPage'

export default function LandingPage() {
  const [showAuth, setShowAuth] = useState(false)

  if (showAuth) return <AuthPage onBack={() => setShowAuth(false)} />

  return (
    <div style={{ minHeight: '100vh', background: C.cream, display: 'flex', flexDirection: 'column' }}>
      {/* Hero */}
      <div style={{ background: C.terracotta, color: C.white, padding: '5rem 2rem 4rem', textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>✦</div>
        <h1 style={{ fontSize: 42, fontWeight: 700, marginBottom: 12, lineHeight: 1.15 }}>Halo</h1>
        <p style={{ fontSize: 20, opacity: 0.88, marginBottom: 8, fontStyle: 'italic' }}>
          For people who are done playing games
        </p>
        <p style={{ fontSize: 15, opacity: 0.75, maxWidth: 500, margin: '0 auto 2rem', ...G.sans, lineHeight: 1.7 }}>
          A global, verified community built for serious adults — mostly 35+ — who know what they
          want and are ready to meet someone real. No swipe culture. No empty matches. No scams.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={() => setShowAuth(true)}
            style={{ ...btn.primary, background: C.white, color: C.terracotta, fontSize: 16, padding: '14px 32px' }}>
            Join Halo — free to start
          </button>
          <button onClick={() => setShowAuth(true)}
            style={{ ...btn.ghost, borderColor: 'rgba(255,255,255,0.6)', color: C.white, fontSize: 15 }}>
            Sign in
          </button>
        </div>
      </div>

      {/* Trust pillars */}
      <div style={{ padding: '3rem 2rem', maxWidth: 900, margin: '0 auto', width: '100%' }}>
        <p style={{ textAlign: 'center', fontSize: 13, color: C.inkLight, ...G.sans, marginBottom: '2rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          Why Halo is different
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20 }}>
          {[
            { icon: '🌍', title: 'Global from day one', desc: 'Abuja, London, New York, Toronto — connect locally or across the world.' },
            { icon: '✦', title: 'Intent, not just swipes', desc: 'A limited number of conversation starters each month means people only reach out when they mean it.' },
            { icon: '🛡️', title: 'Photo-reviewed profiles', desc: 'Every profile is checked by our team before it goes live. No bots, no catfish.' },
            { icon: '🤝', title: 'No silent ghosting cycle', desc: 'Pass on a profile and it simply disappears — no awkwardness, no notification, no harassment loop.' },
          ].map(p => (
            <div key={p.title} style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 16, padding: '1.5rem', textAlign: 'center' }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>{p.icon}</div>
              <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 8 }}>{p.title}</div>
              <div style={{ fontSize: 14, color: C.inkMid, ...G.sans, lineHeight: 1.6 }}>{p.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* How it works */}
      <div style={{ padding: '1rem 2rem 3rem', maxWidth: 700, margin: '0 auto', width: '100%' }}>
        <p style={{ textAlign: 'center', fontSize: 13, color: C.inkLight, ...G.sans, marginBottom: '1.5rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          How it works
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[
            ['Free', 'Browse globally, like up to 20 profiles a month, and send 3 conversation-starting messages — enough to find people who matter.'],
            ['Halo Plus', 'Unlimited likes, unlimited intros, and the Halo Plus badge — so others know you\'re serious from the first message.'],
          ].map(([k, v]) => (
            <div key={k} style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 12, padding: '1rem 1.25rem', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: C.terracotta, minWidth: 80, ...G.sans }}>{k}</div>
              <div style={{ fontSize: 14, color: C.inkMid, ...G.sans, lineHeight: 1.6 }}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: '0 2rem 3rem', maxWidth: 700, margin: '0 auto', width: '100%' }}>
        <SafetyBanner />
      </div>

      <div style={{ textAlign: 'center', padding: '0 2rem 2rem', color: C.inkLight, fontSize: 13, ...G.sans }}>
        © 2026 Halo · Connecting people worldwide
      </div>
    </div>
  )
}
