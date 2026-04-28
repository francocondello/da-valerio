// components/Calendar.jsx
// Calendario mensile navigabile con evidenziazione domeniche, giorni bloccati e oggi
import React, { useState, useEffect } from 'react'
import { fetchBlockedDaysInMonth, formatDateKey } from '../lib/supabase.js'

const MONTHS_IT = [
  'Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno',
  'Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre'
]
const DAYS_IT = ['Lu','Ma','Me','Gi','Ve','Sa','Do']

export default function Calendar({ selectedDate, onSelectDate, isAdmin }) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())
  const [blockedDays, setBlockedDays] = useState([]) // date YYYY-MM-DD intere bloccate
  const [loading, setLoading] = useState(false)

  // Carica giorni bloccati ogni volta che cambia il mese visualizzato
  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetchBlockedDaysInMonth(viewYear, viewMonth)
      .then(days => { if (!cancelled) setBlockedDays(days) })
      .catch(err => console.error('Errore blocchi mese:', err))
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [viewYear, viewMonth])

  // Naviga al mese precedente
  function prevMonth() {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11) }
    else setViewMonth(m => m - 1)
  }

  // Naviga al mese successivo
  function nextMonth() {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0) }
    else setViewMonth(m => m + 1)
  }

  // Costruisce l'array di celle del calendario (con padding iniziale)
  function buildCalendarGrid() {
    const firstDay = new Date(viewYear, viewMonth, 1)
    // Lunedì = 0, domenica = 6
    let startDow = firstDay.getDay() - 1
    if (startDow < 0) startDow = 6

    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
    const cells = []

    // Padding celle vuote
    for (let i = 0; i < startDow; i++) cells.push(null)

    // Giorni del mese
    for (let d = 1; d <= daysInMonth; d++) cells.push(d)

    return cells
  }

  function getDayState(day) {
    if (!day) return 'empty'

    const date = new Date(viewYear, viewMonth, day)
    date.setHours(0, 0, 0, 0)
    const dateKey = formatDateKey(date)

    // Domenica (0)
    if (date.getDay() === 0) return 'sunday'

    // Passato (non oggi)
    if (date < today) return 'past'

    // Bloccato dall'admin (intera giornata)
    if (blockedDays.includes(dateKey)) return 'blocked'

    // Oggi
    if (date.getTime() === today.getTime()) return 'today'

    return 'available'
  }

  function isSelected(day) {
    if (!day || !selectedDate) return false
    const d = new Date(viewYear, viewMonth, day)
    return formatDateKey(d) === formatDateKey(selectedDate)
  }

  function handleDayClick(day) {
    const state = getDayState(day)
    if (!day || state === 'empty' || state === 'sunday' || state === 'past') return
    if (state === 'blocked' && !isAdmin) return // admin può comunque cliccare per sbloccare

    const date = new Date(viewYear, viewMonth, day)
    date.setHours(0, 0, 0, 0)
    onSelectDate(date)
  }

  const grid = buildCalendarGrid()
  const canGoPrev = !(viewYear === today.getFullYear() && viewMonth === today.getMonth())

  return (
    <div className="calendar-wrapper card">
      {/* Header navigazione mese */}
      <div className="cal-nav">
        <button
          className="btn btn-ghost btn-sm cal-nav-btn"
          onClick={prevMonth}
          disabled={!canGoPrev}
          aria-label="Mese precedente"
        >
          ←
        </button>
        <span className="cal-month-label">
          {MONTHS_IT[viewMonth]} {viewYear}
          {loading && <span className="spinner" style={{width:12,height:12,marginLeft:8}} />}
        </span>
        <button
          className="btn btn-ghost btn-sm cal-nav-btn"
          onClick={nextMonth}
          aria-label="Mese successivo"
        >
          →
        </button>
      </div>

      {/* Intestazione giorni */}
      <div className="cal-grid cal-header">
        {DAYS_IT.map(d => (
          <div key={d} className={`cal-day-header ${d === 'Do' ? 'sunday-header' : ''}`}>
            {d}
          </div>
        ))}
      </div>

      {/* Griglia giorni */}
      <div className="cal-grid cal-body">
        {grid.map((day, idx) => {
          const state = getDayState(day)
          const selected = isSelected(day)
          return (
            <button
              key={idx}
              className={`cal-day cal-day--${state} ${selected ? 'cal-day--selected' : ''}`}
              onClick={() => handleDayClick(day)}
              disabled={!day || state === 'sunday' || state === 'past' || (state === 'blocked' && !isAdmin)}
              aria-label={day ? `${day} ${MONTHS_IT[viewMonth]}` : undefined}
            >
              {day && (
                <>
                  <span className="cal-day-num">{day}</span>
                  {state === 'blocked' && <span className="cal-lock">🔒</span>}
                </>
              )}
            </button>
          )
        })}
      </div>

      {/* Legenda */}
      <div className="cal-legend">
        <span className="legend-item"><span className="legend-dot available" />Disponibile</span>
        <span className="legend-item"><span className="legend-dot blocked" />Chiuso</span>
        <span className="legend-item"><span className="legend-dot sunday" />Domenica</span>
      </div>

      <style>{`
        .calendar-wrapper {
          max-width: 420px;
          margin: 0 auto;
        }

        .cal-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
        }

        .cal-nav-btn {
          font-size: 1.1rem;
          padding: 6px 14px;
        }

        .cal-month-label {
          font-family: var(--font-display);
          font-size: 1.1rem;
          color: var(--gold-light);
          font-weight: 600;
          letter-spacing: 0.03em;
          display: flex;
          align-items: center;
        }

        .cal-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 4px;
        }

        .cal-day-header {
          text-align: center;
          font-size: 0.7rem;
          font-weight: 600;
          color: var(--text-muted);
          letter-spacing: 0.1em;
          text-transform: uppercase;
          padding: 4px 0 10px;
        }
        .sunday-header { color: rgba(192,57,43,0.5); }

        .cal-body { margin-top: 4px; }

        .cal-day {
          aspect-ratio: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius);
          border: 1px solid transparent;
          background: transparent;
          cursor: pointer;
          position: relative;
          transition: background 0.15s, border-color 0.15s, transform 0.1s;
          min-width: 0;
          padding: 0;
          color: inherit;
          font-family: var(--font-body);
        }

        .cal-day-num {
          font-size: 0.9rem;
          font-weight: 500;
          line-height: 1;
        }

        .cal-lock {
          font-size: 0.5rem;
          position: absolute;
          bottom: 3px;
          right: 3px;
          opacity: 0.7;
        }

        /* States */
        .cal-day--available {
          color: var(--text-primary);
        }
        .cal-day--available:hover:not(:disabled) {
          background: var(--gold-glow);
          border-color: var(--gold-dim);
          transform: scale(1.05);
        }

        .cal-day--today {
          color: var(--gold-light);
          border-color: var(--gold-dim);
          background: rgba(201,168,76,0.08);
        }
        .cal-day--today:hover:not(:disabled) {
          background: var(--gold-glow);
          border-color: var(--gold);
          transform: scale(1.05);
        }

        .cal-day--selected {
          background: var(--gold) !important;
          border-color: var(--gold) !important;
          color: #0e0e0e !important;
          font-weight: 700;
          transform: scale(1.08);
          box-shadow: 0 0 12px rgba(201,168,76,0.4);
        }

        .cal-day--past, .cal-day--sunday {
          color: var(--text-muted);
          opacity: 0.4;
          cursor: default;
        }

        .cal-day--blocked {
          color: var(--text-muted);
          background: rgba(255,255,255,0.02);
          opacity: 0.5;
          cursor: default;
        }
        .cal-day--blocked.cal-day--selected,
        .cal-day--blocked:hover:not(:disabled) {
          /* admin può selezionare giorni bloccati */
          opacity: 1;
          background: rgba(201,168,76,0.15) !important;
          border-color: var(--gold-dim) !important;
          cursor: pointer;
        }

        .cal-day--empty {
          pointer-events: none;
          cursor: default;
        }

        /* Legenda */
        .cal-legend {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          margin-top: 16px;
          padding-top: 12px;
          border-top: 1px solid var(--border-subtle);
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 0.72rem;
          color: var(--text-muted);
        }

        .legend-dot {
          width: 8px; height: 8px;
          border-radius: 50%;
        }
        .legend-dot.available { background: var(--gold-dim); }
        .legend-dot.blocked { background: var(--text-muted); opacity: 0.4; }
        .legend-dot.sunday { background: rgba(192,57,43,0.4); }
      `}</style>
    </div>
  )
}
