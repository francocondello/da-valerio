// App.jsx — Componente principale
// Gestisce il routing tra vista cliente, admin login e pannello admin
import React, { useState, useEffect, useCallback } from 'react'
import Header from './components/Header.jsx'
import Calendar from './components/Calendar.jsx'
import TimeSlots from './components/TimeSlots.jsx'
import BookingForm from './components/BookingForm.jsx'
import BookingCancel from './components/BookingCancel.jsx'
import AdminLogin from './components/AdminLogin.jsx'
import AdminPanel from './components/AdminPanel.jsx'

// ─── Toast notification ────────────────────────────────────────────────────────
function Toast({ message, type, show }) {
  return (
    <div className={`toast ${type} ${show ? 'show' : ''}`}>
      {type === 'success' ? '✓' : '⚠'} {message}
    </div>
  )
}

// ─── Schermata di conferma prenotazione ───────────────────────────────────────
function BookingConfirm({ booking, onClose }) {
  return (
    <div className="confirm-screen card fade-in">
      <div className="confirm-check">✓</div>
      <h2 className="confirm-title">Prenotazione confermata!</h2>
      <p className="confirm-desc">
        A presto da Valerio, <strong>{booking.name}</strong>!
      </p>

      <div className="confirm-details">
        <div className="cd-row">
          <span className="cd-key">📅 Data</span>
          <span className="cd-val capitalize">{booking.date}</span>
        </div>
        <div className="cd-row">
          <span className="cd-key">🕐 Orario</span>
          <span className="cd-val">{booking.slot}</span>
        </div>
      </div>

      <div className="confirm-code-block">
        <p className="code-label">Il tuo codice prenotazione</p>
        <div className="code-value">{booking.code}</div>
        <p className="code-hint">Conserva questo codice per annullare la prenotazione.</p>
      </div>

      <button className="btn btn-primary btn-full" onClick={onClose} style={{marginTop:8}}>
        Chiudi
      </button>

      <style>{`
        .confirm-screen {
          max-width: 380px;
          margin: 0 auto;
          text-align: center;
        }

        .confirm-check {
          width: 60px; height: 60px;
          border-radius: 50%;
          background: rgba(46,204,113,0.15);
          border: 2px solid rgba(46,204,113,0.4);
          color: #2ecc71;
          font-size: 1.6rem;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 16px;
        }

        .confirm-title {
          font-family: var(--font-display);
          font-size: 1.5rem;
          color: var(--text-primary);
          margin-bottom: 6px;
        }

        .confirm-desc {
          color: var(--text-secondary);
          font-size: 0.9rem;
          margin-bottom: 20px;
        }

        .confirm-details {
          background: var(--bg-elevated);
          border-radius: var(--radius);
          padding: 14px;
          margin-bottom: 20px;
          text-align: left;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .cd-row { display: flex; justify-content: space-between; gap: 10px; }
        .cd-key { font-size: 0.85rem; color: var(--text-secondary); }
        .cd-val { font-size: 0.85rem; color: var(--text-primary); font-weight: 500; }
        .capitalize { text-transform: capitalize; }

        .confirm-code-block {
          background: rgba(201,168,76,0.08);
          border: 1px solid rgba(201,168,76,0.2);
          border-radius: var(--radius);
          padding: 16px;
          margin-bottom: 16px;
        }

        .code-label {
          font-size: 0.72rem;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: var(--gold-dim);
          margin-bottom: 8px;
        }

        .code-value {
          font-size: 1.8rem;
          font-weight: 700;
          letter-spacing: 0.25em;
          color: var(--gold-light);
          font-family: monospace;
          margin-bottom: 6px;
        }

        .code-hint {
          font-size: 0.75rem;
          color: var(--text-muted);
        }
      `}</style>
    </div>
  )
}

