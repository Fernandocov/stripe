import { useState } from 'react'
import { PSPS } from '../mockData'
import { generateRuleFromNL } from '../aiEngine'

const CARD_TYPES  = ['visa', 'mastercard', 'amex', 'discover']
const GEOGRAPHIES = ['US', 'EU', 'UK', 'LATAM', 'APAC']

const EXAMPLE_PROMPTS = [
  'Route all EU debit cards over €500 to Adyen',
  'Send high-risk US transactions to Stripe Radar',
  'Use Checkout.com as fallback for LATAM when Stripe is down',
]

const PSP_COLORS = {
  stripe:    'bg-violet-100 text-violet-700',
  adyen:     'bg-blue-100 text-blue-700',
  checkout:  'bg-teal-100 text-teal-700',
  braintree: 'bg-orange-100 text-orange-700',
  worldpay:  'bg-gray-100 text-gray-600',
}

const EMPTY_FORM = {
  name: '', targetPsp: 'stripe', cardTypes: [], geographies: [],
  minAmount: '', maxAmount: '', maxRiskScore: 100, priority: 5,
}

function buildConditions({ cardTypes, geographies, minAmount, maxAmount, maxRiskScore }) {
  const c = []
  if (cardTypes.length)   c.push({ field: 'cardType',  operator: 'in',                value: cardTypes })
  if (geographies.length) c.push({ field: 'geography', operator: 'in',                value: geographies })
  if (minAmount !== '')   c.push({ field: 'amount',    operator: 'greaterThanOrEqual', value: Number(minAmount) })
  if (maxAmount !== '')   c.push({ field: 'amount',    operator: 'lessThanOrEqual',    value: Number(maxAmount) })
  if (maxRiskScore < 100) c.push({ field: 'riskScore', operator: 'lessThanOrEqual',    value: maxRiskScore / 100 })
  return c
}

function summarizeConditions(conditions) {
  const cardType  = conditions.find(c => c.field === 'cardType')
  const geography = conditions.find(c => c.field === 'geography')
  const amtMin    = conditions.find(c => c.field === 'amount' && c.operator.startsWith('greater'))
  const amtMax    = conditions.find(c => c.field === 'amount' && c.operator.startsWith('less'))
  const risk      = conditions.find(c => c.field === 'riskScore')
  const parts = []
  if (cardType) {
    const v = Array.isArray(cardType.value) ? cardType.value : [cardType.value]
    parts.push(v.map(s => s.charAt(0).toUpperCase() + s.slice(1)).join('/'))
  }
  if (geography) {
    const v = Array.isArray(geography.value) ? geography.value : [geography.value]
    parts.push(v.join('/'))
  }
  if (amtMin && amtMax) parts.push(`$${amtMin.value.toLocaleString()}–$${amtMax.value.toLocaleString()}`)
  else if (amtMin)      parts.push(`>$${amtMin.value.toLocaleString()}`)
  else if (amtMax)      parts.push(`<$${amtMax.value.toLocaleString()}`)
  if (risk) parts.push(`risk ${risk.operator.startsWith('greater') ? '>' : '≤'}${Math.round(risk.value * 100)}`)
  return parts.length ? parts.join(' · ') : 'All transactions'
}

function Toggle({ checked, onChange }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={onChange}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${checked ? 'bg-[#635bff]' : 'bg-gray-200'}`}>
      <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ${checked ? 'translate-x-4' : 'translate-x-0'}`} />
    </button>
  )
}

function PillToggle({ label, active, onClick }) {
  return (
    <button type="button" onClick={onClick}
      className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${active ? 'bg-[#635bff] text-white border-[#635bff]' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`}>
      {label}
    </button>
  )
}

function PspBadge({ pspId }) {
  const psp = PSPS.find(p => p.id === pspId)
  return (
    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${PSP_COLORS[pspId] ?? 'bg-gray-100 text-gray-600'}`}>
      {psp?.name ?? pspId}
    </span>
  )
}

// ─── NL Section ──────────────────────────────────────────────────────────────

