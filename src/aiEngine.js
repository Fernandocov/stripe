// aiEngine.js — NL → routing rule parser
// Mock implementation. To swap in a real API, replace the body of _callApi below.

const PSP_KEYWORDS = {
  adyen:     ['adyen'],
  stripe:    ['stripe', 'stripe radar', 'radar'],
  checkout:  ['checkout', 'checkout.com'],
  braintree: ['braintree'],
  worldpay:  ['worldpay'],
}

const GEO_KEYWORDS = {
  EU:    ['eu', 'europe', 'european', 'eurozone'],
  US:    ['us', 'usa', 'america', 'american', 'united states'],
  UK:    ['uk', 'britain', 'british', 'england', 'united kingdom'],
  LATAM: ['latam', 'latin america', 'latin american', 'south america'],
  APAC:  ['apac', 'asia', 'pacific', 'asian', 'australia', 'japan'],
}

const CARD_KEYWORDS = {
  visa:       ['visa'],
  mastercard: ['mastercard', 'master card'],
  amex:       ['amex', 'american express'],
  discover:   ['discover'],
}

const OVER_RE       = /(?:over|above|more than|greater than|>)\s*[$€£]?\s*([\d,]+)/i
const UNDER_RE      = /(?:under|below|less than|<)\s*[$€£]?\s*([\d,]+)/i
const BARE_AMOUNT_RE = /[$€£]\s*([\d,]+)/i

function parseNum(str) {
  return parseInt(str.replace(/,/g, ''), 10)
}

// Word-boundary match — prevents "Use" → US, "europe" → EU short form, etc.
function hasWord(text, word) {
  return new RegExp(`\\b${word.replace('.', '\\.')}\\b`, 'i').test(text)
}

// PSP detection: prefer PSP named after an action verb ("to Adyen", "use Checkout.com")
// so "when Stripe is down" doesn't steal the target from "use Checkout.com".
function detectPsp(prompt) {
  const lower = prompt.toLowerCase()
  const actionRe = /(?:to|use|via|through|route\s+to|send\s+to)\s+([\w.]+)/gi
  let m
  while ((m = actionRe.exec(lower)) !== null) {
    const word = m[1]
    for (const [id, kws] of Object.entries(PSP_KEYWORDS)) {
      if (kws.some(kw => word === kw || word.startsWith(kw.split('.')[0]))) return id
    }
  }
  // Fallback: first PSP mentioned anywhere
  for (const [id, kws] of Object.entries(PSP_KEYWORDS)) {
    if (kws.some(kw => lower.includes(kw))) return id
  }
  return 'stripe'
}

function _parseMock(prompt) {
  const lower = prompt.toLowerCase()

  const targetPsp = detectPsp(prompt)

  // Geographies — word-boundary to avoid "Use" → US false match
  const geographies = Object.entries(GEO_KEYWORDS)
    .filter(([, kws]) => kws.some(kw => hasWord(prompt, kw)))
    .map(([geo]) => geo)

  // Card types — word-boundary
  let cardTypes = Object.entries(CARD_KEYWORDS)
    .filter(([, kws]) => kws.some(kw => hasWord(prompt, kw)))
    .map(([card]) => card)

  if (hasWord(lower, 'debit')  && cardTypes.length === 0) cardTypes = ['visa', 'mastercard']
  if (hasWord(lower, 'credit') && cardTypes.length === 0) cardTypes = ['visa', 'mastercard', 'amex', 'discover']

  // Build conditions
  const conditions = []
  if (geographies.length) conditions.push({ field: 'geography', operator: 'in', value: geographies })
  if (cardTypes.length)   conditions.push({ field: 'cardType',  operator: 'in', value: cardTypes })

  const overMatch  = prompt.match(OVER_RE)
  const underMatch = prompt.match(UNDER_RE)
  const bareMatch  = !overMatch && !underMatch && prompt.match(BARE_AMOUNT_RE)

  if (overMatch)  conditions.push({ field: 'amount', operator: 'greaterThan', value: parseNum(overMatch[1]) })
  if (underMatch) conditions.push({ field: 'amount', operator: 'lessThan',    value: parseNum(underMatch[1]) })
  if (bareMatch)  conditions.push({ field: 'amount', operator: 'greaterThan', value: parseNum(bareMatch[1]) })

  if (/\bhigh.?risk\b/i.test(prompt)) conditions.push({ field: 'riskScore', operator: 'greaterThan', value: 0.7 })
  if (/\blow.?risk\b/i.test(prompt))  conditions.push({ field: 'riskScore', operator: 'lessThan',    value: 0.3 })

  const name = prompt.length > 60 ? prompt.slice(0, 57).trimEnd() + '…' : prompt

  return {
    id: `rule_${Date.now()}`,
    name,
    isActive: true,
    priority: 5,
    conditions,
    targetPsp,
  }
}

