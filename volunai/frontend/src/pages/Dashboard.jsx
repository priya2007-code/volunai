import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { api } from '../api'
import OppCard from '../components/OppCard'

export default function Dashboard() {
  const { user } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [opportunities, setOpportunities] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.getMe(), api.getOpportunities()])
      .then(([me, opps]) => {
        setData(me)
        setOpportunities(opps.slice(0, 4))
      })
      .catch(err => toast(err.message, 'error'))
      .finally(() => setLoading(false))
  }, [])

  const isApplied = (id) => data?.applications?.some(a => a.opportunity_id === id)

  const handleApply = async (id) => {
    try {
      await api.applyToOpportunity(id, {})
      const [me, opps] = await Promise.all([api.getMe(), api.getOpportunities()])
      setData(me); setOpportunities(opps.slice(0, 4))
      toast('Application submitted! 🎉')
    } catch (err) { toast(err.message, 'error') }
  }

  const handleWithdraw = async (id) => {
    try {
      await api.withdrawApplication(id)
      const [me, opps] = await Promise.all([api.getMe(), api.getOpportunities()])
      setData(me); setOpportunities(opps.slice(0, 4))
      toast('Application withdrawn')
    } catch (err) { toast(err.message, 'error') }
  }

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80vh', flexDirection: 'column', gap: 12 }}>
      <div style={{ width: 36, height: 36, border: '3px solid var(--blue-light)', borderTopColor: 'var(--blue)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <div style={{ color: 'var(--text-soft)', fontSize: '0.9rem' }}>Loading your dashboard...</div>
    </div>
  )

  const apps = data?.applications || []
  const pending = apps.filter(a => a.status === 'pending').length

  return (
    <div className="animate-in" style={{ maxWidth: 960, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: '0.83rem', color: 'var(--text-soft)', marginBottom: 6 }}>
          {new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
        </div>
        <h1 style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--text)', marginBottom: 6 }}>
          Welcome back, {user?.name?.split(' ')[0]} {user?.avatar_emoji} 👋
        </h1>
        <p style={{ color: 'var(--text-soft)', fontSize: '0.95rem' }}>
          {apps.length === 0
            ? "You haven't applied to anything yet. Explore opportunities below!"
            : `You have ${pending} pending application${pending !== 1 ? 's' : ''}. Keep going!`}
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 36 }}>
        {[
          { label: 'Applications', value: apps.length, icon: '📝', color: 'var(--blue)', bg: 'var(--blue-light)' },
          { label: 'Pending', value: pending, icon: '⏳', color: '#D97706', bg: '#FFF7ED' },
          { label: 'Your Skills', value: user?.skills?.length || 0, icon: '⚡', color: 'var(--purple)', bg: 'var(--purple-light)' },
          { label: 'Open Opps', value: opportunities.length, icon: '🌟', color: 'var(--green)', bg: 'var(--green-light)' },
        ].map((s) => (
          <div key={s.label} style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '18px 20px' }}>
            <div style={{ fontSize: '1.4rem', marginBottom: 8, width: 40, height: 40, borderRadius: 10, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{s.icon}</div>
            <div style={{ fontSize: '1.7rem', fontWeight: 800, fontFamily: "'Syne',sans-serif", color: s.color, lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-soft)', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Profile completeness */}
      {(!user?.skills?.length || !user?.bio) && (
        <div style={{ background: 'linear-gradient(135deg, var(--blue-light), var(--purple-light))', border: '1px solid #BFDBFE', borderRadius: 'var(--radius)', padding: '18px 22px', marginBottom: 28, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontWeight: 700, color: 'var(--blue)', marginBottom: 3 }}>🧠 Complete your profile for better AI matches</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-mid)' }}>Add skills, bio, and interests so our AI can find your perfect opportunities.</div>
          </div>
          <button onClick={() => navigate('/profile')} style={{ padding: '9px 18px', borderRadius: 9, background: 'var(--blue)', color: 'white', border: 'none', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', flexShrink: 0 }}>
            Update Profile →
          </button>
        </div>
      )}

      {/* My Applications */}
      {apps.length > 0 && (
        <div style={{ marginBottom: 36 }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: 16 }}>My Applications</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {apps.map(app => (
              <div key={app.id} style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ fontSize: '1.6rem' }}>{app.opportunity?.image_emoji}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{app.opportunity?.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-soft)' }}>{app.opportunity?.organization} · Applied {new Date(app.applied_at).toLocaleDateString()}</div>
                </div>
                <div style={{ padding: '4px 12px', borderRadius: 50, fontSize: '0.75rem', fontWeight: 600, background: 'var(--green-light)', color: '#065F46' }}>
                  ✓ {app.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent opportunities */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Recent Opportunities</h2>
        <button onClick={() => navigate('/opportunities')} style={{ fontSize: '0.83rem', color: 'var(--blue)', background: 'none', border: 'none', fontWeight: 600, cursor: 'pointer' }}>View all →</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
        {opportunities.map(opp => (
          <OppCard key={opp.id} opp={opp} applied={isApplied(opp.id)} onApply={handleApply} onWithdraw={handleWithdraw} />
        ))}
      </div>

      {/* AI Match CTA */}
      <div style={{ marginTop: 32, background: 'linear-gradient(135deg, var(--blue) 0%, var(--purple) 100%)', borderRadius: 'var(--radius)', padding: '28px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'white', marginBottom: 6 }}>🧠 Get AI-Powered Matches</div>
          <div style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.75)' }}>Let our AI analyze your profile and rank all opportunities by fit.</div>
        </div>
        <button onClick={() => navigate('/ai-match')} style={{ padding: '12px 24px', borderRadius: 10, background: 'white', color: 'var(--blue)', border: 'none', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer', flexShrink: 0 }}>
          Run AI Match →
        </button>
      </div>
    </div>
  )
}
