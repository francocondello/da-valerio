// components/BookingCancel.jsx
// Cancellazione prenotazione tramite codice
import React, { useState } from 'react'
import { supabase, shortCode } from '../lib/supabase.js'

export default function BookingCancel({ onClose }) {
  const [code, setCode] = useState('')
  const [booking, setBooking] = useState(null)
  const [step, setStep] = useState('input') // 'input' | 'confirm' | 'done'
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSearch() {
    const trimmed = code.trim().toUpperCase()
    if (trimmed.length < 6) return setError('Inserisci un codice valido (6-8 caratteri).')

    setLoading(true)
    setError('')

    try {
      // Cerca in tutti i booking quelli che iniziano con quel prefisso
      const { data, error: fetchErr } = await supabase
        .from('bookings')
        .select('*')

      if (fetchErr) throw fetchErr

      // Trova la prenotazione il cui UUID troncato corrisponde
      const found = (data || []).find(b => shortCode(b.id) === trimmed)

      if (!found) {
        setError('Nessuna prenotazione trovata con questo codice.')
        setLoading(false)
        return
      }

      setBooking(found)
      setStep('confirm')
    } catch (err) {
      console.error('Errore ricerca:', err)
      setError('Errore durante la ricerca. Riprova.')
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete() {
    if (!booking) return
    setLoading(true)
    setError('')

    try {
      const { error: delErr } = await supabase
        .from('bookings')
        .delete()
        .eq('id', booking.id)

      if (delErr) throw delErr

      setStep('done')
    } catch (err) {
      console.error('Errore cancellazione:', err)
      setError('Errore durante la cancellazione. Riprova.')
    } finally {
      setLoading(false)
    }
  }

  function formatDate(dateStr) {
    const d = new Date(dateStr + 'T00:00:00')
    return d.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  }

  function formatTime(timeStr) {
    return timeStr.slice(0, 5)
  }

  return (
    <div className="cancel-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="cancel-modal card fade-in">
        <button className="modal-close" onClick={onClose} aria-label="Chiudi">✕</button>

        <h2 className="cancel-title">Annulla prenotazione</h2>

        {step === 'input' && (
          <>
            <p className="cancel-desc">
              Inserisci il codice di 8 cifre che hai ricevuto alla conferma.
            </p>
            <div className="form-group" style={{margin: '16px 0'}}>
              <label className="form-label" htmlFor="cancel-code">Codice prenotazione</label>
              <input
                id="cancel-code"
                className="form-input code-input"
                type="text"
                value={code}
                onChange={e => { setCode(e.target.value.toUpperCase()); setError('') }}
                placeholder="ES. A3F7BC91"
                maxLength={8}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                autoCapitalize="characters"
              />
            </div>
            {error && <div className="cancel-error">{error}</div>}
            <div className="cancel-actions">
              <button className="btn btn-ghost" onClick={onClose}>Annulla</button>
              <button className="btn btn-primary" onClick={handleSearch} disabled={loading || code.trim().length < 6}>
                {loading ? <><span className="spinner" />Cercando…</> : 'Cerca'}
              </button>
            </div>
          </>
        )}

        {step === 'confirm' && booking && (
          <>
            <div className="booking-found">
              <p className="bf-label">Prenotazione trovata:</p>
              <div className="bf-details">
                <div className="bf-row">
                  <span className="bf-key">Nome</span>
                  <span className="bf-val">{booking.name} {booking.surname}</span>
                </div>
                <div className="bf-row">
                  <span className="bf-key">Data</span>
                  <span className="bf-val capitalize">{formatDate(booking.date)}</span>
                </div>
                <div className="bf-row">
                  <span className="bf-key">Orario</span>
                  <span className="bf-val">{formatTime(booking.time_slot)}</span>
                </div>
                <div className="bf-row">
                  <span className="bf-key">Telefono</span>
                  <span className="bf-val">{booking.phone}</span>
                </div>
              </div>
            </div>
            <p className="confirm-warning">Sei sicuro di voler cancellare questo appuntamento?</p>
            {error && <div className="cancel-error">{error}</div>}
            <div className="cancel-actions">
              <button className="btn btn-ghost" onClick={() => setStep('input')}>Indietro</button>
              <button className="btn btn-danger" onClick={handleDelete} disabled={loading}>
                {loading ? <><span className="spinner" />Cancellando…</> : 'Sì, cancella'}
              </button>
            </div>
          </>
        )}

        {step === 'done' && (
          <div className="cancel-done">
            <div className="done-icon">✓</div>
            <p className="done-msg">Prenotazione cancellata con successo.</p>
            <button className="btn btn-primary" onClick={onClose} style={{marginTop:16}}>Chiudi</button>
          </div>
        )}
      </div>

      <style>{`
        .cancel-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.7);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 16px;
        }

        .cancel-modal {
          width: 100%;
          max-width: 400px;
          position: relative;
        }

        .modal-close {
          position: absolute;
          top: 14px; right: 14px;
          background: none;
          border: none;
          color: var(--text-muted);
          font-size: 1rem;
          cursor: pointer;
          padding: 4px 8px;
          border-radius: 4px;
          transition: color 0.15s;
        }
        .modal-close:hover { color: var(--text-primary); }

        .cancel-title {
          font-family: var(--font-display);
          font-size: 1.4rem;
          color: var(--text-primary);
          margin-bottom: 8px;
        }

        .cancel-desc {
          color: var(--text-secondary);
          font-size: 0.9rem;
          line-height: 1.5;
        }

        .code-input {
          letter-spacing: 0.18em;
          text-transform: uppercase;
          font-size: 1.1rem;
          font-weight: 600;
          text-align: center;
        }

        .cancel-error {
          background: rgba(192,57,43,0.12);
          border: 1px solid rgba(192,57,43,0.3);
          border-radius: var(--radius);
          color: #e74c3c;
          font-size: 0.85rem;
          padding: 10px 14px;
          margin-bottom: 12px;
        }

        .cancel-actions {
          display: flex;
          gap: 10px;
          justify-content: flex-end;
          margin-top: 8px;
        }

        .booking-found {
          background: var(--bg-elevated);
          border-radius: var(--radius);
          padding: 14px;
          margin: 16px 0;
        }
        .bf-label {
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--text-muted);
          margin-bottom: 10px;
        }
        .bf-details { display: flex; flex-direction: column; gap: 8px; }
        .bf-row { display: flex; justify-content: space-between; gap: 12px; }
        .bf-key { font-size: 0.85rem; color: var(--text-secondary); }
        .bf-val { font-size: 0.85rem; color: var(--text-primary); font-weight: 500; }
        .capitalize { text-transform: capitalize; }

        .confirm-warning {
          color: #e67e22;
          font-size: 0.9rem;
          margin-bottom: 8px;
        }

        .cancel-done {
          text-align: center;
          padding: 20px 0;
        }
        .done-icon {
          width: 52px; height: 52px;
          border-radius: 50%;
          background: rgba(46,204,113,0.15);
          border: 2px solid rgba(46,204,113,0.4);
          color: var(--green-success);
          font-size: 1.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 14px;
        }
        .done-msg {
          color: var(--text-secondary);
          font-size: 0.95rem;
        }
      `}</style>
    </div>
  )
}
