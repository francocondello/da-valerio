// components/AdminBlockSlot.jsx
// Pannello per bloccare/sbloccare slot e intere giornate (uso admin)
import React, { useState, useEffect } from 'react'
import {
  supabase,
  generateTimeSlots,
  fetchBookingsForDate,
  fetchBlockedForDate,
  formatDateKey
} from '../lib/supabase.js'

export default function AdminBlockSlot({ selectedDate, onUpdate }) {
  const [bookings, setBookings] = useState([])
  const [blocked, setBlocked] = useState([])
  const [loading, setLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState(null) // slot in azione

  const slots = generateTimeSlots()

  useEffect(() => {
    if (!selectedDate) return
    reload()
  }, [selectedDate])

  async function reload() {
    if (!selectedDate) return
    setLoading(true)
    const dateKey = formatDateKey(selectedDate)
    try {
      const [b, bl] = await Promise.all([
        fetchBookingsForDate(dateKey),
        fetchBlockedForDate(dateKey)
      ])
      setBookings(b)
      setBlocked(bl)
    } catch (err) {
      console.error('Errore reload admin:', err)
    } finally {
      setLoading(false)
    }
  }

  const isDayBlocked = blocked.some(b => b.time_slot === null)

  function isSlotBlocked(slot) {
    return blocked.some(b => b.time_slot && b.time_slot.startsWith(slot))
  }

  function isSlotBooked(slot) {
    return bookings.some(b => b.time_slot.startsWith(slot))
  }

  // Blocca/sblocca intera giornata
  async function toggleDayBlock() {
    if (!selectedDate) return
    const dateKey = formatDateKey(selectedDate)
    setActionLoading('day')

    try {
      if (isDayBlocked) {
        // Sblocca: elimina tutti i blocchi del giorno con time_slot=null
        await supabase
          .from('blocked_slots')
          .delete()
          .eq('date', dateKey)
          .is('time_slot', null)
      } else {
        // Blocca giornata intera
        await supabase
          .from('blocked_slots')
          .insert([{ date: dateKey, time_slot: null, reason: 'Chiuso' }])
      }
      await reload()
      onUpdate?.()
    } catch (err) {
      console.error('Errore blocco giornata:', err)
    } finally {
      setActionLoading(null)
    }
  }

  // Blocca/sblocca singolo slot
  async function toggleSlotBlock(slot) {
    if (!selectedDate) return
    const dateKey = formatDateKey(selectedDate)
    const timeStr = slot + ':00'
    setActionLoading(slot)

    try {
      if (isSlotBlocked(slot)) {
        // Sblocca
        await supabase
          .from('blocked_slots')
          .delete()
          .eq('date', dateKey)
          .like('time_slot', slot + '%')
      } else {
        // Blocca
        await supabase
          .from('blocked_slots')
          .insert([{ date: dateKey, time_slot: timeStr }])
      }
      await reload()
      onUpdate?.()
    } catch (err) {
      console.error('Errore blocco slot:', err)
    } finally {
      setActionLoading(null)
    }
  }

  // Elimina prenotazione (admin)
  async function deleteBooking(id) {
    if (!confirm('Eliminare questa prenotazione?')) return
    try {
      await supabase.from('bookings').delete().eq('id', id)
      await reload()
    } catch (err) {
      console.error('Errore eliminazione:', err)
    }
  }

  if (!selectedDate) return null

  const dateLabel = selectedDate.toLocaleDateString('it-IT', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  })

  const morning = slots.filter(s => parseInt(s) < 14)
  const afternoon = slots.filter(s => parseInt(s) >= 14)

  return (
    <div className="admin-block fade-in">
      {/* Header giorno */}
      <div className="ab-header">
        <h3 className="ab-date capitalize">{dateLabel}</h3>
        {loading && <span className="spinner" />}
        <button
          className={`btn btn-sm ${isDayBlocked ? 'btn-outline' : 'btn-danger'}`}
          onClick={toggleDayBlock}
          disabled={actionLoading === 'day'}
        >
          {actionLoading === 'day' ? <span className="spinner" /> :
            isDayBlocked ? '🔓 Sblocca giornata' : '🔒 Blocca giornata'}
        </button>
      </div>

      {isDayBlocked && (
        <div className="day-blocked-notice">
          ⚠️ Giornata interamente bloccata — nessuna prenotazione possibile
        </div>
      )}

      {/* Prenotazioni del giorno */}
      {bookings.length > 0 && (
        <div className="ab-section">
          <div className="ab-section-label">Prenotazioni ({bookings.length})</div>
          <div className="bookings-list">
            {bookings
              .sort((a,b) => a.time_slot.localeCompare(b.time_slot))
              .map(b => (
                <div key={b.id} className="booking-row">
                  <span className="booking-time">{b.time_slot.slice(0,5)}</span>
                  <span className="booking-name">{b.name} {b.surname}</span>
                  <span className="booking-phone">{b.phone}</span>
                  <button
                    className="btn btn-ghost btn-sm booking-del"
                    onClick={() => deleteBooking(b.id)}
                    title="Elimina prenotazione"
                  >
                    ✕
                  </button>
                </div>
              ))
            }
          </div>
        </div>
      )}

      {/* Slot mattina */}
      <div className="ab-section">
        <div className="ab-section-label">Slot Mattina</div>
        <div className="admin-slots-grid">
          {morning.map(slot => {
            const blocked_ = isSlotBlocked(slot)
            const booked = isSlotBooked(slot)
            return (
              <div key={slot} className={`admin-slot ${blocked_ ? 'admin-slot--blocked' : ''} ${booked ? 'admin-slot--booked' : ''}`}>
                <span className="admin-slot-time">{slot}</span>
                {booked && <span className="admin-slot-badge booked">✓</span>}
                <button
                  className={`btn btn-sm ${blocked_ ? 'btn-outline' : 'btn-ghost'} admin-slot-btn`}
                  onClick={() => toggleSlotBlock(slot)}
                  disabled={actionLoading === slot}
                >
                  {actionLoading === slot ? <span className="spinner" style={{width:10,height:10}} /> :
                    blocked_ ? '🔓' : '🔒'}
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* Slot pomeriggio */}
      <div className="ab-section">
        <div className="ab-section-label">Slot Pomeriggio</div>
        <div className="admin-slots-grid">
          {afternoon.map(slot => {
            const blocked_ = isSlotBlocked(slot)
            const booked = isSlotBooked(slot)
            return (
              <div key={slot} className={`admin-slot ${blocked_ ? 'admin-slot--blocked' : ''} ${booked ? 'admin-slot--booked' : ''}`}>
                <span className="admin-slot-time">{slot}</span>
                {booked && <span className="admin-slot-badge booked">✓</span>}
                <button
                  className={`btn btn-sm ${blocked_ ? 'btn-outline' : 'btn-ghost'} admin-slot-btn`}
                  onClick={() => toggleSlotBlock(slot)}
                  disabled={actionLoading === slot}
                >
                  {actionLoading === slot ? <span className="spinner" style={{width:10,height:10}} /> :
                    blocked_ ? '🔓' : '🔒'}
                </button>
              </div>
            )
          })}
        </div>
      </div>

      <style>{`
        .admin-block { max-width: 420px; margin: 0 auto; }

        .ab-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 16px;
          flex-wrap: wrap;
        }

        .ab-date {
          font-family: var(--font-display);
          font-size: 1.1rem;
          color: var(--text-primary);
          flex: 1;
        }

        .capitalize { text-transform: capitalize; }

        .day-blocked-notice {
          background: rgba(192,57,43,0.1);
          border: 1px solid rgba(192,57,43,0.25);
          border-radius: var(--radius);
          color: #e67e22;
          font-size: 0.82rem;
          padding: 8px 12px;
          margin-bottom: 14px;
        }

        .ab-section { margin-bottom: 20px; }

        .ab-section-label {
          font-size: 0.7rem;
          font-weight: 600;
          color: var(--text-muted);
          letter-spacing: 0.12em;
          text-transform: uppercase;
          margin-bottom: 8px;
        }

        .bookings-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .booking-row {
          display: flex;
          align-items: center;
          gap: 10px;
          background: var(--bg-elevated);
          border-radius: var(--radius);
          padding: 8px 10px;
          font-size: 0.85rem;
        }

        .booking-time {
          color: var(--gold);
          font-weight: 600;
          min-width: 42px;
        }

        .booking-name {
          color: var(--text-primary);
          flex: 1;
        }

        .booking-phone {
          color: var(--text-secondary);
          font-size: 0.78rem;
        }

        .booking-del { padding: 2px 8px; opacity: 0.5; }
        .booking-del:hover { opacity: 1; color: var(--red-error) !important; }

        .admin-slots-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 6px;
        }

        .admin-slot {
          display: flex;
          align-items: center;
          gap: 6px;
          background: var(--bg-elevated);
          border-radius: var(--radius);
          padding: 6px 8px;
          border: 1px solid var(--border-subtle);
          transition: border-color 0.15s;
        }

        .admin-slot--blocked {
          border-color: rgba(192,57,43,0.2);
          background: rgba(192,57,43,0.05);
        }

        .admin-slot--booked {
          border-color: rgba(201,168,76,0.2);
        }

        .admin-slot-time {
          font-size: 0.82rem;
          font-weight: 500;
          color: var(--text-secondary);
          flex: 1;
        }

        .admin-slot-badge {
          font-size: 0.65rem;
          border-radius: 100px;
          padding: 1px 5px;
        }
        .admin-slot-badge.booked {
          background: rgba(201,168,76,0.15);
          color: var(--gold);
        }

        .admin-slot-btn { padding: 3px 8px; font-size: 0.8rem; }
      `}</style>
    </div>
  )
}
