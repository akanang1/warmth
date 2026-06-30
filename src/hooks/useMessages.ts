'use client'

import { useEffect, useState, useCallback } from 'react'
import {
  getMessages,
  sendMessage as dbSendMessage,
  subscribeToMessages,
  markMessagesRead,
  type Message,
} from '@/lib/supabase'

export function useMessages(conversationId: string | null) {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [introRequired, setIntroRequired] = useState(false)

  useEffect(() => {
    if (!conversationId) return
    setLoading(true)
    setError(null)
    setIntroRequired(false)

    getMessages(conversationId).then(({ data, error }) => {
      if (error) setError(error.message)
      else setMessages(data ?? [])
      setLoading(false)
    })

    markMessagesRead(conversationId)
  }, [conversationId])

  useEffect(() => {
    if (!conversationId) return
    const unsubscribe = subscribeToMessages(conversationId, (newMsg) => {
      setMessages(prev => {
        if (prev.find(m => m.id === newMsg.id)) return prev
        return [...prev, newMsg]
      })
      markMessagesRead(conversationId)
    })
    return unsubscribe
  }, [conversationId])

  const sendMessage = useCallback(async (body: string) => {
    if (!conversationId || !body.trim()) return

    const optimistic: Message = {
      id: `optimistic-${Date.now()}`,
      conversation_id: conversationId,
      sender_id: 'me',
      body: body.trim(),
      created_at: new Date().toISOString(),
    }
    setMessages(prev => [...prev, optimistic])

    try {
      const { data, error, introRequired: needsIntro } = await dbSendMessage(conversationId, body)

      if (needsIntro) {
        setMessages(prev => prev.filter(m => m.id !== optimistic.id))
        setIntroRequired(true)
        return
      }
      if (error) throw error

      setMessages(prev => prev.map(m => m.id === optimistic.id ? data! : m))
    } catch (err: any) {
      setMessages(prev => prev.filter(m => m.id !== optimistic.id))
      setError(err.message)
    }
  }, [conversationId])

  return { messages, loading, error, introRequired, sendMessage, clearIntroRequired: () => setIntroRequired(false) }
}
