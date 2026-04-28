import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const catColors = {
  Education: { bg: '#EFF6FF', color: '#1D4ED8' },
  Health: { bg: '#FFF7ED', color: '#C2410C' },
  Technology: { bg: '#F5F3FF', color: '#6D28D9' },
  Environment: { bg: '#ECFDF5', color: '#065F46' },
  Business: { bg: '#FDF4FF', color: '#86198F' },
  'Animal Welfare': { bg: '#FFF7ED', color: '#92400E' },
  'Food & Nutrition': { bg: '#FFFBEB', color: '#B45309' },
}

export default function OppCard({ opp, applied, onApply, onWithdraw, showMatchScore }) {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const cat = catColors[opp.category] || { bg: '#F8FAFC', color: '#334155' }
  const spotsLeft = opp.spots_available ?? (opp.spots_total - opp.spots_filled)
  const pct = Math.round((opp.spots_filled / opp.spots_total) * 100)

  const handleApply = async (e) => {
    e.stopPropagation()
    setLoading(true)
    try { await onApply(opp.id) } finally { setLoading(false) }
  }
  const handleWithdraw = async (e) => {
    e.stopPropagation()
    setLoading(true)
    try { await onWithdraw(opp.id) } finally { setLoading(false) }
  }

  return (
    <div
      onClick={() => navigate(`/opportunities/${opp.id}`)}
      className="animate-in"
      style={{
        background: 'var(--white)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius)',
        padding: '22px',
        cursor: 'pointer',
        transition: 'all 0.22s ease',
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; e.currentTarget.style.borderColor = '#CBD5E1' }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = 'var(--border)' }}
    >
      {/* Match score badge */}
      {showMatchScore && opp.match_score && (
        <div style={{
          position: 'absolute', top: 14, right: 14,
          background: opp.match_score >= 85 ? 'var(--green-light)' : opp.match_score >= 65 ? '#FFF7ED' : '#F8FAFC',
          color: opp.match_score >= 85 ? '#065F46' : opp.match_score >= 65 ? '#92400E' : '#475569',
          padding: '3px 10px', borderRadius: 50, fontSize: '0.75rem', fontWeight: 700
        }}>
          {opp.match_score}% match
        </div>
      )}

      <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 14 }}>
        <div style={{ fontSize: '2rem', flexShrink: 0, width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', background: cat.bg, borderRadius: 12 }}>
          {opp.image_emoji}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
            <span style={{ padding: '2px 9px', borderRadius: 50, fontSize: '0.72rem', fontWeight: 600, background: cat.bg, color: cat.color }}>
              {opp.category}
            </span>
          </div>
          <h3 style={{ fontSize: '0.97rem', fontWeight: 700, color: 'var(--text)', marginBottom: 3, lineHeight: 1.3, paddingRight: opp.match_score ? 80 : 0 }}>
            {opp.title}
          </h3>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-soft)' }}>{opp.organization}</div>
        </div>
      </div>

      {/* Match reason */}
      {showMatchScore && opp.match_reason && (
        <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 8, padding: '8px 12px', fontSize: '0.8rem', color: '#166534', marginBottom: 12 }}>
          🧠 {opp.match_reason}
        </div>
      )}

      <p style={{ fontSize: '0.83rem', color: 'var(--text-mid)', lineHeight: 1.6, marginBottom: 14, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
        {opp.description}
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: '0.78rem', color: 'var(--text-soft)', marginBottom: 14 }}>
        <span>📍 {opp.location}</span>
        <span>🗓 {opp.schedule}</span>
        <span>⏱ {opp.commitment}</span>
      </div>

      {/* Spots bar */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: 5 }}>
          <span style={{ color: 'var(--text-soft)' }}>{spotsLeft} spots left of {opp.spots_total}</span>
          <span style={{ color: spotsLeft === 0 ? 'var(--red)' : spotsLeft <= 3 ? '#D97706' : 'var(--green)', fontWeight: 600 }}>
            {spotsLeft === 0 ? 'Full' : spotsLeft <= 3 ? 'Almost full' : 'Open'}
          </span>
        </div>
        <div style={{ height: 4, background: '#E2E8F0', borderRadius: 2, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${pct}%`, background: pct >= 90 ? 'var(--red)' : pct >= 70 ? '#F59E0B' : 'var(--green)', borderRadius: 2, transition: 'width 0.4s ease' }} />
        </div>
      </div>

      {/* Action */}
      <div onClick={e => e.stopPropagation()}>
        {applied ? (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div style={{ flex: 1, padding: '9px', borderRadius: 8, background: 'var(--green-light)', color: '#065F46', fontSize: '0.83rem', fontWeight: 600, textAlign: 'center' }}>
              ✓ Applied
            </div>
            <button
              onClick={handleWithdraw}
              disabled={loading}
              style={{ padding: '9px 14px', borderRadius: 8, border: '1px solid #FECACA', background: 'transparent', color: '#DC2626', fontSize: '0.78rem', cursor: 'pointer' }}
            >
              {loading ? '...' : 'Withdraw'}
            </button>
          </div>
        ) : (
          <button
            onClick={handleApply}
            disabled={loading || spotsLeft === 0}
            style={{
              width: '100%', padding: '10px', borderRadius: 9, border: 'none',
              background: spotsLeft === 0 ? '#E2E8F0' : 'var(--blue)',
              color: spotsLeft === 0 ? 'var(--text-soft)' : 'white',
              fontSize: '0.85rem', fontWeight: 600,
              cursor: spotsLeft === 0 ? 'not-allowed' : 'pointer',
              transition: 'all 0.18s'
            }}
            onMouseEnter={e => { if (spotsLeft > 0) e.currentTarget.style.background = 'var(--blue-mid)' }}
            onMouseLeave={e => { if (spotsLeft > 0) e.currentTarget.style.background = 'var(--blue)' }}
          >
            {loading ? 'Applying...' : spotsLeft === 0 ? 'No Spots Available' : 'Apply Now →'}
          </button>
        )}
      </div>
    </div>
  )
}
