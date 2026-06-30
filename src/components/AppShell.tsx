'use client'

import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { signOut } from '@/lib/supabase'
import { NavBar } from './ui'
import BrowsePage from './BrowsePage'
import MatchesPage from './MatchesPage'
import MessagesPage from './MessagesPage'
import MyProfilePage from './MyProfilePage'
import ProfileDetail from './ProfileDetail'
import PlusPage from './PlusPage'
import type { Profile } from '@/lib/supabase'

export default function AppShell() {
  const { profile } = useAuth()
  const [page, setPage] = useState('browse')
  const [viewingProfile, setViewingProfile] = useState<Profile | null>(null)
  const [openConversationId, setOpenConversationId] = useState<string | null>(null)

  const navigate = (p: string) => {
    setViewingProfile(null)
    setPage(p)
  }

  const handleViewProfile = (p: Profile) => {
    setViewingProfile(p)
    setPage('detail')
  }

  const handleOpenConversation = (conversationId: string) => {
    setOpenConversationId(conversationId)
    setViewingProfile(null)
    setPage('messages')
  }

  const goToUpgrade = () => navigate('plus')

  return (
    <div style={{ minHeight: '100vh', background: '#FAF7F2' }}>
      <NavBar
        page={page}
        setPage={navigate}
        unreadCount={0}
        onSignOut={() => signOut()}
        plan={profile?.plan}
      />

      {page === 'browse' && (
        <BrowsePage onViewProfile={handleViewProfile} onUpgrade={goToUpgrade} />
      )}
      {page === 'detail' && viewingProfile && (
        <ProfileDetail
          profile={viewingProfile}
          onBack={() => setPage('browse')}
          onUpgrade={goToUpgrade}
        />
      )}
      {page === 'matches' && (
        <MatchesPage
          onViewProfile={handleViewProfile}
          onOpenConversation={handleOpenConversation}
        />
      )}
      {page === 'messages' && (
        <MessagesPage initialConversationId={openConversationId} onUpgrade={goToUpgrade} />
      )}
      {page === 'plus' && <PlusPage />}
      {page === 'profile' && profile && (
        <MyProfilePage profile={profile} onUpgrade={goToUpgrade} />
      )}
    </div>
  )
}
