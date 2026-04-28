// components/BookingForm.jsx
// Form di prenotazione per il cliente
import React, { useState } from 'react'
import { supabase, formatDateKey, shortCode } from '../lib/supabase.js'

export default function BookingForm({ selectedDate, selectedSlot, onSuccess, onCancel }) {
  const [form, setForm] = useState({ name: '', surname: '', phone: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!selectedDate || !selectedSlot) return null

  const dateLabel = selectedDate.toLocaleDateString('it-IT', {
    weekday: 'long', day: 'numeric', month: 'long'
  })

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setError('')
  }

  async function handleSubmit() {
    // Validazione
    if (!form.name.trim()) return setError('Inserisci il tuo nome.')
    if (!form.surname.trim()) return setError('Inserisci il tuo cognome.')
    if (!form.phone.trim()) return setError('Inserisci il numero di telefono.')
    if (!/^[0-9\s\+\-]{6,20}$/.test(form.phone.trim())) {
      return setError('Numero di telefono non valido.')
    }

    setLoading(true)
    setError('')

    const dateKey = formatDateKey(selectedDate)
    const timeStr = selectedSlot + ':00' // formato HH:MM:SS per Supabase

    try {
      // Race condition check: verifica che lo slot sia ancora libero
      const { data: existing } = await supabase
        .from('bookings')
        .select('id')
        .eq('date', dateKey)
        .eq('time_slot', timeStr)
        .maybeSingle()

      if (existing) {
        setError('⚠️ Questo slot è appena stato prenotato da qualcun altro. Scegli un altro orario.')
        setLoading(false)
        return
      }

      // Inserisci la prenotazione
      const { data, error: insertError } = await supabase
        .from('bookings')
        .insert([{
          name: form.name.trim(),
          surname: form.surname.trim(),
          phone: form.phone.trim(),
          date: dateKey,
          time_slot: timeStr,
        }])
        .select()
        .single()

      if (insertError) throw insertError

      // Successo: restituisce il codice breve
      onSuccess({
        code: shortCode(data.id),
        fullId: data.id,
        name: form.name.trim(),
        surname: form.surname.trim(),
        date: dateLabel,
        slot: selectedSlot,
      })
    } catch (err) {
      console.error('Errore prenotazione:', err)
      setError('Si è verificato un errore. Riprova tra qualche istante.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="booking-form card fade-in">
      <div className="booking-summary">
        <div className="booking-summary-item">
          <span className="bs-icon">📅</span>
          <span className="bs-text capitalize">{dateLabel}</span>
        </div>
        <div className="booking-summary-item">
          <span className="bs-icon">🕐</span>
          <span className="bs-text">{selectedSlot}</span>
        </div>
      </div>

      <hr className="divider" />

      <div className="form-fields">
        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="bf-name">Nome</label>
            <input
              id="bf-name"
              className="form-input"
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Mario"
              autoComplete="given-name"
              maxLength={40}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="bf-surname">Cognome</label>
            <input
              id="bf-surname"
              className="form-input"
              type="text"
              name="surname"
              value={form.surname}
              onChange={handleChange}
              placeholder="Rossi"
              autoComplete="family-name"
              maxLength={40}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="bf-phone">Telefono</label>
          <input
            id="bf-phone"
            className="form-input"
            type="tel"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="+39 333 1234567"
            autoComplete="tel"
            maxLength={20}
          />
        </div>
      </div>

      {error && (
        <div className="booking-error">{error}</div>
      )}

      <div className="booking-actions">
        <button className="btn btn-ghost" onClick={onCancel} disabled={loading}>
          Annulla
        </button>
        <button className="btn btn-primary btn-lg" onClick={handleSubmit} disabled={loading}>
          {loading ? <><span className="spinner" />Prenotando…</> : 'Conferma prenotazione'}
        </button>
      </div>

      <style>{`
        .booking-form {
          max-width: 420px;
          margin: 0 auto;
        }

        .booking-summary {
          display: flex;
          gap: 20px;
          flex-wrap: wrap;
        }

        .booking-summary-item {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .bs-icon { font-size: 1rem; }

        .bs-text {
          font-size: 0.95rem;
          color: var(--gold-light);
          font-weight: 500;
        }

        .capitalize { text-transform: capitalize; }

        .form-fields {
          display: flex;
          flex-direction: column;
          gap: 14px;
          margin-bottom: 16px;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .booking-error {
          background: rgba(192,57,43,0.12);
          border: 1px solid rgba(192,57,43,0.3);
          border-radius: var(--radius);
          color: #e74c3c;
          font-size: 0.85rem;
          padding: 10px 14px;
          margin-bottom: 12px;
        }

        .booking-actions {
          display: flex;
          gap: 10px;
          justify-content: flex-end;
          align-items: center;
        }

        @media (max-width: 360px) {
          .form-row { grid-template-columns: 1fr; }
          .booking-actions { flex-direction: column-reverse; }
          .booking-actions .btn { width: 100%; }
        }
      `}</style>
    </div>
  )
}
