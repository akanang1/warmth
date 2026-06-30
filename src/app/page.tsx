'use client'

import { useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import LandingPage from '@/components/LandingPage'
import AuthPage from '@/components/AuthPage'
import SignupFlow from '@/components/SignupFlow'
import AppShell from '@/components/AppShell'

export default function Home() {
  const { session, profile, loading } = useAuth()

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: '#FAF7F2', fontFamily: 'Helvetica Neue, sans-serif', color: '#8A847E',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>✦</div>
          <div>Loading Halo…</div>
        </div>
      </div>
    )
  }

  // Not logged in → landing
  if (!session) return <LandingPage />

  // Logged in but no profile yet → onboarding
  if (!profile) return <SignupFlow />

  // Fully set up → main app
  return <AppShell />
}
