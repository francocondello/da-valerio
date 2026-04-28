// lib/supabase.js — Client Supabase condiviso
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '⚠️ Variabili Supabase mancanti nel file .env\n' +
    'Copia .env.example in .env e inserisci i tuoi valori Supabase.'
  )
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder'
)

// ─── Helper: genera tutti gli slot del giorno (27 totali) ─────────────────────
export function generateTimeSlots() {
  const slots = []

  // Mattina: 09:00 → 13:00 ogni 20 min
  for (let h = 9; h <= 13; h++) {
    for (let m = 0; m < 60; m += 20) {
      if (h === 13 && m > 0) break
      slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
    }
  }

  // Pomeriggio: 15:00 → 19:20 ogni 20 min
  for (let h = 15; h <= 19; h++) {
    for (let m = 0; m < 60; m += 20) {
      if (h === 19 && m >= 40) break
      slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
    }
  }

  return slots
}

// ─── Helper: formato data YYYY-MM-DD per Supabase ────────────────────────────
export function formatDateKey(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

// ─── Helper: tronca UUID ai primi 8 caratteri ────────────────────────────────
export function shortCode(uuid) {
  return uuid.replace(/-/g, '').slice(0, 8).toUpperCase()
}

// ─── Fetch prenotazioni per data ─────────────────────────────────────────────
export async function fetchBookingsForDate(dateStr) {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .eq('date', dateStr)
  if (error) throw error
  return data || []
}

// ─── Fetch slot bloccati per data ────────────────────────────────────────────
export async function fetchBlockedForDate(dateStr) {
  const { data, error } = await supabase
    .from('blocked_slots')
    .select('*')
    .eq('date', dateStr)
  if (error) throw error
  return data || []
}

// ─── Fetch giorni completamente bloccati nel mese ────────────────────────────
export async function fetchBlockedDaysInMonth(year, month) {
  // month: 0-based
  const from = `${year}-${String(month + 1).padStart(2, '0')}-01`
  const lastDay = new Date(year, month + 1, 0).getDate()
  const to = `${year}-${String(month + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`

  const { data, error } = await supabase
    .from('blocked_slots')
    .select('date, time_slot')
    .gte('date', from)
    .lte('date', to)
    .is('time_slot', null) // solo blocchi intera giornata

  if (error) throw error
  return (data || []).map(r => r.date)
}