// ─── Public API ──────────────────────────────────────────────────────────────

async function _callApi(prompt, availablePSPs) {
  // === REPLACE THIS BLOCK WITH A REAL API CALL ===
  // const res = await fetch('/api/generate-rule', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ prompt, availablePSPs }),
  // })
  // if (!res.ok) throw new Error('AI service error')
  // return await res.json()   // expects same rule object shape
  // ================================================

  await new Promise(r => setTimeout(r, 1500))
  return _parseMock(prompt)
}

export async function generateRuleFromNL(prompt, availablePSPs) {
  return _callApi(prompt, availablePSPs)
}

// ─── Anomaly Analysis ─────────────────────────────────────────────────────────

const ANOMALY_ANALYSES = {
  anomaly_001: {
    explanation: `Stripe's authorization rate in Germany has fallen 8 points over the past week — from 96% to 88%. The pattern correlates with Deutsche Bank and Commerzbank rolling out stricter 3DS2 challenge requirements for card-not-present transactions above €500. Stripe's current 3DS2 implementation lacks the native DACH issuer relationships required to resolve challenges frictionlessly, causing unnecessary hard declines at the authentication step. The issue does not affect UK or US traffic.`,
    impact: { revenueAtRisk: '$47,200', affectedVolume: '1,240 transactions/day', timeframe: 'Last 7 days' },
    suggestions: [
      {
        id: 's001a',
        title: 'Route EU traffic to Adyen',
        description: "Adyen maintains 96.1% auth rate in DACH via native bank relationships and optimized 3DS2 flows. Expected recovery ~$38k/week.",
        rule: { name: 'EU / DE Auth Fix → Adyen', priority: 2, isActive: true, targetPsp: 'adyen', conditions: [{ field: 'geography', operator: 'in', value: ['EU'] }] },
      },
      {
        id: 's001b',
        title: 'Cap high-value EU on Stripe, overflow to Adyen',
        description: "Keep low-risk EU transactions on Stripe (healthy rates) and move high-value (>€500) to Adyen where 3DS2 is stronger.",
        rule: { name: 'EU High-Value → Adyen', priority: 3, isActive: true, targetPsp: 'adyen', conditions: [{ field: 'geography', operator: 'in', value: ['EU'] }, { field: 'amount', operator: 'greaterThan', value: 500 }] },
      },
    ],
  },

  anomaly_002: {
    explanation: `Checkout.com's Singapore point-of-presence (PoP) experienced a BGP routing misconfiguration starting 36 hours ago, pushing APAC traffic through their EU backbone. Round-trip latency ballooned from 120ms to 530ms. While authorization rates remain stable, checkout abandonment in APAC is estimated to have increased 22% — customers are timing out before the payment completes. Checkout.com has acknowledged the issue but has not given an ETA.`,
    impact: { revenueAtRisk: '$23,800', affectedVolume: '890 transactions/day impacted', timeframe: 'Last 36 hours' },
    suggestions: [
      {
        id: 's002a',
        title: 'Switch APAC routing to Braintree',
        description: "Braintree's APAC nodes show 95ms avg latency — below the 200ms threshold for abandonment risk. Auth rate comparable at 92.1%.",
        rule: { name: 'APAC Latency Fallback → Braintree', priority: 2, isActive: true, targetPsp: 'braintree', conditions: [{ field: 'geography', operator: 'in', value: ['APAC'] }] },
      },
      {
        id: 's002b',
        title: 'Route high-value APAC to Adyen',
        description: "Adyen's APAC infrastructure shows 110ms latency with 95.8% auth rate — preferred for transactions above $500 where revenue impact of a decline is highest.",
        rule: { name: 'APAC High-Value → Adyen', priority: 3, isActive: true, targetPsp: 'adyen', conditions: [{ field: 'geography', operator: 'in', value: ['APAC'] }, { field: 'amount', operator: 'greaterThan', value: 500 }] },
      },
    ],
  },

  anomaly_003: {
    explanation: `Worldpay's fraud scoring model received a silent update on May 14 that increased sensitivity thresholds for transactions flagged as high-risk. Transactions with a risk score above 0.65 are now declined at a 15% higher rate than the prior baseline. This is a model drift issue — Worldpay's definition of "high-risk" has narrowed, catching legitimate high-value transactions. Stripe Radar, by contrast, uses real-time ML with per-merchant calibration and shows a 4.2% false-positive rate vs Worldpay's current 19.1%.`,
    impact: { revenueAtRisk: '$31,500', affectedVolume: '420 declined transactions/day', timeframe: 'Last 3 days' },
    suggestions: [
      {
        id: 's003a',
        title: 'Route risk >70 transactions to Stripe Radar',
        description: "Stripe Radar's adaptive ML reduces false positives by ~75% on this segment. Expected decline rate drops from 19% back to ~5%.",
        rule: { name: 'High-Risk → Stripe Radar', priority: 1, isActive: true, targetPsp: 'stripe', conditions: [{ field: 'riskScore', operator: 'greaterThan', value: 0.7 }] },
      },
      {
        id: 's003b',
        title: 'Move all Worldpay volume to Braintree',
        description: "Braintree inherits PayPal's fraud graph — strong on high-risk detection without Worldpay's current over-triggering. Stops the bleeding while Worldpay resolves the model drift.",
        rule: { name: 'Worldpay Migration → Braintree', priority: 4, isActive: true, targetPsp: 'braintree', conditions: [{ field: 'riskScore', operator: 'lessThanOrEqual', value: 0.9 }] },
      },
    ],
  },

  anomaly_004: {
    explanation: `Adyen announced a 12% reduction in interchange-plus fees for EU Visa transactions, effective May 15. This brings their cost-per-transaction for EU Visa from $0.031 to $0.027 — below Stripe's $0.025 when volume discounts are excluded, and significantly below Checkout.com's $0.022 for EU Visa. At current EU Visa transaction volumes (~3,200/day), shifting to Adyen would save approximately $8,400/month with no change in auth rates. This is a pure cost optimization with no downside risk.`,
    impact: { revenueAtRisk: '−$8,400/mo savings opportunity', affectedVolume: '3,200 EU Visa transactions/day', timeframe: 'Ongoing from May 15' },
    suggestions: [
      {
        id: 's004a',
        title: 'Route all EU Visa to Adyen',
        description: "Direct capture of the 12% fee reduction. Adyen EU Visa auth rate (95.8%) is higher than the current blended rate — zero quality tradeoff.",
        rule: { name: 'EU Visa → Adyen (fee opt)', priority: 3, isActive: true, targetPsp: 'adyen', conditions: [{ field: 'geography', operator: 'in', value: ['EU'] }, { field: 'cardType', operator: 'in', value: ['visa'] }] },
      },
      {
        id: 's004b',
        title: 'Route all EU traffic to Adyen',
        description: "Broader shift captures Mastercard EU savings too (Adyen also reduced fees there by 8%). Maximizes the negotiated rate.",
        rule: { name: 'EU Volume → Adyen (cost opt)', priority: 3, isActive: true, targetPsp: 'adyen', conditions: [{ field: 'geography', operator: 'in', value: ['EU'] }] },
      },
    ],
  },
}

export async function analyzeAnomaly(scenario) {
  // === REPLACE THIS BLOCK WITH A REAL API CALL ===
  // const res = await fetch('/api/analyze-anomaly', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ scenario }),
  // })
  // if (!res.ok) throw new Error('AI service error')
  // return await res.json()
  // ================================================

  await new Promise(r => setTimeout(r, 1500))
  return ANOMALY_ANALYSES[scenario.id] ?? null
}
