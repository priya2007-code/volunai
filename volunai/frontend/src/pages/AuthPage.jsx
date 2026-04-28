import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const SKILL_OPTIONS = ['Teaching','Communication','Technology','Programming','Healthcare','Marketing','Finance','Design','Environment','Management','Writing','Language','Music','Art','Engineering']
const INTEREST_OPTIONS = ['Education','Health','Technology','Environment','Animal Welfare','Food & Nutrition','Business','Arts & Culture','Sports','Community']

export default function AuthPage({ mode = 'login' }) {
  const { login, signup } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const isLogin = mode === 'login'
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1) // signup has 2 steps
  const [form, setForm] = useState({ name:'', email:'', password:'', location:'Chennai', skills:[], interests:[] })
  const [error, setError] = useState('')

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const toggle = (arr, val) => arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val]

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!isLogin && step === 1) { setStep(2); return }
    setError(''); setLoading(true)
    try {
      if (isLogin) {
        await login(form.email, form.password)
      } else {
        await signup({ ...form, skills: form.skills.map(s => s.toLowerCase()), interests: form.interests.map(i => i.toLowerCase()) })
      }
      toast(`Welcome${isLogin ? ' back' : ''}, ${form.name || 'there'}! 🎉`)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%', padding: '12px 14px', borderRadius: 10,
    border: '1.5px solid var(--border)', background: 'var(--bg)',
    fontSize: '0.92rem', color: 'var(--text)', outline: 'none',
    transition: 'border-color 0.18s'
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #F0F4FF 0%, #F8FAFC 50%, #F0FDF4 100%)',
      padding: '24px'
    }}>
      <div style={{ width: '100%', maxWidth: 480 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '1.6rem', color: 'var(--blue)', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            VolunAI <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green)', display: 'inline-block' }} />
          </div>
          <div style={{ color: 'var(--text-soft)', fontSize: '0.88rem', marginTop: 4 }}>AI-Powered Volunteer Matching</div>
        </div>

        <div style={{ background: 'white', borderRadius: 20, padding: '36px', boxShadow: '0 4px 32px rgba(0,0,0,0.08)', border: '1px solid var(--border)' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 6, color: 'var(--text)' }}>
            {isLogin ? 'Welcome back' : step === 1 ? 'Create your account' : 'Your interests & skills'}
          </h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-soft)', marginBottom: 28 }}>
            {isLogin ? 'Sign in to find your perfect volunteer match.' : step === 1 ? 'Join 50,000+ volunteers making a difference.' : 'Help us match you with the right opportunities.'}
          </p>

          {/* Step indicator for signup */}
          {!isLogin && (
            <div style={{ display: 'flex', gap: 6, marginBottom: 24 }}>
              {[1,2].map(s => (
                <div key={s} style={{ flex: 1, height: 3, borderRadius: 2, background: step >= s ? 'var(--blue)' : 'var(--border)', transition: 'background 0.3s' }} />
              ))}
            </div>
          )}

          {error && (
            <div style={{ background: 'var(--red-light)', border: '1px solid #FECACA', borderRadius: 10, padding: '10px 14px', color: '#991B1B', fontSize: '0.85rem', marginBottom: 18 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Step 1 */}
            {(isLogin || step === 1) && (
              <>
                {!isLogin && (
                  <div>
                    <label style={{ fontSize: '0.83rem', fontWeight: 600, color: 'var(--text-mid)', display: 'block', marginBottom: 6 }}>Full Name</label>
                    <input style={inputStyle} type="text" placeholder="Priya Nair" value={form.name}
                      onChange={e => set('name', e.target.value)} required
                      onFocus={e => e.target.style.borderColor = 'var(--blue)'}
                      onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                  </div>
                )}
                <div>
                  <label style={{ fontSize: '0.83rem', fontWeight: 600, color: 'var(--text-mid)', display: 'block', marginBottom: 6 }}>Email</label>
                  <input style={inputStyle} type="email" placeholder="you@example.com" value={form.email}
                    onChange={e => set('email', e.target.value)} required
                    onFocus={e => e.target.style.borderColor = 'var(--blue)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                </div>
                <div>
                  <label style={{ fontSize: '0.83rem', fontWeight: 600, color: 'var(--text-mid)', display: 'block', marginBottom: 6 }}>Password</label>
                  <input style={inputStyle} type="password" placeholder="••••••••" value={form.password}
                    onChange={e => set('password', e.target.value)} required minLength={6}
                    onFocus={e => e.target.style.borderColor = 'var(--blue)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                </div>
                {!isLogin && (
                  <div>
                    <label style={{ fontSize: '0.83rem', fontWeight: 600, color: 'var(--text-mid)', display: 'block', marginBottom: 6 }}>Location</label>
                    <input style={inputStyle} type="text" placeholder="Chennai" value={form.location}
                      onChange={e => set('location', e.target.value)}
                      onFocus={e => e.target.style.borderColor = 'var(--blue)'}
                      onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                  </div>
                )}
              </>
            )}

            {/* Step 2 - Skills & Interests */}
            {!isLogin && step === 2 && (
              <>
                <div>
                  <label style={{ fontSize: '0.83rem', fontWeight: 600, color: 'var(--text-mid)', display: 'block', marginBottom: 10 }}>Your Skills <span style={{ color: 'var(--text-soft)', fontWeight: 400 }}>(pick any)</span></label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {SKILL_OPTIONS.map(s => (
                      <button key={s} type="button"
                        onClick={() => set('skills', toggle(form.skills, s))}
                        style={{
                          padding: '6px 13px', borderRadius: 50, fontSize: '0.8rem', fontWeight: 500, cursor: 'pointer', transition: 'all 0.18s',
                          background: form.skills.includes(s) ? 'var(--blue)' : 'var(--bg)',
                          color: form.skills.includes(s) ? 'white' : 'var(--text-mid)',
                          border: `1.5px solid ${form.skills.includes(s) ? 'var(--blue)' : 'var(--border)'}`
                        }}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: '0.83rem', fontWeight: 600, color: 'var(--text-mid)', display: 'block', marginBottom: 10 }}>Your Interests <span style={{ color: 'var(--text-soft)', fontWeight: 400 }}>(pick any)</span></label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {INTEREST_OPTIONS.map(i => (
                      <button key={i} type="button"
                        onClick={() => set('interests', toggle(form.interests, i))}
                        style={{
                          padding: '6px 13px', borderRadius: 50, fontSize: '0.8rem', fontWeight: 500, cursor: 'pointer', transition: 'all 0.18s',
                          background: form.interests.includes(i) ? 'var(--purple)' : 'var(--bg)',
                          color: form.interests.includes(i) ? 'white' : 'var(--text-mid)',
                          border: `1.5px solid ${form.interests.includes(i) ? 'var(--purple)' : 'var(--border)'}`
                        }}>
                        {i}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', padding: '13px', borderRadius: 11, border: 'none',
                background: loading ? '#93C5FD' : 'var(--blue)', color: 'white',
                fontSize: '0.95rem', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.18s', marginTop: 6
              }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.background = 'var(--blue-mid)' }}
              onMouseLeave={e => { if (!loading) e.currentTarget.style.background = 'var(--blue)' }}
            >
              {loading ? 'Please wait...' : isLogin ? 'Sign In →' : step === 1 ? 'Next: Add Skills →' : 'Create Account & Get Matched →'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 20, fontSize: '0.85rem', color: 'var(--text-soft)' }}>
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <Link to={isLogin ? '/signup' : '/login'} style={{ color: 'var(--blue)', fontWeight: 600 }}>
              {isLogin ? 'Sign Up Free' : 'Sign In'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
