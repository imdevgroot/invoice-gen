'use client'
import { useState, useEffect } from 'react'

const emptyItem = () => ({ id: Date.now() + Math.random(), desc: '', qty: 1, rate: 0 })
const STORAGE_KEY = 'invoicegen_draft'

const PAYMENT_TERMS = [
  { label: 'Select terms...', value: '' },
  { label: 'Due on Receipt', value: 'Payment is due upon receipt of this invoice.' },
  { label: 'Net 7', value: 'Payment is due within 7 days of invoice date.' },
  { label: 'Net 15', value: 'Payment is due within 15 days of invoice date.' },
  { label: 'Net 30', value: 'Payment is due within 30 days of invoice date.' },
  { label: 'Net 60', value: 'Payment is due within 60 days of invoice date.' },
  { label: '50% Upfront', value: '50% deposit required upfront. Remaining balance due upon project completion.' },
]

const CURRENCIES = { USD: '$', EUR: 'â‚¬', GBP: 'Â£', CAD: 'CA$', AUD: 'A$' }

const THEMES = {
  blue:   { label: 'Blue',   accent: '#2563eb', border: '#1e3a8a', bg: '#eff6ff' },
  teal:   { label: 'Teal',   accent: '#0d9488', border: '#134e4a', bg: '#f0fdfa' },
  purple: { label: 'Purple', accent: '#7c3aed', border: '#4c1d95', bg: '#f5f3ff' },
  slate:  { label: 'Slate',  accent: '#475569', border: '#1e293b', bg: '#f8fafc' },
}

