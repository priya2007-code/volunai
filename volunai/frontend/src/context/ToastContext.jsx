import { createContext, useContext, useState, useCallback } from 'react'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const toast = useCallback((message, type = 'success') => {
    const id = Date.now()
    setToasts(t => [...t, { id, message, type }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500)
  }, [])

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div style={{ position:'fixed', bottom:24, right:24, zIndex:9999, display:'flex', flexDirection:'column', gap:10 }}>
        {toasts.map(t => (
          <div key={t.id} style={{
            padding: '12px 18px',
            background: t.type === 'error' ? '#FEF2F2' : t.type === 'info' ? '#EFF6FF' : '#ECFDF5',
            color: t.type === 'error' ? '#991B1B' : t.type === 'info' ? '#1E3A8A' : '#065F46',
            border: `1px solid ${t.type === 'error' ? '#FECACA' : t.type === 'info' ? '#BFDBFE' : '#A7F3D0'}`,
            borderRadius: 10,
            fontFamily: "'DM Sans', sans-serif",
            fontSize: '0.9rem',
            fontWeight: 500,
            boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
            animation: 'slideIn 0.3s ease',
            maxWidth: 340,
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}>
            <span>{t.type === 'error' ? '✕' : t.type === 'info' ? 'ℹ' : '✓'}</span>
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
