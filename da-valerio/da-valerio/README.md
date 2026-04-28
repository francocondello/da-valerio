# Da Valerio — Barbiere 💈
Sito di prenotazioni online per il barbiere **Da Valerio**.

---

## 🚀 Setup completo (prima volta)

### 1. Crea il database Supabase

1. Vai su [supabase.com](https://supabase.com) e crea un account gratuito
2. Crea un nuovo progetto (scegli una regione europea, es. `eu-west-1`)
3. Vai su **SQL Editor** e incolla ed esegui questo script:

```sql
-- Tabella prenotazioni clienti
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  surname TEXT NOT NULL,
  phone TEXT NOT NULL,
  date DATE NOT NULL,
  time_slot TIME NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabella slot bloccati dall'admin
CREATE TABLE blocked_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  time_slot TIME,        -- NULL = giorno intero bloccato
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indici per performance
CREATE INDEX idx_bookings_date_slot ON bookings(date, time_slot);
CREATE INDEX idx_blocked_date_slot ON blocked_slots(date, time_slot);

-- Abilita Row Level Security
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_slots ENABLE ROW LEVEL SECURITY;

-- Policy: clienti possono leggere e inserire prenotazioni
CREATE POLICY "public read bookings" ON bookings FOR SELECT USING (true);
CREATE POLICY "public insert bookings" ON bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "public delete bookings" ON bookings FOR DELETE USING (true);

-- Policy: tutti possono leggere i blocchi
CREATE POLICY "public read blocked" ON blocked_slots FOR SELECT USING (true);
CREATE POLICY "public insert blocked" ON blocked_slots FOR INSERT WITH CHECK (true);
CREATE POLICY "public delete blocked" ON blocked_slots FOR DELETE USING (true);
```

4. Vai su **Project Settings → API** e copia:
   - `Project URL` → sarà il tuo `VITE_SUPABASE_URL`
   - `anon public key` → sarà il tuo `VITE_SUPABASE_ANON_KEY`

---

### 2. Configura le variabili d'ambiente

Copia il file di esempio e compila i valori:

```bash
cp .env.example .env
```

Apri `.env` e inserisci i tuoi valori:

```env
VITE_SUPABASE_URL=https://abcdefgh.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_ADMIN_PIN=1234
```

> ⚠️ Cambia `VITE_ADMIN_PIN` con un PIN segreto a tua scelta (4 cifre).

---

### 3. Installa le dipendenze e avvia in locale

```bash
npm install
npm run dev
```

Il sito sarà disponibile su `http://localhost:5173`

---

### 4. Deploy su Vercel (URL pubblico per i clienti)

1. Crea un account su [vercel.com](https://vercel.com) (gratuito)
2. Installa la Vercel CLI oppure usa l'interfaccia web

**Opzione A — Interfaccia web (più semplice):**
- Carica il progetto su GitHub
- Su Vercel: "Add New Project" → importa il repo GitHub
- Vai su **Settings → Environment Variables** e aggiungi:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
  - `VITE_ADMIN_PIN`
- Clicca **Deploy**

**Opzione B — CLI:**
```bash
npm install -g vercel
vercel login
vercel --prod
```
Durante il wizard, inserisci le variabili d'ambiente quando richiesto.

Il deploy genera un URL pubblico tipo: `https://da-valerio.vercel.app`

> 📱 **Condividi questo link con i tuoi clienti!**

---

## 🔐 Accesso pannello admin

1. In fondo alla pagina clicca **"Area Valerio"**
2. Inserisci il PIN (default: `1234`, cambialo nel `.env`)
3. Hai accesso al pannello per:
   - Vedere le prenotazioni del giorno
   - Bloccare/sbloccare singoli orari
   - Bloccare/sbloccare intere giornate
   - Visualizzare i prossimi 7 giorni

---

## 🕐 Orari configurati

| Fascia | Orari |
|--------|-------|
| Mattina | 09:00 → 13:00 (ogni 20 min) |
| Pomeriggio | 15:00 → 19:20 (ogni 20 min) |
| Domenica | Sempre chiuso |

Per modificare gli orari, edita la funzione `generateTimeSlots()` in `src/lib/supabase.js`.

---

## 🔧 Aggiornare il PIN admin

1. Modifica `VITE_ADMIN_PIN` nel file `.env`
2. Su Vercel: aggiorna la variabile in **Settings → Environment Variables**
3. Fai un nuovo deploy (o attendi il prossimo deploy automatico)

---

## 📁 Struttura progetto

```
/
├── src/
│   ├── components/
│   │   ├── Header.jsx          # Intestazione "Da Valerio"
│   │   ├── Calendar.jsx        # Calendario mensile navigabile
│   │   ├── TimeSlots.jsx       # Griglia orari disponibili
│   │   ├── BookingForm.jsx     # Form prenotazione cliente
│   │   ├── BookingCancel.jsx   # Cancellazione via codice
│   │   ├── AdminLogin.jsx      # Accesso PIN admin
│   │   ├── AdminPanel.jsx      # Pannello gestione admin
│   │   └── AdminBlockSlot.jsx  # Blocco slot/giornate
│   ├── lib/
│   │   └── supabase.js         # Client Supabase + helper
│   ├── App.jsx                 # Componente principale
│   ├── main.jsx                # Entry point React
│   └── index.css               # Stili globali
├── .env.example                # Template variabili ambiente
├── vercel.json                 # Config deploy Vercel
├── vite.config.js
└── package.json
```

---

## ❓ Problemi comuni

**"Supabase not configured"** → Controlla che `.env` esista e contenga i valori corretti. Riavvia `npm run dev`.

**Slot non si aggiornano** → Verifica le policy RLS su Supabase (SQL Editor → le policy devono essere attive).

**PIN non funziona** → Assicurati che `VITE_ADMIN_PIN` in `.env` contenga solo cifre, senza spazi.

**Deploy Vercel non funziona** → Controlla che le 3 variabili d'ambiente siano impostate nel pannello Vercel prima del deploy.
