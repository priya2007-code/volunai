import { useState, useEffect } from 'react'
import { api } from '../api'
import { useToast } from '../context/ToastContext'
import OppCard from '../components/OppCard'

const CATEGORIES = ['all','Education','Health','Technology','Environment','Business','Animal Welfare','Food & Nutrition']

export default function Opportunities() {
  const { toast } = useToast()
  const [opps, setOpps] = useState([])
  const [applied, setApplied] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    Promise.all([api.getOpportunities(), api.getMe()])
      .then(([opps, me]) => {
        setOpps(opps)
        setApplied(me.applications.map(a => a.opportunity_id))
      })
      .catch(err => toast(err.message, 'error'))
      .finally(() => setLoading(false))
  }, [])

  const handleSearch = async () => {
    setSearching(true)
    try {
      const params = {}
      if (search) params.search = search
      if (category !== 'all') params.category = category
      const data = await api.getOpportunities(params)
      setOpps(data)
    } catch (err) { toast(err.message, 'error') }
    finally { setSearching(false) }
  }

  useEffect(() => {
    const timer = setTimeout(handleSearch, 350)
    return () => clearTimeout(timer)
  }, [search, category])

  const handleApply = async (id) => {
    try {
      await api.applyToOpportunity(id, {})
      setApplied(a => [...a, id])
      const data = await api.getOpportunities({ ...(search && { search }), ...(category !== 'all' && { category }) })
      setOpps(data)
      toast('Applied successfully! 🎉')
    } catch (err) { toast(err.message, 'error') }
  }

  const handleWithdraw = async (id) => {
    try {
      await api.withdrawApplication(id)
      setApplied(a => a.filter(x => x !== id))
      const data = await api.getOpportunities({ ...(search && { search }), ...(category !== 'all' && { category }) })
      setOpps(data)
      toast('Application withdrawn')
    } catch (err) { toast(err.message, 'error') }
  }

  return (
    <div className="animate-in" style={{ maxWidth: 960, margin: '0 auto' }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 6 }}>Explore Opportunities</h1>
        <p style={{ color: 'var(--text-soft)' }}>Browse and apply to volunteer opportunities near you.</p>
      </div>

      {/* Search + Filter */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 220, position: 'relative' }}>
          <span style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', fontSize: '1rem', pointerEvents: 'none' }}>🔍</span>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by skill, cause, org..."
            style={{
              width: '100%', padding: '11px 14px 11px 38px', borderRadius: 10,
              border: '1.5px solid var(--border)', background: 'white', fontSize: '0.9rem',
              outline: 'none', transition: 'border-color 0.18s'
            }}
            onFocus={e => e.target.style.borderColor = 'var(--blue)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'}
          />
        </div>
        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
          style={{
            padding: '11px 14px', borderRadius: 10, border: '1.5px solid var(--border)',
            background: 'white', fontSize: '0.9rem', color: 'var(--text)', outline: 'none', cursor: 'pointer'
          }}
        >
          {CATEGORIES.map(c => <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>)}
        </select>
      </div>

      {/* Results count */}
      <div style={{ fontSize: '0.83rem', color: 'var(--text-soft)', marginBottom: 18 }}>
        {searching ? 'Searching...' : `${opps.length} opportunit${opps.length !== 1 ? 'ies' : 'y'} found`}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
          <div style={{ width: 32, height: 32, border: '3px solid var(--blue-light)', borderTopColor: 'var(--blue)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        </div>
      ) : opps.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-soft)' }}>
          <div style={{ fontSize: '3rem', marginBottom: 12 }}>🔍</div>
          <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: 6 }}>No opportunities found</div>
          <div style={{ fontSize: '0.88rem' }}>Try a different search or category</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
          {opps.map(opp => (
            <OppCard
              key={opp.id} opp={opp}
              applied={applied.includes(opp.id)}
              onApply={handleApply}
              onWithdraw={handleWithdraw}
            />
          ))}
        </div>
      )}
    </div>
  )
}
