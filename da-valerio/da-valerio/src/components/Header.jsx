// components/Header.jsx
import React from 'react'

export default function Header({ isAdmin, onExitAdmin }) {
  return (
    <header className="header">
      <div className="header-inner">
        {/* Decorative scissors icon */}
        <div className="header-ornament">
          <span className="scissors">✂</span>
          <div className="ornament-line" />
          <span className="scissors mirror">✂</span>
        </div>

        <div className="header-title-block">
          <h1 className="header-title">Da Valerio</h1>
          <p className="header-subtitle">
            {isAdmin
              ? '— Pannello Amministratore —'
              : 'Barbiere · Prenota il tuo appuntamento'}
          </p>
        </div>

        <div className="header-ornament">
          <div className="ornament-line" />
        </div>
      </div>

      {isAdmin && (
        <div className="admin-badge-bar">
          <span className="admin-badge">🔐 Modalità Admin attiva</span>
          <button className="btn btn-ghost btn-sm" onClick={onExitAdmin}>
            Esci
          </button>
        </div>
      )}

      <style>{`
        .header {
          text-align: center;
          padding: 40px 20px 28px;
          position: relative;
        }

        .header-inner {
          max-width: 500px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }

        .header-ornament {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
        }

        .ornament-line {
          flex: 1;
          height: 1px;
          background: linear-gradient(to right, transparent, var(--gold-dim), transparent);
        }

        .scissors {
          color: var(--gold-dim);
          font-size: 1rem;
          display: inline-block;
          transform: rotate(-30deg);
        }

        .scissors.mirror {
          transform: rotate(150deg);
        }

        .header-title-block {
          padding: 0 8px;
        }

        .header-title {
          font-family: var(--font-display);
          font-size: clamp(2.8rem, 8vw, 4.2rem);
          font-weight: 700;
          color: var(--text-primary);
          letter-spacing: 0.02em;
          line-height: 1;
          /* Gold text gradient */
          background: linear-gradient(135deg, #e8d48a 0%, #c9a84c 40%, #a07830 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          text-shadow: none;
        }

        .header-subtitle {
          font-family: var(--font-body);
          font-size: 0.85rem;
          font-weight: 300;
          color: var(--text-secondary);
          letter-spacing: 0.18em;
          text-transform: uppercase;
          margin-top: 6px;
        }

        .admin-badge-bar {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 12px;
          padding: 8px 16px;
          background: rgba(201,168,76,0.08);
          border: 1px solid rgba(201,168,76,0.2);
          border-radius: 100px;
          width: fit-content;
          margin-left: auto;
          margin-right: auto;
        }

        .admin-badge {
          font-size: 0.8rem;
          color: var(--gold);
          letter-spacing: 0.05em;
        }
      `}</style>
    </header>
  )
}
