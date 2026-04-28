import { useState } from 'react'
import { api } from '../api'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'
import OppCard from '../components/OppCard'

export default function AiMatch() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [matches, setMatches] = useState([])
  const [summary, setSummary] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [applied, setApplied] = useState([])

  const runMatch = async () => {
    if (!user?.skills?.length && !user?.interests?.length) {
      toast('Complete your profile first for better matches!', 'info')
    }
    setLoading(true)
    try {
      const { matches: m, summary: s } = await api.getAiMatches()
      setMatches(m)
      setSummary(s)
      setDone(true)
      const me = await api.getMe()
      setApplied(me.applications.map(a => a.opportunity_id))
    } catch (err) { toast(err.message, 'error') }
    finally { setLoading(false) }
  }

  const handleApply = async (id) => {
    try {
      await api.applyToOpportunity(id, {})
      setApplied(a => [...a, id])
      toast('Applied! 🎉')
    } catch (err) { toast(err.message, 'error') }
  }

  const handleWithdraw = async (id) => {
    try {
      await api.withdrawApplication(id)
      setApplied(a => a.filter(x => x !== id))
      toast('Application withdrawn')
    } catch (err) { toast(err.message, 'error') }
  }

  return (
    <div className="animate-in" style={{ maxWidth: 960, margin: '0 auto' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 6 }}>🧠 AI Match</h1>
        <p style={{ color: 'var(--text-soft)' }}>Let Claude analyze your profile and rank every opportunity by fit.</p>
      </div>

      {/* Profile snapshot */}
      <div style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '20px 24px', marginBottom: 24, display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ fontSize: '2.5rem' }}>{user?.avatar_emoji}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 6 }}>{user?.name}</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {user?.skills?.length > 0
              ? user.skills.slice(0, 6).map(s => (
                  <span key={s} style={{ padding: '3px 10px', borderRadius: 50, fontSize: '0.75rem', fontWeight: 500, background: 'var(--blue-light)', color: 'var(--blue)' }}>{s}</span>
                ))
              : <span style={{ fontSize: '0.83rem', color: 'var(--text-soft)' }}>No skills added yet — add them in Profile for better matches</span>
            }
          </div>
        </div>
        <div style={{ fontSize: '0.83rem', color: 'var(--text-soft)' }}>📍 {user?.location}</div>
      </div>

      {/* CTA */}
      {!done && (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: '3.5rem', marginBottom: 16 }}>🤖</div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 10 }}>Ready to find your perfect match?</h2>
          <p style={{ color: 'var(--text-soft)', fontSize: '0.95rem', marginBottom: 28, maxWidth: 440, margin: '0 auto 28px' }}>
            Claude will analyze your skills and interests against all available opportunities and rank them by compatibility.
          </p>
          <button
            onClick={runMatch}
            disabled={loading}
            style={{ padding: '14px 36px', borderRadius: 12, background: loading ? '#93C5FD' : 'var(--blue)', color: 'white', border: 'none', fontSize: '1rem', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', transition: 'all 0.18s' }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.background = 'var(--blue-mid)' }}
            onMouseLeave={e => { if (!loading) e.currentTarget.style.background = 'var(--blue)' }}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                AI is analyzing your profile...
              </span>
            ) : '🧠 Run AI Match →'}
          </button>
        </div>
      )}

      {/* Results */}
      {done && (
        <div className="animate-in">
          {summary && (
            <div style={{ background: 'linear-gradient(135deg, #EDE9FE, #DDD6FE)', border: '1px solid #C4B5FD', borderRadius: 'var(--radius)', padding: '16px 20px', marginBottom: 24, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span style={{ fontSize: '1.3rem', flexShrink: 0 }}>🧠</span>
              <div>
                <div style={{ fontWeight: 700, color: 'var(--purple)', marginBottom: 4, fontSize: '0.88rem' }}>AI Analysis</div>
                <div style={{ fontSize: '0.9rem', color: '#4C1D95', lineHeight: 1.7 }}>{summary}</div>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>
              {matches.length} Opportunities Ranked by Match
            </h2>
            <button
              onClick={() => { setDone(false); setMatches([]); setSummary('') }}
              style={{ fontSize: '0.83rem', color: 'var(--blue)', background: 'none', border: 'none', fontWeight: 600, cursor: 'pointer' }}
            >
              Re-run Match
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
            {matches.map(opp => (
              <OppCard
                key={opp.id} opp={opp}
                applied={applied.includes(opp.id)}
                onApply={handleApply}
                onWithdraw={handleWithdraw}
                showMatchScore
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
