'use client'

import { useEffect, useRef, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useMessages } from '@/hooks/useMessages'
import { getMyConversations } from '@/lib/supabase'
import type { Conversation } from '@/lib/supabase'
import { C, G, btn, Avatar, Spinner, UpgradeModal } from './ui'

function ConvoItem({
  convo, active, onClick,
}: { convo: Conversation & { other_profile: any }; active: boolean; onClick: () => void }) {
  const p = convo.other_profile
  if (!p) return null
  return (
    <div onClick={onClick} style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '12px 14px', borderRadius: 12, cursor: 'pointer',
      background: active ? C.terracottaLight : 'transparent',
      border: `1px solid ${active ? C.terracotta : C.border}`,
      marginBottom: 8,
    }}>
      <Avatar name={p.name} color={p.avatar_color} bg={p.avatar_bg} size={42} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600, fontSize: 14, color: active ? C.terracottaDark : C.ink }}>{p.name}</div>
        <div style={{ fontSize: 12, color: C.inkLight, ...G.sans, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {p.city}, {p.country}
        </div>
      </div>
      {!convo.intro_sent_by && (
        <span style={{ fontSize: 10, background: C.goldLight, color: C.gold, padding: '2px 6px', borderRadius: 8, fontWeight: 700, ...G.sans }}>
          NEW
        </span>
      )}
    </div>
  )
}

function ChatWindow({
  conversationId, otherProfile, myId, onUpgrade,
}: { conversationId: string; otherProfile: any; myId: string; onUpgrade: () => void }) {
  const { messages, loading, introRequired, sendMessage, clearIntroRequired } = useMessages(conversationId)
  const [text, setText] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    if (!text.trim()) return
    sendMessage(text)
    setText('')
  }

  return (
    <div style={{
      background: C.white, border: `1px solid ${C.border}`, borderRadius: 16,
      display: 'flex', flexDirection: 'column', height: 560, overflow: 'hidden', position: 'relative',
    }}>
      {introRequired && (
        <UpgradeModal
          title="You're out of monthly Intros"
          message="Free members get 3 conversation-starting messages a month. Upgrade to Halo Plus for unlimited Intros and never miss a connection."
          onClose={clearIntroRequired}
          onUpgrade={onUpgrade}
        />
      )}

      <div style={{ padding: '14px 16px', borderBottom: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
        <Avatar name={otherProfile.name} color={otherProfile.avatar_color} bg={otherProfile.avatar_bg} size={38} />
        <div>
          <div style={{ fontWeight: 600, fontSize: 15 }}>{otherProfile.name}</div>
          <div style={{ fontSize: 12, color: otherProfile.verified ? C.forest : C.inkLight, ...G.sans }}>
            {otherProfile.verified ? '✓ Verified · ' : ''}{otherProfile.city}, {otherProfile.country}
          </div>
        </div>
      </div>

      <div style={{ background: '#FFF8E7', padding: '7px 14px', flexShrink: 0, fontSize: 12, color: C.gold, ...G.sans, lineHeight: 1.5, borderBottom: '1px solid #F5E5B0' }}>
        ⚠️ Never share your bank details or send money to anyone you've met online.
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {loading && <Spinner />}
        {!loading && messages.length === 0 && (
          <div style={{ textAlign: 'center', color: C.inkLight, ...G.sans, fontSize: 14, marginTop: '2rem' }}>
            You're matched! Send your first message to start the conversation. 👋
          </div>
        )}
        {messages.map(m => {
          const isMe = m.sender_id === myId || m.sender_id === 'me'
          return (
            <div key={m.id} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start' }}>
              <div style={{
                maxWidth: '72%',
                background: isMe ? C.terracotta : C.sand,
                color: isMe ? C.white : C.ink,
                borderRadius: isMe ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                padding: '10px 14px', fontSize: 14, ...G.sans, lineHeight: 1.55,
              }}>
                <div>{m.body}</div>
                <div style={{ fontSize: 11, opacity: 0.65, marginTop: 4, textAlign: 'right' }}>
                  {new Date(m.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      <div style={{ padding: '12px 14px', borderTop: `1px solid ${C.border}`, display: 'flex', gap: 10, flexShrink: 0 }}>
        <input
          style={{ ...G.input, flex: 1 }}
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
          placeholder="Type a message…"
        />
        <button style={{ ...btn.primary, padding: '11px 20px', flexShrink: 0 }} onClick={handleSend}>
          Send
        </button>
      </div>
    </div>
  )
}

export default function MessagesPage({
  initialConversationId, onUpgrade,
}: { initialConversationId: string | null; onUpgrade: () => void }) {
  const { user } = useAuth()
  const [conversations, setConversations] = useState<(Conversation & { other_profile: any })[]>([])
  const [activeId, setActiveId] = useState<string | null>(initialConversationId)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getMyConversations().then(({ data }) => {
      setConversations((data as any) ?? [])
      setLoading(false)
      if (!activeId && data && data.length > 0) setActiveId(data[0].id)
    })
  }, [])

  useEffect(() => {
    if (initialConversationId) setActiveId(initialConversationId)
  }, [initialConversationId])

  const activeConvo = conversations.find(c => c.id === activeId)

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '1.5rem 1rem' }}>
      <h2 style={{ fontSize: 22, marginBottom: '1rem' }}>Messages</h2>

      {loading && <Spinner />}

      {!loading && conversations.length === 0 && (
        <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 16, padding: '3rem', textAlign: 'center' }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>💬</div>
          <div style={{ ...G.sans, color: C.inkMid, fontSize: 15 }}>
            No conversations yet. When you and someone like each other, you'll be able to chat here.
          </div>
        </div>
      )}

      {!loading && conversations.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: 16, alignItems: 'start' }}>
          <div>
            {conversations.map(c => (
              <ConvoItem key={c.id} convo={c} active={c.id === activeId} onClick={() => setActiveId(c.id)} />
            ))}
          </div>
          <div>
            {activeConvo && user ? (
              <ChatWindow
                conversationId={activeConvo.id}
                otherProfile={activeConvo.other_profile}
                myId={user.id}
                onUpgrade={onUpgrade}
              />
            ) : (
              <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 16, padding: '3rem', textAlign: 'center', color: C.inkLight, ...G.sans }}>
                Select a conversation to start chatting
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
