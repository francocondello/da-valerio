// components/TimeSlots.jsx
// Griglia degli slot orari per il giorno selezionato
import React, { useEffect, useState } from 'react'
import {
  generateTimeSlots,
  fetchBookingsForDate,
  fetchBlockedForDate,
  formatDateKey
} from '../lib/supabase.js'

export default function TimeSlots({ selectedDate, selectedSlot, onSelectSlot, isAdmin }) {
  const [bookings, setBookings] = useState([])
  const [blocked, setBlocked] = useState([])
  const [loading, setLoading] = useState(false)

  const slots = generateTimeSlots()

  // Carica disponibilità dal database per il giorno selezionato
  useEffect(() => {
    if (!selectedDate) return
    let cancelled = false

    const dateKey = formatDateKey(selectedDate)
    setLoading(true)
    setBookings([])
    setBlocked([])

    Promise.all([
      fetchBookingsForDate(dateKey),
      fetchBlockedForDate(dateKey)
    ])
      .then(([b, bl]) => {
        if (cancelled) return
        setBookings(b)
        setBlocked(bl)
      })
      .catch(err => console.error('Errore fetch slot:', err))
      .finally(() => { if (!cancelled) setLoading(false) })

    return () => { cancelled = true }
  }, [selectedDate])

  // Esponi reload per uso esterno (es. dopo prenotazione o blocco)
  TimeSlots.reload = () => {
    if (!selectedDate) return
    const dateKey = formatDateKey(selectedDate)
    setLoading(true)
    Promise.all([fetchBookingsForDate(dateKey), fetchBlockedForDate(dateKey)])
      .then(([b, bl]) => { setBookings(b); setBlocked(bl) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  if (!selectedDate) return null

  const today = new Date(); today.setHours(0,0,0,0)
  const now = new Date()
  const isPastDay = selectedDate < today

  // Giorno interamente bloccato?
  const isDayFullyBlocked = blocked.some(b => b.time_slot === null)

  // Verifica se uno slot è disponibile
  function getSlotState(slot) {
    if (isPastDay) return 'past'

    // Slot nel passato (stesso giorno, ora passata)
    const slotDate = new Date(selectedDate)
    const [h, m] = slot.split(':').map(Number)
    slotDate.setHours(h, m, 0, 0)
    const isToday = selectedDate.getTime() === today.getTime()
    if (isToday && slotDate <= now) return 'past'

    // Giornata intera bloccata
    if (isDayFullyBlocked && !isAdmin) return 'blocked'

    // Slot specifico bloccato
    const isSlotBlocked = blocked.some(b => {
      if (!b.time_slot) return false
      return b.time_slot.startsWith(slot)
    })
    if (isSlotBlocked) return 'blocked'

    // Slot prenotato
    const isBooked = bookings.some(b => b.time_slot.startsWith(slot))
    if (isBooked) return 'booked'

    return 'available'
  }

  // Separa mattina e pomeriggio
  const morning = slots.filter(s => parseInt(s) < 14)
  const afternoon = slots.filter(s => parseInt(s) >= 14)

  const dateLabel = selectedDate.toLocaleDateString('it-IT', {
    weekday: 'long', day: 'numeric', month: 'long'
  })

  return (
    <div className="timeslots-wrapper fade-in">
      <div className="timeslots-header">
        <h2 className="timeslots-date">{dateLabel}</h2>
        {loading && <span className="spinner" />}
        {isDayFullyBlocked && (
          <span className="day-blocked-badge">Giornata chiusa</span>
        )}
      </div>

      {/* Mattina */}
      <div className="slots-section">
        <div className="slots-section-label">Mattina</div>
        <div className="slots-grid">
          {morning.map(slot => {
            const state = getSlotState(slot)
            const isSelected = slot === selectedSlot
            return (
              <button
                key={slot}
                className={`slot slot--${state} ${isSelected ? 'slot--selected' : ''}`}
                onClick={() => state === 'available' && onSelectSlot(slot)}
                disabled={state !== 'available'}
                title={
                  state === 'booked' ? 'Occupato' :
                  state === 'blocked' ? 'Non disponibile' :
                  state === 'past' ? 'Orario passato' : slot
                }
              >
                {slot}
                {state === 'booked' && <span className="slot-dot" />}
              </button>
            )
          })}
        </div>
      </div>

      {/* Pomeriggio */}
      <div className="slots-section">
        <div className="slots-section-label">Pomeriggio</div>
        <div className="slots-grid">
          {afternoon.map(slot => {
            const state = getSlotState(slot)
            const isSelected = slot === selectedSlot
            return (
              <button
                key={slot}
                className={`slot slot--${state} ${isSelected ? 'slot--selected' : ''}`}
                onClick={() => state === 'available' && onSelectSlot(slot)}
                disabled={state !== 'available'}
                title={
                  state === 'booked' ? 'Occupato' :
                  state === 'blocked' ? 'Non disponibile' :
                  state === 'past' ? 'Orario passato' : slot
                }
              >
                {slot}
                {state === 'booked' && <span className="slot-dot" />}
              </button>
            )
          })}
        </div>
      </div>

      <style>{`
        .timeslots-wrapper {
          max-width: 420px;
          margin: 0 auto;
        }

        .timeslots-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }

        .timeslots-date {
          font-family: var(--font-display);
          font-size: 1.2rem;
          font-weight: 600;
          color: var(--text-primary);
          text-transform: capitalize;
          flex: 1;
        }

        .day-blocked-badge {
          font-size: 0.75rem;
          background: rgba(192,57,43,0.15);
          color: #e74c3c;
          border: 1px solid rgba(192,57,43,0.3);
          border-radius: 100px;
          padding: 3px 10px;
        }

        .slots-section {
          margin-bottom: 20px;
        }

        .slots-section-label {
          font-size: 0.7rem;
          font-weight: 600;
          color: var(--text-muted);
          letter-spacing: 0.12em;
          text-transform: uppercase;
          margin-bottom: 8px;
        }

        .slots-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 6px;
        }

        .slot {
          padding: 10px 4px;
          border-radius: var(--radius);
          border: 1px solid transparent;
          font-family: var(--font-body);
          font-size: 0.82rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.15s ease;
          position: relative;
          text-align: center;
          color: inherit;
        }

        .slot--available {
          background: var(--slot-available);
          border-color: rgba(201,168,76,0.15);
          color: var(--text-primary);
        }
        .slot--available:hover {
          background: var(--gold-glow);
          border-color: var(--gold-dim);
          transform: translateY(-1px);
          box-shadow: 0 3px 10px rgba(0,0,0,0.3);
        }

        .slot--selected {
          background: var(--gold) !important;
          border-color: var(--gold) !important;
          color: #0e0e0e !important;
          font-weight: 700;
          transform: translateY(-1px);
          box-shadow: 0 4px 14px rgba(201,168,76,0.35);
        }

        .slot--booked {
          background: var(--slot-taken);
          border-color: var(--border-subtle);
          color: var(--text-muted);
          cursor: not-allowed;
          opacity: 0.5;
        }

        .slot--blocked {
          background: var(--slot-taken);
          border-color: var(--border-subtle);
          color: var(--text-muted);
          cursor: not-allowed;
          opacity: 0.35;
        }

        .slot--past {
          color: var(--text-muted);
          border-color: transparent;
          background: transparent;
          cursor: not-allowed;
          opacity: 0.25;
        }

        .slot-dot {
          position: absolute;
          bottom: 4px;
          left: 50%;
          transform: translateX(-50%);
          width: 4px; height: 4px;
          border-radius: 50%;
          background: var(--text-muted);
        }

        @media (max-width: 360px) {
          .slots-grid { grid-template-columns: repeat(3, 1fr); }
        }
      `}</style>
    </div>
  )
}
