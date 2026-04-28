import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useToast } from '../context/ToastContext'

export default function OpportunityDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { toast } = useToast()
  const [opp, setOpp] = useState(null)
  const [loading, setLoading] = useState(true)
  const [applied, setApplied] = useState(false)
  const [applying, setApplying] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    Promise.all([api.getOpportunity(id), api.getMe()])
      .then(([o, me]) => {
        setOpp(o)
        setApplied(me.applications.some(a => a.opportunity_id === id))
      })
      .catch(err => toast(err.message, 'error'))
      .finally(() => setLoading(false))
  }, [id])

  const handleApply = async () => {
    setApplying(true)
    try {
      await api.applyToOpportunity(id, { message })
      setApplied(true)
      const updated = await api.getOpportunity(id)
      setOpp(updated)
      toast('Application submitted successfully! 🎉')
    } catch (err) { toast(err.message, 'error') }
    finally { setApplying(false) }
  }

  const handleWithdraw = async () => {
    setApplying(true)
    try {
      await api.withdrawApplication(id)
      setApplied(false)
      const updated = await api.getOpportunity(id)
      setOpp(updated)
      toast('Application withdrawn')
    } catch (err) { toast(err.message, 'error') }
    finally { setApplying(false) }
  }

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'70vh' }}>
      <div style={{ width:36, height:36, border:'3px solid var(--blue-light)', borderTopColor:'var(--blue)', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
    </div>
  )
  if (!opp) return <div style={{ padding:40, textAlign:'center', color:'var(--text-soft)' }}>Opportunity not found.</div>

  const spotsLeft = opp.spots_total - opp.spots_filled
  const pct = Math.round((opp.spots_filled / opp.spots_total) * 100)

  const catColors = {
    Education:'#1D4ED8', Health:'#C2410C', Technology:'#6D28D9',
    Environment:'#065F46', Business:'#86198F', 'Animal Welfare':'#92400E', 'Food & Nutrition':'#B45309'
  }
  const catColor = catColors[opp.category] || '#334155'

  return (
    <div className="animate-in" style={{ maxWidth: 760, margin: '0 auto' }}>
      <button onClick={() => navigate(-1)} style={{ display:'flex', alignItems:'center', gap:6, background:'none', border:'none', color:'var(--text-soft)', fontSize:'0.88rem', cursor:'pointer', marginBottom:24, padding:0 }}>
        ← Back
      </button>

      <div style={{ background:'white', border:'1px solid var(--border)', borderRadius:20, overflow:'hidden', boxShadow:'var(--shadow)' }}>
        {/* Header */}
        <div style={{ padding:'32px 32px 24px', borderBottom:'1px solid var(--border)' }}>
          <div style={{ display:'flex', gap:16, alignItems:'flex-start' }}>
            <div style={{ fontSize:'2.8rem', width:64, height:64, display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)', borderRadius:16, flexShrink:0 }}>
              {opp.image_emoji}
            </div>
            <div style={{ flex:1 }}>
              <div style={{ display:'flex', gap:8, marginBottom:8, flexWrap:'wrap' }}>
                <span style={{ padding:'3px 11px', borderRadius:50, fontSize:'0.75rem', fontWeight:700, background:'var(--blue-light)', color:catColor }}>
                  {opp.category}
                </span>
                <span style={{ padding:'3px 11px', borderRadius:50, fontSize:'0.75rem', fontWeight:700, background: spotsLeft===0?'#FEF2F2':'var(--green-light)', color: spotsLeft===0?'#991B1B':'#065F46' }}>
                  {spotsLeft===0 ? '✕ Full' : `${spotsLeft} spots left`}
                </span>
              </div>
              <h1 style={{ fontSize:'1.5rem', fontWeight:800, marginBottom:6, color:'var(--text)' }}>{opp.title}</h1>
              <div style={{ fontSize:'0.9rem', color:'var(--text-soft)', fontWeight:500 }}>{opp.organization}</div>
            </div>
          </div>
        </div>

        <div style={{ padding:'28px 32px', display:'grid', gridTemplateColumns:'1fr 280px', gap:28 }}>
          {/* Left */}
          <div>
            <h3 style={{ fontSize:'1rem', fontWeight:700, marginBottom:12 }}>About this opportunity</h3>
            <p style={{ fontSize:'0.9rem', color:'var(--text-mid)', lineHeight:1.8, marginBottom:24 }}>{opp.description}</p>

            <h3 style={{ fontSize:'1rem', fontWeight:700, marginBottom:12 }}>Skills you'll use</h3>
            <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginBottom:24 }}>
              {opp.skills.map(s => (
                <span key={s} style={{ padding:'5px 13px', borderRadius:50, fontSize:'0.8rem', fontWeight:500, background:'var(--blue-light)', color:'var(--blue)' }}>
                  {s}
                </span>
              ))}
            </div>

            {/* Apply form */}
            {!applied && spotsLeft > 0 && (
              <div>
                <h3 style={{ fontSize:'1rem', fontWeight:700, marginBottom:10 }}>Why do you want to volunteer here? <span style={{ color:'var(--text-soft)', fontWeight:400 }}>(optional)</span></h3>
                <textarea
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Tell the organization why you're a great fit..."
                  rows={3}
                  style={{ width:'100%', padding:'12px 14px', borderRadius:10, border:'1.5px solid var(--border)', background:'var(--bg)', fontSize:'0.88rem', resize:'vertical', outline:'none', marginBottom:14 }}
                  onFocus={e => e.target.style.borderColor='var(--blue)'}
                  onBlur={e => e.target.style.borderColor='var(--border)'}
                />
              </div>
            )}

            {applied ? (
              <div style={{ background:'var(--green-light)', border:'1px solid #A7F3D0', borderRadius:12, padding:'16px 20px', display:'flex', alignItems:'center', justifyContent:'space-between', gap:12 }}>
                <div>
                  <div style={{ fontWeight:700, color:'#065F46', marginBottom:3 }}>✓ Application Submitted</div>
                  <div style={{ fontSize:'0.83rem', color:'#047857' }}>The organization will review your application.</div>
                </div>
                <button onClick={handleWithdraw} disabled={applying} style={{ padding:'8px 16px', borderRadius:8, background:'transparent', border:'1px solid #6EE7B7', color:'#065F46', fontSize:'0.83rem', cursor:'pointer' }}>
                  {applying ? '...' : 'Withdraw'}
                </button>
              </div>
            ) : (
              <button
                onClick={handleApply}
                disabled={applying || spotsLeft===0}
                style={{ width:'100%', padding:'13px', borderRadius:11, border:'none', background: spotsLeft===0?'#E2E8F0':'var(--blue)', color: spotsLeft===0?'var(--text-soft)':'white', fontSize:'0.95rem', fontWeight:700, cursor: spotsLeft===0?'not-allowed':'pointer', transition:'all 0.18s' }}
                onMouseEnter={e => { if(spotsLeft>0) e.currentTarget.style.background='var(--blue-mid)' }}
                onMouseLeave={e => { if(spotsLeft>0) e.currentTarget.style.background='var(--blue)' }}
              >
                {applying ? 'Submitting...' : spotsLeft===0 ? 'No Spots Available' : 'Apply Now →'}
              </button>
            )}
          </div>

          {/* Right sidebar */}
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            {[
              { icon:'📍', label:'Location', value:opp.location },
              { icon:'🗓', label:'Schedule', value:opp.schedule },
              { icon:'⏱', label:'Commitment', value:opp.commitment },
            ].map(item => (
              <div key={item.label} style={{ background:'var(--bg)', borderRadius:12, padding:'14px 16px', border:'1px solid var(--border)' }}>
                <div style={{ fontSize:'0.75rem', color:'var(--text-soft)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:4 }}>{item.icon} {item.label}</div>
                <div style={{ fontSize:'0.9rem', fontWeight:600, color:'var(--text)' }}>{item.value}</div>
              </div>
            ))}

            {/* Spots */}
            <div style={{ background:'var(--bg)', borderRadius:12, padding:'14px 16px', border:'1px solid var(--border)' }}>
              <div style={{ fontSize:'0.75rem', color:'var(--text-soft)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:8 }}>👥 Spots Filled</div>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.82rem', marginBottom:6 }}>
                <span style={{ color:'var(--text-mid)', fontWeight:600 }}>{opp.spots_filled} / {opp.spots_total}</span>
                <span style={{ color: pct>=90?'var(--red)':pct>=70?'#D97706':'var(--green)', fontWeight:600 }}>{pct}%</span>
              </div>
              <div style={{ height:6, background:'var(--border)', borderRadius:3, overflow:'hidden' }}>
                <div style={{ height:'100%', width:`${pct}%`, background: pct>=90?'var(--red)':pct>=70?'#F59E0B':'var(--green)', borderRadius:3 }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
