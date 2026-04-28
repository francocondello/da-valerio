// components/AdminPanel.jsx
// Pannello amministratore con calendario + gestione slot + prossimi 7 giorni
import React, { useState, useEffect } from 'react'
import Calendar from './Calendar.jsx'
import AdminBlockSlot from './AdminBlockSlot.jsx'
import { supabase, formatDateKey } from '../lib/supabase.js'

export default function AdminPanel() {
  const [selectedDate, setSelectedDate] = useState(null)
  const [upcomingBookings, setUpcomingBookings] = useState([])
  const [showUpcoming, setShowUpcoming] = useState(false)
  const [loadingUpcoming, setLoadingUpcoming] = useState(false)
  const [calKey, setCalKey] = useState(0) // forza re-render calendario dopo blocchi

  async function loadUpcoming() {
    setLoadingUpcoming(true)
    const today = new Date()
    const from = formatDateKey(today)
    const to7 = new Date(today)
    to7.setDate(to7.getDate() + 7)
    const to = formatDateKey(to7)

    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .gte('date', from)
        .lte('date', to)
        .order('date', { ascending: true })
        .order('time_slot', { ascending: true })

      if (error) throw error
      setUpcomingBookings(data || [])
    } catch (err) {
      console.error('Errore prossimi 7 giorni:', err)
    } finally {
      setLoadingUpcoming(false)
    }
  }

  function toggleUpcoming() {
    const newVal = !showUpcoming
    setShowUpcoming(newVal)
    if (newVal) loadUpcoming()
  }

  function formatDate(dateStr) {
    const d = new Date(dateStr + 'T00:00:00')
    return d.toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' })
  }

  // Raggruppa prenotazioni per data
  const grouped = upcomingBookings.reduce((acc, b) => {
    if (!acc[b.date]) acc[b.date] = []
    acc[b.date].push(b)
    return acc
  }, {})

  return (
    <div className="admin-panel">
      {/* Prossimi 7 giorni — widget rapido */}
      <div className="upcoming-bar">
        <button
          className={`btn btn-ghost upcoming-toggle ${showUpcoming ? 'active' : ''}`}
          onClick={toggleUpcoming}
        >
          {showUpcoming ? '▲' : '▼'} Prossimi 7 giorni
          {loadingUpcoming && <span className="spinner" style={{width:12,height:12,marginLeft:6}} />}
        </button>
      </div>

      {showUpcoming && (
        <div className="upcoming-panel card fade-in">
          {Object.keys(grouped).length === 0 && !loadingUpcoming && (
            <p className="upcoming-empty">Nessuna prenotazione nei prossimi 7 giorni.</p>
          )}
          {Object.entries(grouped).map(([date, bks]) => (
            <div key={date} className="upcoming-day">
              <div className="upcoming-day-label">{formatDate(date)}</div>
              {bks.map(b => (
                <div key={b.id} className="upcoming-item">
                  <span className="ui-time">{b.time_slot.slice(0,5)}</span>
                  <span className="ui-name">{b.name} {b.surname}</span>
                  <span className="ui-phone">{b.phone}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Calendario admin */}
      <div className="admin-cal-section">
        <h3 className="section-title">Seleziona giorno</h3>
        <Calendar
          key={calKey}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          isAdmin={true}
        />
      </div>

      {/* Gestione slot del giorno selezionato */}
      {selectedDate && (
        <div className="admin-slots-section">
          <hr className="divider" />
          <AdminBlockSlot
            selectedDate={selectedDate}
            onUpdate={() => setCalKey(k => k + 1)} // aggiorna calendario
          />
        </div>
      )}

      {!selectedDate && (
        <p className="select-hint">← Seleziona un giorno nel calendario per gestirlo</p>
      )}

      <style>{`
        .admin-panel {
          max-width: 460px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .upcoming-bar {
          display: flex;
          justify-content: flex-end;
        }

        .upcoming-toggle {
          font-size: 0.82rem;
          letter-spacing: 0.05em;
        }
        .upcoming-toggle.active {
          color: var(--gold);
          border-color: var(--gold-dim);
        }

        .upcoming-panel {
          padding: 16px;
        }

        .upcoming-empty {
          color: var(--text-secondary);
          font-size: 0.85rem;
          text-align: center;
          padding: 8px 0;
        }

        .upcoming-day { margin-bottom: 14px; }

        .upcoming-day-label {
          font-size: 0.72rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--gold-dim);
          margin-bottom: 6px;
        }

        .upcoming-item {
          display: flex;
          gap: 10px;
          align-items: center;
          padding: 6px 8px;
          background: var(--bg-elevated);
          border-radius: 6px;
          margin-bottom: 4px;
          font-size: 0.82rem;
        }

        .ui-time { color: var(--gold); font-weight: 600; min-width: 38px; }
        .ui-name { color: var(--text-primary); flex: 1; }
        .ui-phone { color: var(--text-muted); font-size: 0.75rem; }

        .section-title {
          font-family: var(--font-display);
          font-size: 1rem;
          color: var(--text-secondary);
          margin-bottom: 12px;
          font-weight: 400;
          letter-spacing: 0.05em;
        }

        .admin-cal-section { }
        .admin-slots-section { }

        .select-hint {
          color: var(--text-muted);
          font-size: 0.85rem;
          text-align: center;
          padding: 16px;
        }
      `}</style>
    </div>
  )
}
