// components/AdminLogin.jsx
// Schermata PIN per accesso admin
import React, { useState, useRef, useEffect } from 'react'

export default function AdminLogin({ onSuccess, onCancel }) {
  const [digits, setDigits] = useState(['', '', '', ''])
  const [error, setError] = useState('')
  const [shaking, setShaking] = useState(false)
  const inputs = useRef([])

  const correctPin = import.meta.env.VITE_ADMIN_PIN || '1234'

  // Focus primo campo al mount
  useEffect(() => {
    inputs.current[0]?.focus()
  }, [])

  function handleDigit(idx, val) {
    if (!/^\d?$/.test(val)) return // solo cifre

    const newDigits = [...digits]
    newDigits[idx] = val
    setDigits(newDigits)
    setError('')

    // Avanza automaticamente al prossimo campo
    if (val && idx < 3) {
      inputs.current[idx + 1]?.focus()
    }

    // Verifica quando tutti e 4 i campi sono compilati
    if (val && idx === 3) {
      const pin = [...newDigits.slice(0,3), val].join('')
      verify(pin)
    }
  }

  function handleKeyDown(idx, e) {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputs.current[idx - 1]?.focus()
    }
  }

  function verify(pin) {
    if (pin === correctPin) {
      sessionStorage.setItem('valerio_admin', '1')
      onSuccess()
    } else {
      setShaking(true)
      setError('PIN non corretto')
      setDigits(['', '', '', ''])
      setTimeout(() => {
        setShaking(false)
        inputs.current[0]?.focus()
      }, 500)
    }
  }

  function handleSubmit() {
    const pin = digits.join('')
    if (pin.length < 4) return setError('Inserisci tutte e 4 le cifre.')
    verify(pin)
  }

  return (
    <div className="admin-login-overlay" onClick={e => e.target === e.currentTarget && onCancel()}>
      <div className={`admin-login-modal card fade-in ${shaking ? 'shake' : ''}`}>
        <button className="modal-close" onClick={onCancel} aria-label="Chiudi">✕</button>

        <div className="al-scissors">✂</div>
        <h2 className="al-title">Area Valerio</h2>
        <p className="al-desc">Inserisci il PIN per accedere al pannello di gestione.</p>

        <div className="pin-row">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={el => inputs.current[i] = el}
              className={`pin-input ${error ? 'pin-input--error' : ''}`}
              type="password"
              inputMode="numeric"
              maxLength={1}
              value={d}
              onChange={e => handleDigit(i, e.target.value)}
              onKeyDown={e => handleKeyDown(i, e)}
              onFocus={e => e.target.select()}
              autoComplete="off"
            />
          ))}
        </div>

        {error && <p className="al-error">{error}</p>}

        <div className="al-actions">
          <button className="btn btn-ghost" onClick={onCancel}>Annulla</button>
          <button
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={digits.some(d => d === '')}
          >
            Accedi
          </button>
        </div>
      </div>

      <style>{`
        .admin-login-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.8);
          backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 16px;
        }

        .admin-login-modal {
          width: 100%;
          max-width: 320px;
          text-align: center;
          position: relative;
        }

        .al-scissors {
          font-size: 2rem;
          color: var(--gold);
          margin-bottom: 8px;
          display: block;
        }

        .al-title {
          font-family: var(--font-display);
          font-size: 1.6rem;
          color: var(--gold-light);
          margin-bottom: 8px;
        }

        .al-desc {
          color: var(--text-secondary);
          font-size: 0.85rem;
          margin-bottom: 24px;
        }

        .pin-row {
          display: flex;
          gap: 12px;
          justify-content: center;
          margin-bottom: 16px;
        }

        .pin-input {
          width: 56px; height: 64px;
          text-align: center;
          font-size: 1.5rem;
          font-weight: 700;
          background: var(--bg-elevated);
          border: 2px solid var(--border-subtle);
          border-radius: var(--radius);
          color: var(--text-primary);
          outline: none;
          transition: border-color 0.15s, box-shadow 0.15s;
          -webkit-text-security: disc;
          font-family: var(--font-body);
        }

        .pin-input:focus {
          border-color: var(--gold-dim);
          box-shadow: 0 0 0 3px rgba(201,168,76,0.12);
        }

        .pin-input--error {
          border-color: var(--red-error) !important;
        }

        .al-error {
          color: #e74c3c;
          font-size: 0.85rem;
          margin-bottom: 12px;
        }

        .al-actions {
          display: flex;
          gap: 10px;
          justify-content: center;
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-6px); }
          80% { transform: translateX(6px); }
        }

        .shake {
          animation: shake 0.4s ease;
        }
      `}</style>
    </div>
  )
}
