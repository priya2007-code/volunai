import { useState, useEffect } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const ALL_SKILLS = ['teaching','communication','technology','programming','healthcare','marketing','finance','design','environment','management','writing','language','music','art','engineering','research','photography','social media','public speaking','data analysis']
const ALL_INTERESTS = ['education','health','technology','environment','animal welfare','food & nutrition','business','arts & culture','sports','community']

export default function Profile() {
  const { user, refreshUser } = useAuth()
  const { toast } = useToast()
  const [form, setForm] = useState({ name:'', bio:'', skills:[], interests:[], location:'' })
  const [applications, setApplications] = useState([])
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)

  useEffect(() => {
    api.getMe().then(({ user: u, applications: apps }) => {
      setForm({ name: u.name||'', bio: u.bio||'', skills: u.skills||[], interests: u.interests||[], location: u.location||'' })
      setApplications(apps)
    }).catch(err => toast(err.message, 'error'))
  }, [])

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setDirty(true) }
  const toggle = (arr, val) => arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val]

  const handleSave = async () => {
    setSaving(true)
    try {
      await api.updateMe(form)
      await refreshUser()
      toast('Profile saved! ✓')
      setDirty(false)
    } catch (err) { toast(err.message, 'error') }
    finally { setSaving(false) }
  }

  const inputStyle = {
    width:'100%', padding:'11px 14px', borderRadius:10,
    border:'1.5px solid var(--border)', background:'var(--bg)', fontSize:'0.9rem', outline:'none', transition:'border-color 0.18s'
  }

  return (
    <div className="animate-in" style={{ maxWidth: 760, margin: '0 auto' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:28, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ fontSize:'1.8rem', fontWeight:800, marginBottom:4 }}>My Profile</h1>
          <p style={{ color:'var(--text-soft)', fontSize:'0.9rem' }}>Your profile helps the AI find better matches for you.</p>
        </div>
        {dirty && (
          <button onClick={handleSave} disabled={saving} style={{ padding:'11px 24px', borderRadius:10, background: saving?'#93C5FD':'var(--blue)', color:'white', border:'none', fontWeight:700, fontSize:'0.9rem', cursor: saving?'not-allowed':'pointer', transition:'all 0.18s' }}>
            {saving ? 'Saving...' : 'Save Changes ✓'}
          </button>
        )}
      </div>

      <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
        {/* Avatar + name */}
        <div style={{ background:'white', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'24px' }}>
          <h3 style={{ fontSize:'1rem', fontWeight:700, marginBottom:18 }}>Basic Info</h3>
          <div style={{ display:'flex', gap:16, alignItems:'center', marginBottom:20 }}>
            <div style={{ width:64, height:64, borderRadius:'50%', background:'var(--blue-light)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'2rem', flexShrink:0 }}>
              {user?.avatar_emoji}
            </div>
            <div>
              <div style={{ fontWeight:700, fontSize:'1.05rem' }}>{form.name}</div>
              <div style={{ fontSize:'0.83rem', color:'var(--text-soft)' }}>{user?.email}</div>
              <div style={{ fontSize:'0.8rem', color:'var(--text-soft)', marginTop:3 }}>Member since {new Date(user?.created_at).toLocaleDateString('en-IN', { month:'long', year:'numeric' })}</div>
            </div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
            <div>
              <label style={{ fontSize:'0.8rem', fontWeight:600, color:'var(--text-mid)', display:'block', marginBottom:6 }}>Full Name</label>
              <input style={inputStyle} value={form.name} onChange={e => set('name', e.target.value)}
                onFocus={e => e.target.style.borderColor='var(--blue)'} onBlur={e => e.target.style.borderColor='var(--border)'} />
            </div>
            <div>
              <label style={{ fontSize:'0.8rem', fontWeight:600, color:'var(--text-mid)', display:'block', marginBottom:6 }}>Location</label>
              <input style={inputStyle} value={form.location} onChange={e => set('location', e.target.value)} placeholder="Your city"
                onFocus={e => e.target.style.borderColor='var(--blue)'} onBlur={e => e.target.style.borderColor='var(--border)'} />
            </div>
          </div>
          <div style={{ marginTop:14 }}>
            <label style={{ fontSize:'0.8rem', fontWeight:600, color:'var(--text-mid)', display:'block', marginBottom:6 }}>Bio <span style={{ color:'var(--text-soft)', fontWeight:400 }}>(helps AI understand you better)</span></label>
            <textarea style={{ ...inputStyle, resize:'vertical' }} rows={3} value={form.bio} onChange={e => set('bio', e.target.value)}
              placeholder="Tell us about yourself — your background, what drives you..."
              onFocus={e => e.target.style.borderColor='var(--blue)'} onBlur={e => e.target.style.borderColor='var(--border)'} />
          </div>
        </div>

        {/* Skills */}
        <div style={{ background:'white', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'24px' }}>
          <h3 style={{ fontSize:'1rem', fontWeight:700, marginBottom:6 }}>Skills</h3>
          <p style={{ fontSize:'0.83rem', color:'var(--text-soft)', marginBottom:16 }}>The AI uses these to rank opportunities by fit.</p>
          <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
            {ALL_SKILLS.map(s => {
              const active = form.skills.includes(s)
              return (
                <button key={s} type="button" onClick={() => set('skills', toggle(form.skills, s))}
                  style={{ padding:'7px 14px', borderRadius:50, fontSize:'0.82rem', fontWeight:500, cursor:'pointer', transition:'all 0.18s',
                    background: active?'var(--blue)':'var(--bg)', color: active?'white':'var(--text-mid)',
                    border:`1.5px solid ${active?'var(--blue)':'var(--border)'}` }}>
                  {s}
                </button>
              )
            })}
          </div>
        </div>

        {/* Interests */}
        <div style={{ background:'white', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'24px' }}>
          <h3 style={{ fontSize:'1rem', fontWeight:700, marginBottom:6 }}>Interests</h3>
          <p style={{ fontSize:'0.83rem', color:'var(--text-soft)', marginBottom:16 }}>What causes do you care about most?</p>
          <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
            {ALL_INTERESTS.map(i => {
              const active = form.interests.includes(i)
              return (
                <button key={i} type="button" onClick={() => set('interests', toggle(form.interests, i))}
                  style={{ padding:'7px 14px', borderRadius:50, fontSize:'0.82rem', fontWeight:500, cursor:'pointer', transition:'all 0.18s',
                    background: active?'var(--purple)':'var(--bg)', color: active?'white':'var(--text-mid)',
                    border:`1.5px solid ${active?'var(--purple)':'var(--border)'}` }}>
                  {i}
                </button>
              )
            })}
          </div>
        </div>

        {/* Applications history */}
        <div style={{ background:'white', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'24px' }}>
          <h3 style={{ fontSize:'1rem', fontWeight:700, marginBottom:16 }}>Application History</h3>
          {applications.length === 0 ? (
            <div style={{ textAlign:'center', padding:'28px', color:'var(--text-soft)' }}>
              <div style={{ fontSize:'2rem', marginBottom:8 }}>📝</div>
              <div style={{ fontSize:'0.88rem' }}>No applications yet. Start exploring!</div>
            </div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {applications.map(app => (
                <div key={app.id} style={{ display:'flex', alignItems:'center', gap:14, padding:'12px 16px', background:'var(--bg)', borderRadius:10, border:'1px solid var(--border)' }}>
                  <div style={{ fontSize:'1.5rem' }}>{app.opportunity?.image_emoji}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:600, fontSize:'0.88rem' }}>{app.opportunity?.title}</div>
                    <div style={{ fontSize:'0.75rem', color:'var(--text-soft)' }}>{app.opportunity?.organization} · {new Date(app.applied_at).toLocaleDateString('en-IN')}</div>
                  </div>
                  <span style={{ padding:'3px 10px', borderRadius:50, fontSize:'0.73rem', fontWeight:700, background:'var(--green-light)', color:'#065F46' }}>
                    ✓ {app.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {dirty && (
          <button onClick={handleSave} disabled={saving} style={{ padding:'13px', borderRadius:11, background: saving?'#93C5FD':'var(--blue)', color:'white', border:'none', fontWeight:700, fontSize:'0.95rem', cursor: saving?'not-allowed':'pointer', transition:'all 0.18s' }}>
            {saving ? 'Saving...' : 'Save Changes →'}
          </button>
        )}
      </div>
    </div>
  )
}
