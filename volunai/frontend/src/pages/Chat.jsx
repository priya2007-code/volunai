import { useState, useRef, useEffect } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const SUGGESTIONS = [
  'Find me weekend volunteering near me',
  'I want to teach — what opportunities fit?',
  'What tech volunteering is available?',
  'Show me short-term commitments',
  'I care about the environment',
]

export default function Chat() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [messages, setMessages] = useState([
    { role: 'assistant', content: `Hi ${user?.name?.split(' ')[0] || 'there'}! 👋 I'm your VolunAI assistant. Tell me what kind of volunteering you're looking for and I'll help you find the perfect match!` }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    setInput('')
    const userMsg = { role: 'user', content: msg }
    const history = [...messages, userMsg]
    setMessages(history)
    setLoading(true)
    try {
      const { reply } = await api.chat({
        message: msg,
        history: messages.map(m => ({ role: m.role, content: m.content }))
      })
      setMessages([...history, { role: 'assistant', content: reply }])
    } catch (err) {
      toast(err.message, 'error')
      setMessages([...history, { role: 'assistant', content: "Sorry, I'm having trouble connecting. Please try again!" }])
    } finally {
      setLoading(false)
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }

  return (
    <div className="animate-in" style={{ maxWidth: 760, margin: '0 auto', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 48px)' }}>
      <div style={{ marginBottom: 20, flexShrink: 0 }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 4 }}>💬 AI Assistant</h1>
        <p style={{ color: 'var(--text-soft)', fontSize: '0.9rem' }}>Ask me anything about volunteering opportunities.</p>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', background: 'white', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '20px', display: 'flex', flexDirection: 'column', gap: 16, minHeight: 0 }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
            {msg.role === 'assistant' && (
              <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', flexShrink: 0 }}>🤖</div>
            )}
            {msg.role === 'user' && (
              <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--bg2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', flexShrink: 0 }}>
                {user?.avatar_emoji || '👤'}
              </div>
            )}
            <div style={{
              maxWidth: '75%',
              padding: '11px 15px',
              borderRadius: msg.role === 'user' ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
              background: msg.role === 'user' ? 'var(--blue)' : 'var(--bg)',
              color: msg.role === 'user' ? 'white' : 'var(--text)',
              fontSize: '0.9rem',
              lineHeight: 1.65,
              border: msg.role === 'user' ? 'none' : '1px solid var(--border)',
              whiteSpace: 'pre-wrap',
            }}>
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem' }}>🤖</div>
            <div style={{ padding: '14px 18px', borderRadius: '4px 16px 16px 16px', background: 'var(--bg)', border: '1px solid var(--border)', display: 'flex', gap: 5, alignItems: 'center' }}>
              {[0,1,2].map(i => (
                <div key={i} style={{ width:7, height:7, borderRadius:'50%', background:'var(--text-soft)', animation:`pulse 1.2s ${i*0.2}s infinite` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {messages.length <= 1 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', padding: '12px 0' }}>
          {SUGGESTIONS.map(s => (
            <button key={s} onClick={() => send(s)} style={{ padding: '7px 13px', borderRadius: 50, border: '1.5px solid var(--border)', background: 'white', fontSize: '0.78rem', color: 'var(--text-mid)', cursor: 'pointer', fontWeight: 500, transition: 'all 0.18s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor='var(--blue)'; e.currentTarget.style.color='var(--blue)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--text-mid)' }}>
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div style={{ display: 'flex', gap: 10, paddingTop: 12, flexShrink: 0 }}>
        <input
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          placeholder="Ask about volunteering opportunities..."
          disabled={loading}
          style={{ flex: 1, padding: '13px 16px', borderRadius: 12, border: '1.5px solid var(--border)', background: 'white', fontSize: '0.92rem', outline: 'none', transition: 'border-color 0.18s' }}
          onFocus={e => e.target.style.borderColor = 'var(--blue)'}
          onBlur={e => e.target.style.borderColor = 'var(--border)'}
        />
        <button
          onClick={() => send()}
          disabled={loading || !input.trim()}
          style={{ padding: '13px 20px', borderRadius: 12, background: !input.trim() ? 'var(--bg2)' : 'var(--blue)', color: !input.trim() ? 'var(--text-soft)' : 'white', border: 'none', fontWeight: 700, fontSize: '0.9rem', cursor: !input.trim() ? 'not-allowed' : 'pointer', transition: 'all 0.18s', flexShrink: 0 }}
        >
          Send →
        </button>
      </div>
    </div>
  )
}