export default function InvoiceGenerator() {
  const [from, setFrom] = useState({ name: '', email: '', address: '' })
  const [to, setTo] = useState({ name: '', email: '', address: '' })
  const [invoiceNum, setInvoiceNum] = useState('INV-001')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [dueDate, setDueDate] = useState('')
  const [items, setItems] = useState([emptyItem()])
  const [notes, setNotes] = useState('')
  const [taxRate, setTaxRate] = useState(0)
  const [currency, setCurrency] = useState('USD')
  const [discountType, setDiscountType] = useState('percent')
  const [discountValue, setDiscountValue] = useState(0)
  const [isPaid, setIsPaid] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [theme, setTheme] = useState('blue')

  const sym = CURRENCIES[currency] || '$'

  useEffect(() => {
    setMounted(true)
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const d = JSON.parse(saved)
        if (d.from) setFrom(d.from)
        if (d.to) setTo(d.to)
        if (d.invoiceNum) setInvoiceNum(d.invoiceNum)
        if (d.date) setDate(d.date)
        if (d.dueDate !== undefined) setDueDate(d.dueDate)
        if (d.items?.length) setItems(d.items)
        if (d.notes !== undefined) setNotes(d.notes)
        if (d.taxRate !== undefined) setTaxRate(d.taxRate)
        if (d.currency) setCurrency(d.currency)
        if (d.discountType) setDiscountType(d.discountType)
        if (d.discountValue !== undefined) setDiscountValue(d.discountValue)
      }
    } catch (_) {}
  }, [])

  useEffect(() => {
    if (!mounted) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        from, to, invoiceNum, date, dueDate, items, notes, taxRate, currency, discountType, discountValue
      }))
    } catch (_) {}
  }, [from, to, invoiceNum, date, dueDate, items, notes, taxRate, currency, discountType, discountValue, mounted])

  const activeTheme = THEMES[theme] || THEMES.blue

  const subtotal = items.reduce((s, i) => s + i.qty * i.rate, 0)
  const discountAmount = discountType === 'percent'
    ? subtotal * (discountValue / 100)
    : Math.min(discountValue, subtotal)
  const discountedSubtotal = subtotal - discountAmount
  const tax = discountedSubtotal * (taxRate / 100)
  const total = discountedSubtotal + tax

  const addItem = () => setItems([...items, emptyItem()])
  const removeItem = (id) => setItems(items.filter(i => i.id !== id))
  const updateItem = (id, field, val) =>
    setItems(items.map(i => i.id === id
      ? { ...i, [field]: (field === 'qty' || field === 'rate') ? (parseFloat(val) || 0) : val }
      : i))

  const fmt = (n) => `${sym}${n.toFixed(2)}`

  const clearDraft = () => {
    if (!confirm('Clear this invoice and start fresh?')) return
    localStorage.removeItem(STORAGE_KEY)
    setFrom({ name: '', email: '', address: '' })
    setTo({ name: '', email: '', address: '' })
    setInvoiceNum('INV-001')
    setDate(new Date().toISOString().split('T')[0])
    setDueDate('')
    setItems([emptyItem()])
    setNotes('')
    setTaxRate(0)
    setCurrency('USD')
    setDiscountType('percent')
    setDiscountValue(0)
    setIsPaid(false)
  }

  const applyPaymentTerms = (val) => {
    if (!val) return
    setNotes(prev => prev ? `${prev}\n\n${val}` : val)
  }

  // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ RENDER â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>

      {/* â”€â”€ Header â”€â”€ */}
      <header className="no-print animate-slide-down" style={{
        background: 'var(--bg2)',
        borderBottom: '1px solid var(--border)',
        padding: '14px 24px',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 22 }}>âš¡</span>
            <h1 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)', margin: 0 }}>Invoice Generator</h1>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>
            Free Â· No signup Â· Auto-saved locally Â· Print or export as PDF
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button onClick={clearDraft} style={btnGhost}>ðŸ—‘ Clear</button>
          <button
            onClick={() => setIsPaid(!isPaid)}
            style={isPaid ? btnGreen : btnGhostGreen}
          >
            {isPaid ? 'âœ… Paid' : 'ðŸ’° Mark Paid'}
          </button>
          <button onClick={() => window.print()} style={btnBlue}>
            ðŸ–¨ï¸ Print / Save PDF
          </button>
        </div>
      </header>

      {/* â”€â”€ Auto-save strip â”€â”€ */}
      <div className="no-print animate-fade-in" style={{
        background: '#0d1f0d',
        borderBottom: '1px solid #1a3a1a',
        padding: '6px 24px',
        fontSize: 12,
        color: '#4ade80',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}>
        <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#22c55e', display: 'inline-block', boxShadow: '0 0 6px #22c55e' }} />
        Auto-saved â€” your invoice persists in your browser
      </div>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* â”€â”€ Settings bar â”€â”€ */}
        <div className="no-print animate-fade-up" style={{
          background: 'var(--bg2)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          padding: '16px 20px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 20,
          alignItems: 'center',
        }}>
          <SettingGroup label="Currency">
            <select value={currency} onChange={e => setCurrency(e.target.value)} className="dark-select">
              {Object.keys(CURRENCIES).map(c => <option key={c}>{c}</option>)}
            </select>
          </SettingGroup>
          <SettingGroup label="Tax Rate (%)">
            <input type="number" value={taxRate}
              onChange={e => setTaxRate(parseFloat(e.target.value) || 0)}
              className="dark-input" style={{ width: 72 }} min="0" max="100" step="0.5" />
          </SettingGroup>
          <SettingGroup label="Discount">
            <select value={discountType} onChange={e => setDiscountType(e.target.value)} className="dark-select" style={{ marginRight: 6 }}>
              <option value="percent">%</option>
              <option value="fixed">{sym} Fixed</option>
            </select>
            <input type="number" value={discountValue}
              onChange={e => setDiscountValue(parseFloat(e.target.value) || 0)}
              className="dark-input" style={{ width: 72 }} min="0" step="0.5" />
          </SettingGroup>
          <SettingGroup label="Payment Terms">
            <select onChange={e => applyPaymentTerms(e.target.value)} defaultValue="" className="dark-select">
              {PAYMENT_TERMS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </SettingGroup>
          <SettingGroup label="Color Theme">
            <div style={{ display: 'flex', gap: 6 }}>
              {Object.entries(THEMES).map(([key, t]) => (
                <button
                  key={key}
                  onClick={() => setTheme(key)}
                  title={t.label}
                  style={{
                    width: 22, height: 22, borderRadius: '50%',
                    background: t.accent,
                    border: theme === key ? '2px solid #fff' : '2px solid transparent',
                    outline: theme === key ? `2px solid ${t.accent}` : 'none',
                    outlineOffset: 1,
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                />
              ))}
            </div>
          </SettingGroup>
        </div>

        {/* â”€â”€ Invoice document (stays white for print) â”€â”€ */}
        <div id="invoice" className="animate-fade-up" style={{
          background: '#fff',
          borderRadius: 14,
          border: '1px solid #e5e7eb',
          boxShadow: '0 4px 24px rgba(0,0,0,0.35)',
          padding: 40,
          position: 'relative',
          overflow: 'hidden',
          color: '#111',
        }}>

          {/* PAID stamp */}
          {isPaid && (
            <div style={{
              position: 'absolute', inset: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              pointerEvents: 'none', zIndex: 10,
              transform: 'rotate(-25deg)',
            }}>
              <div style={{
                border: '6px solid #16a34a',
                borderRadius: 16,
                padding: '8px 28px',
                opacity: 0.18,
              }}>
                <span style={{ color: '#16a34a', fontWeight: 900, fontSize: 72, letterSpacing: 8 }}>PAID</span>
              </div>
            </div>
          )}

          {/* Invoice header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 36, flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div style={{ fontSize: 28, fontWeight: 900, color: activeTheme.accent, letterSpacing: -0.5 }}>INVOICE</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }} className="no-print">
                <span style={{ color: '#9ca3af', fontSize: 13 }}>#</span>
                <input value={invoiceNum} onChange={e => setInvoiceNum(e.target.value)}
                  style={{ border: 'none', borderBottom: '1.5px solid #d1d5db', fontSize: 13, fontFamily: 'monospace', width: 110, outline: 'none', color: '#374151', paddingBottom: 2 }} />
              </div>
              <div className="print-only" style={{ fontFamily: 'monospace', fontSize: 13, marginTop: 4, color: '#374151' }}>#{invoiceNum}</div>
            </div>
            <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <DateRow label="Date" value={date} onChange={e => setDate(e.target.value)} />
              <DateRow label="Due" value={dueDate} onChange={e => setDueDate(e.target.value)} />
            </div>
          </div>

          {/* From / To */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 32, marginBottom: 36 }}>
            {[{ label: 'From', state: from, set: setFrom }, { label: 'Bill To', state: to, set: setTo }].map(({ label, state, set }) => (
              <div key={label}>
                <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 2, color: '#9ca3af', textTransform: 'uppercase', marginBottom: 10 }}>{label}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {['name', 'email'].map(field => (
                    <input key={field} value={state[field]} onChange={e => set({ ...state, [field]: e.target.value })}
                      placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                      className="no-print"
                      style={{ fontSize: 13, border: 'none', borderBottom: '1px solid #e5e7eb', outline: 'none', padding: '3px 2px', width: '100%', color: '#111', transition: 'border-color 0.15s' }}
                      onFocus={e => e.target.style.borderBottomColor = '#3b82f6'}
                      onBlur={e => e.target.style.borderBottomColor = '#e5e7eb'}
                    />
                  ))}
                  <textarea value={state.address} onChange={e => set({ ...state, address: e.target.value })}
                    placeholder="Address" rows={2} className="no-print"
                    style={{ fontSize: 13, border: 'none', borderBottom: '1px solid #e5e7eb', outline: 'none', padding: '3px 2px', width: '100%', resize: 'none', color: '#111', fontFamily: 'inherit' }}
                  />
                  <div className="print-only" style={{ fontSize: 13, color: '#111', lineHeight: 1.6 }}>
                    {state.name && <div style={{ fontWeight: 600 }}>{state.name}</div>}
                    {state.email && <div>{state.email}</div>}
                    {state.address && <div style={{ whiteSpace: 'pre-line' }}>{state.address}</div>}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Items table */}
          <div style={{ marginBottom: 24 }}>
            <table style={{ width: '100%', fontSize: 13, borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${activeTheme.border}` }}>
                  {['Description', 'Qty', 'Rate', 'Amount', ''].map((h, i) => (
                    <th key={i} className={i === 4 ? 'no-print' : ''} style={{
                      padding: '8px 6px', textAlign: i === 0 ? 'left' : i === 4 ? 'center' : 'right',
                      color: '#2563eb', fontWeight: 700, fontSize: 11, letterSpacing: 0.5, textTransform: 'uppercase',
                      width: i === 1 ? 60 : i === 2 ? 100 : i === 3 ? 100 : i === 4 ? 32 : 'auto',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #f3f4f6', animation: `fadeIn 0.2s ease ${idx * 0.04}s both` }}>
                    <td style={{ padding: '10px 6px' }}>
                      <input value={item.desc} onChange={e => updateItem(item.id, 'desc', e.target.value)}
                        placeholder="Item description" className="no-print"
                        style={{ width: '100%', border: 'none', outline: 'none', fontSize: 13, color: '#111', background: 'transparent' }} />
                      <span className="print-only">{item.desc}</span>
                    </td>
                    <td style={{ padding: '10px 6px', textAlign: 'center' }}>
                      <input type="number" value={item.qty} onChange={e => updateItem(item.id, 'qty', e.target.value)}
                        min="1" className="no-print"
                        style={{ width: 52, textAlign: 'center', border: 'none', borderBottom: '1px solid #e5e7eb', outline: 'none', fontSize: 13, color: '#111', background: 'transparent' }} />
                      <span className="print-only">{item.qty}</span>
                    </td>
                    <td style={{ padding: '10px 6px', textAlign: 'right' }}>
                      <input type="number" value={item.rate} onChange={e => updateItem(item.id, 'rate', e.target.value)}
                        min="0" step="0.01" className="no-print"
                        style={{ width: 88, textAlign: 'right', border: 'none', borderBottom: '1px solid #e5e7eb', outline: 'none', fontSize: 13, color: '#111', background: 'transparent' }} />
                      <span className="print-only">{fmt(item.rate)}</span>
                    </td>
                    <td style={{ padding: '10px 6px', textAlign: 'right', fontWeight: 600, color: '#111' }}>{fmt(item.qty * item.rate)}</td>
                    <td style={{ padding: '10px 6px', textAlign: 'center' }} className="no-print">
                      <button onClick={() => removeItem(item.id)}
                        style={{ border: 'none', background: 'none', color: '#d1d5db', fontSize: 18, cursor: 'pointer', lineHeight: 1, transition: 'color 0.15s' }}
                        onMouseEnter={e => e.target.style.color = '#ef4444'}
                        onMouseLeave={e => e.target.style.color = '#d1d5db'}>Ã—</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button onClick={addItem} className="no-print" style={{
              marginTop: 10, fontSize: 13, color: activeTheme.accent, background: "none", border: 'none',
              cursor: 'pointer', fontWeight: 600, padding: '4px 0', transition: 'opacity 0.15s',
            }}
              onMouseEnter={e => e.target.style.opacity = '0.7'}
              onMouseLeave={e => e.target.style.opacity = '1'}>
              + Add Line Item
            </button>
          </div>

          {/* Totals */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 28 }}>
            <div style={{ width: 280, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
              <TotalRow label="Subtotal" value={fmt(subtotal)} />
              {discountValue > 0 && (
                <TotalRow label={`Discount ${discountType === 'percent' ? `(${discountValue}%)` : '(Fixed)'}`}
                  value={`âˆ’${fmt(discountAmount)}`} color="#16a34a" />
              )}
              {taxRate > 0 && <TotalRow label={`Tax (${taxRate}%)`} value={fmt(tax)} />}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 17, borderTop: '2px solid #111', paddingTop: 10, color: '#111' }}>
                <span>Total</span><span style={{ color: '#2563eb' }}>{fmt(total)}</span>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 2, color: '#9ca3af', textTransform: 'uppercase', marginBottom: 8 }}>
              Notes / Payment Terms
            </div>
            <textarea value={notes} onChange={e => setNotes(e.target.value)}
              placeholder="Payment terms, bank details, thank you note..." rows={3} className="no-print"
              style={{ width: '100%', fontSize: 13, border: '1px solid #e5e7eb', borderRadius: 8, padding: '10px 12px', outline: 'none', resize: 'none', color: '#374151', fontFamily: 'inherit', transition: 'border-color 0.15s' }}
              onFocus={e => e.target.style.borderColor = '#3b82f6'}
              onBlur={e => e.target.style.borderColor = '#e5e7eb'}
            />
            {notes && <div className="print-only" style={{ fontSize: 13, color: '#374151', whiteSpace: 'pre-line', lineHeight: 1.6 }}>{notes}</div>}
          </div>

          {/* Paid stamp footer */}
          {isPaid && (
            <div style={{ marginTop: 20, display: 'flex', justifyContent: 'center' }}>
              <span style={{ border: '4px solid #16a34a', borderRadius: 12, padding: '4px 20px', color: '#16a34a', fontWeight: 900, fontSize: 22, letterSpacing: 6, opacity: 0.6, transform: 'rotate(-4deg)', display: 'inline-block' }}>
                PAID
              </span>
            </div>
          )}

          {/* Footer */}
          <div style={{ marginTop: 32, paddingTop: 16, borderTop: '1px solid #f3f4f6', textAlign: 'center', fontSize: 11, color: '#d1d5db' }}>
            Generated with Invoice Generator â€” free tool for freelancers &amp; agencies
          </div>
        </div>

      </div>
    </div>
  )
}

// â”€â”€ Sub-components â”€â”€

function SettingGroup({ label, children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)', whiteSpace: 'nowrap' }}>{label}</label>
      {children}
    </div>
  )
}

function DateRow({ label, value, onChange }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'flex-end' }}>
      <span style={{ fontSize: 11, color: '#9ca3af' }} className="no-print">{label}</span>
      <input type="date" value={value} onChange={onChange} className="no-print"
        style={{ fontSize: 12, border: '1px solid #e5e7eb', borderRadius: 6, padding: '4px 8px', color: '#374151', outline: 'none', background: '#fff' }} />
      {value && <span className="print-only" style={{ fontSize: 12, color: '#374151' }}>{label}: {value}</span>}
    </div>
  )
}

function TotalRow({ label, value, color = '#374151' }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', color }}>
      <span>{label}</span><span>{value}</span>
    </div>
  )
}

// â”€â”€ Button styles â”€â”€
const base = {
  border: 'none', borderRadius: 8, padding: '8px 14px', fontSize: 13,
  fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s', whiteSpace: 'nowrap',
}
const btnGhost = { ...base, background: 'var(--bg3)', color: 'var(--text2)', border: '1px solid var(--border2)' }
const btnGhostGreen = { ...base, background: 'transparent', color: '#4ade80', border: '1px solid #166534' }
const btnGreen = { ...base, background: '#16a34a', color: '#fff' }
const btnBlue = { ...base, background: 'var(--accent)', color: '#fff', fontWeight: 700 }