function NLGenerator({ onAdd }) {
  const [prompt, setPrompt]       = useState('')
  const [loading, setLoading]     = useState(false)
  const [preview, setPreview]     = useState(null)
  const [error, setError]         = useState(null)

  async function handleGenerate() {
    if (!prompt.trim()) return
    setLoading(true)
    setPreview(null)
    setError(null)
    try {
      const rule = await generateRuleFromNL(prompt, PSPS)
      setPreview(rule)
    } catch {
      setError('Failed to generate rule. Try again.')
    } finally {
      setLoading(false)
    }
  }

  function handleAdd() {
    onAdd(preview)
    setPreview(null)
    setPrompt('')
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
        <span className="text-base font-semibold text-gray-900">Generate with AI</span>
        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold tracking-wide bg-[#635bff]/10 text-[#635bff] uppercase">Beta</span>
        <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium text-[#635bff] border border-[#635bff]/25" style={{ background: 'linear-gradient(to right, rgba(99,91,255,0.07), rgba(139,92,246,0.07))' }}>
          ✦ Powered by AI
        </span>
      </div>

      <div className="px-5 py-4 space-y-3">
        <textarea
          value={prompt}
          onChange={e => { setPrompt(e.target.value); setPreview(null) }}
          placeholder="Describe your routing rule in plain English..."
          rows={3}
          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-[#635bff]/30 focus:border-[#635bff] transition"
        />

        {/* Example chips */}
        <div className="space-y-1.5">
          <p className="text-[11px] text-gray-400 font-medium">Try an example:</p>
          <div className="flex flex-col gap-1.5">
            {EXAMPLE_PROMPTS.map(ex => (
              <button key={ex} type="button"
                onClick={() => { setPrompt(ex); setPreview(null) }}
                className="text-left text-xs text-[#635bff] bg-[#635bff]/5 hover:bg-[#635bff]/10 border border-[#635bff]/20 rounded-lg px-3 py-1.5 transition-colors">
                {ex}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={!prompt.trim() || loading}
          className="w-full py-2 px-4 bg-[#635bff] hover:bg-[#4f46e5] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Generating…
            </>
          ) : 'Generate Rule'}
        </button>

        {error && <p className="text-xs text-red-500">{error}</p>}

        {/* Preview card */}
        {preview && (
          <div className="fade-in border border-[#635bff]/30 bg-[#635bff]/5 rounded-lg p-3 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-gray-900 leading-snug">{preview.name}</p>
              <PspBadge pspId={preview.targetPsp} />
            </div>
            <p className="text-xs text-gray-500">{summarizeConditions(preview.conditions)}</p>
            <p className="text-xs text-gray-400">Priority: {preview.priority}</p>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 py-1.5 bg-[#635bff] hover:bg-[#4f46e5] text-white text-xs font-medium rounded-lg transition-colors"
              >
                Add Rule
              </button>
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="flex-1 py-1.5 bg-white hover:bg-gray-50 text-gray-600 text-xs font-medium rounded-lg border border-gray-200 transition-colors"
              >
                Discard
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Main Rules Page ──────────────────────────────────────────────────────────

export default function Rules({ rules, setRules }) {
  const [form, setForm] = useState(EMPTY_FORM)

  function toggleMulti(field, value) {
    setForm(f => ({
      ...f,
      [field]: f[field].includes(value) ? f[field].filter(v => v !== value) : [...f[field], value],
    }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim()) return
    const rule = {
      id: `rule_${Date.now()}`,
      name: form.name.trim(),
      isActive: true,
      priority: Math.min(10, Math.max(1, Number(form.priority))),
      conditions: buildConditions(form),
      targetPsp: form.targetPsp,
    }
    setRules(prev => [...prev, rule].sort((a, b) => a.priority - b.priority))
    setForm(EMPTY_FORM)
  }

  function addRule(rule) {
    setRules(prev => [...prev, rule].sort((a, b) => a.priority - b.priority))
  }

  function deleteRule(id) {
    setRules(prev => prev.filter(r => r.id !== id))
  }

  function toggleActive(id) {
    setRules(prev => prev.map(r => r.id === id ? { ...r, isActive: !r.isActive } : r))
  }

  const sorted = [...rules].sort((a, b) => a.priority - b.priority)

  return (
    <div className="flex flex-col xl:flex-row gap-6 items-start">
      {/* Part B — Rules List */}
      <div className="flex-1 min-w-0">
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-gray-900">Routing Rules</h2>
              <p className="text-xs text-gray-400 mt-0.5">Evaluated in priority order — first match wins</p>
            </div>
            <span className="text-xs font-medium text-gray-400">{sorted.length} rule{sorted.length !== 1 ? 's' : ''}</span>
          </div>

          {sorted.length === 0 ? (
            <div className="py-16 text-center text-gray-400">
              <p className="text-sm">No rules yet. Create one →</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-gray-400 uppercase tracking-wide border-b border-gray-100">
                  <th className="px-6 py-3 text-left font-medium">Priority</th>
                  <th className="px-4 py-3 text-left font-medium">Name</th>
                  <th className="px-4 py-3 text-left font-medium">PSP</th>
                  <th className="px-4 py-3 text-left font-medium">Conditions</th>
                  <th className="px-4 py-3 text-center font-medium">Active</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {sorted.map(rule => (
                  <tr key={rule.id} className={`group hover:bg-gray-50 transition-colors ${!rule.isActive ? 'opacity-50' : ''}`}>
                    <td className="px-6 py-3.5">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
                        {rule.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-gray-900 max-w-[160px] truncate">{rule.name}</td>
                    <td className="px-4 py-3.5"><PspBadge pspId={rule.targetPsp} /></td>
                    <td className="px-4 py-3.5 text-gray-500 text-xs max-w-[220px]">{summarizeConditions(rule.conditions)}</td>
                    <td className="px-4 py-3.5 text-center">
                      <Toggle checked={rule.isActive} onChange={() => toggleActive(rule.id)} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button onClick={() => deleteRule(rule.id)}
                        className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-all" title="Delete rule">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Right column: AI generator + manual form */}
      <div className="w-full xl:w-72 shrink-0 space-y-4">
        <NLGenerator onAdd={addRule} />

        {/* Part A — Manual form */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="text-base font-semibold text-gray-900">Create Manually</h2>
          </div>

          <form onSubmit={handleSubmit} className="px-5 py-4 space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Rule Name</label>
              <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="e.g. EU Visa fallback" required
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#635bff]/30 focus:border-[#635bff] transition" />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Target PSP</label>
              <select value={form.targetPsp} onChange={e => setForm(f => ({ ...f, targetPsp: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#635bff]/30 focus:border-[#635bff] transition bg-white">
                {PSPS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Priority <span className="text-gray-400 font-normal">(1 = highest)</span>
              </label>
              <input type="number" min={1} max={10} value={form.priority}
                onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#635bff]/30 focus:border-[#635bff] transition" />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-2">Card Types</label>
              <div className="flex flex-wrap gap-1.5">
                {CARD_TYPES.map(ct => (
                  <PillToggle key={ct} label={ct.charAt(0).toUpperCase() + ct.slice(1)}
                    active={form.cardTypes.includes(ct)} onClick={() => toggleMulti('cardTypes', ct)} />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-2">Geographies</label>
              <div className="flex flex-wrap gap-1.5">
                {GEOGRAPHIES.map(geo => (
                  <PillToggle key={geo} label={geo} active={form.geographies.includes(geo)}
                    onClick={() => toggleMulti('geographies', geo)} />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Amount Range ($)</label>
              <div className="flex gap-2 items-center">
                <input type="number" min={0} value={form.minAmount}
                  onChange={e => setForm(f => ({ ...f, minAmount: e.target.value }))} placeholder="Min"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#635bff]/30 focus:border-[#635bff] transition" />
                <span className="text-gray-300 text-xs shrink-0">–</span>
                <input type="number" min={0} value={form.maxAmount}
                  onChange={e => setForm(f => ({ ...f, maxAmount: e.target.value }))} placeholder="Max"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#635bff]/30 focus:border-[#635bff] transition" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-gray-600">Max Risk Score</label>
                <span className="text-xs font-semibold text-gray-700">{form.maxRiskScore}</span>
              </div>
              <input type="range" min={0} max={100} value={form.maxRiskScore}
                onChange={e => setForm(f => ({ ...f, maxRiskScore: Number(e.target.value) }))}
                className="w-full accent-[#635bff]" />
              <div className="flex justify-between text-xs text-gray-300 mt-0.5">
                <span>0</span>
                <span className="text-gray-400">{form.maxRiskScore < 100 ? `≤${form.maxRiskScore} risk` : 'Any risk'}</span>
                <span>100</span>
              </div>
            </div>

            <button type="submit"
              className="w-full py-2 px-4 bg-[#635bff] hover:bg-[#4f46e5] text-white text-sm font-medium rounded-lg transition-colors">
              Create Rule
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