// ─── App principale ────────────────────────────────────────────────────────────
export default function App() {
  // Stato navigazione
  const [view, setView] = useState('client') // 'client' | 'admin'
  const [showAdminLogin, setShowAdminLogin] = useState(false)
  const [showCancelModal, setShowCancelModal] = useState(false)

  // Stato prenotazione cliente
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [bookingStep, setBookingStep] = useState('browse') // 'browse' | 'form' | 'confirm'
  const [confirmedBooking, setConfirmedBooking] = useState(null)

  // Toast
  const [toast, setToast] = useState({ message: '', type: 'success', show: false })
  const toastTimer = React.useRef(null)

  // Controlla se admin già autenticato (sessionStorage)
  useEffect(() => {
    if (sessionStorage.getItem('valerio_admin') === '1') {
      setView('admin')
    }
  }, [])

  function showToast(message, type = 'success') {
    clearTimeout(toastTimer.current)
    setToast({ message, type, show: true })
    toastTimer.current = setTimeout(() => {
      setToast(t => ({ ...t, show: false }))
    }, 3500)
  }

  function handleSelectDate(date) {
    setSelectedDate(date)
    setSelectedSlot(null)
    setBookingStep('browse')
  }

  function handleSelectSlot(slot) {
    setSelectedSlot(slot)
    setBookingStep('form')
  }

  function handleBookingSuccess(booking) {
    setConfirmedBooking(booking)
    setBookingStep('confirm')
    showToast(`Prenotazione confermata! Codice: ${booking.code}`, 'success')
  }

  function handleCancelForm() {
    setBookingStep('browse')
    setSelectedSlot(null)
  }

  function handleCloseConfirm() {
    setBookingStep('browse')
    setSelectedDate(null)
    setSelectedSlot(null)
    setConfirmedBooking(null)
  }

  function handleAdminSuccess() {
    setShowAdminLogin(false)
    setView('admin')
  }

  function handleExitAdmin() {
    sessionStorage.removeItem('valerio_admin')
    setView('client')
    showToast('Uscito dalla modalità admin', 'success')
  }

  return (
    <div className="app">
      <Header isAdmin={view === 'admin'} onExitAdmin={handleExitAdmin} />

      <main className="main-content">
        {/* ── VISTA CLIENTE ──────────────────────────────────── */}
        {view === 'client' && (
          <div className="client-view">
            {bookingStep === 'confirm' && confirmedBooking ? (
              <BookingConfirm booking={confirmedBooking} onClose={handleCloseConfirm} />
            ) : bookingStep === 'form' ? (
              <BookingForm
                selectedDate={selectedDate}
                selectedSlot={selectedSlot}
                onSuccess={handleBookingSuccess}
                onCancel={handleCancelForm}
              />
            ) : (
              <>
                {/* Calendario */}
                <section className="section">
                  <div className="section-intro">
                    <p className="section-hint">Scegli il giorno per il tuo appuntamento</p>
                  </div>
                  <Calendar
                    selectedDate={selectedDate}
                    onSelectDate={handleSelectDate}
                    isAdmin={false}
                  />
                </section>

                {/* Slot orari */}
                {selectedDate && (
                  <section className="section fade-in">
                    <div className="section-intro">
                      <p className="section-hint">Scegli l'orario</p>
                    </div>
                    <TimeSlots
                      selectedDate={selectedDate}
                      selectedSlot={selectedSlot}
                      onSelectSlot={handleSelectSlot}
                      isAdmin={false}
                    />
                  </section>
                )}
              </>
            )}
          </div>
        )}

        {/* ── VISTA ADMIN ────────────────────────────────────── */}
        {view === 'admin' && (
          <div className="admin-view fade-in">
            <AdminPanel />
          </div>
        )}
      </main>

      {/* ── FOOTER ─────────────────────────────────────────── */}
      <footer className="footer">
        {view === 'client' && bookingStep === 'browse' && (
          <button
            className="btn btn-ghost btn-sm cancel-link"
            onClick={() => setShowCancelModal(true)}
          >
            Annulla una prenotazione
          </button>
        )}
        {view === 'client' && (
          <button
            className="btn btn-ghost btn-sm admin-link"
            onClick={() => setShowAdminLogin(true)}
          >
            Area Valerio
          </button>
        )}
      </footer>

      {/* ── MODALI ─────────────────────────────────────────── */}
      {showAdminLogin && (
        <AdminLogin
          onSuccess={handleAdminSuccess}
          onCancel={() => setShowAdminLogin(false)}
        />
      )}

      {showCancelModal && (
        <BookingCancel onClose={() => setShowCancelModal(false)} />
      )}

      {/* ── TOAST ──────────────────────────────────────────── */}
      <Toast message={toast.message} type={toast.type} show={toast.show} />

      <style>{`
        .app {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        .main-content {
          flex: 1;
          padding: 0 16px 40px;
          max-width: 500px;
          margin: 0 auto;
          width: 100%;
        }

        .client-view, .admin-view {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .section {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .section-intro {
          text-align: center;
        }

        .section-hint {
          font-size: 0.75rem;
          color: var(--text-muted);
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }

        .footer {
          padding: 16px;
          display: flex;
          justify-content: center;
          gap: 16px;
          border-top: 1px solid var(--border-subtle);
          flex-wrap: wrap;
        }

        .cancel-link, .admin-link {
          font-size: 0.78rem;
          color: var(--text-muted);
          opacity: 0.6;
          transition: opacity 0.2s;
        }

        .cancel-link:hover, .admin-link:hover {
          opacity: 1;
          color: var(--text-secondary);
        }
      `}</style>
    </div>
  )
}
