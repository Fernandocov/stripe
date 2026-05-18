// Payment Service Providers
export const PSPS = [
  {
    id: 'stripe',
    name: 'Stripe',
    regions: ['US', 'EU', 'UK', 'CA', 'AU'],
    avgAuthRate: 0.942,
    avgLatencyMs: 210,
    costPerTransaction: 0.025,
  },
  {
    id: 'adyen',
    name: 'Adyen',
    regions: ['EU', 'UK', 'US', 'APAC', 'LATAM'],
    avgAuthRate: 0.958,
    avgLatencyMs: 185,
    costPerTransaction: 0.031,
  },
  {
    id: 'checkout',
    name: 'Checkout.com',
    regions: ['EU', 'UK', 'MENA', 'US'],
    avgAuthRate: 0.931,
    avgLatencyMs: 225,
    costPerTransaction: 0.022,
  },
  {
    id: 'braintree',
    name: 'Braintree',
    regions: ['US', 'EU', 'CA', 'AU'],
    avgAuthRate: 0.921,
    avgLatencyMs: 240,
    costPerTransaction: 0.019,
  },
  {
    id: 'worldpay',
    name: 'Worldpay',
    regions: ['UK', 'EU', 'US', 'APAC'],
    avgAuthRate: 0.915,
    avgLatencyMs: 260,
    costPerTransaction: 0.018,
  },
]

// Sample transactions
export const TRANSACTIONS = [
  { id: 'txn_001', amount: 4200, currency: 'USD', cardType: 'visa', geography: 'US', riskScore: 0.12, timestamp: '2026-05-17T08:01:22Z' },
  { id: 'txn_002', amount: 189, currency: 'EUR', cardType: 'mastercard', geography: 'EU', riskScore: 0.05, timestamp: '2026-05-17T08:04:55Z' },
  { id: 'txn_003', amount: 9800, currency: 'USD', cardType: 'amex', geography: 'US', riskScore: 0.34, timestamp: '2026-05-17T08:09:10Z' },
  { id: 'txn_004', amount: 550, currency: 'GBP', cardType: 'visa', geography: 'UK', riskScore: 0.08, timestamp: '2026-05-17T08:15:33Z' },
  { id: 'txn_005', amount: 75, currency: 'EUR', cardType: 'mastercard', geography: 'EU', riskScore: 0.03, timestamp: '2026-05-17T08:22:47Z' },
  { id: 'txn_006', amount: 12500, currency: 'USD', cardType: 'visa', geography: 'US', riskScore: 0.61, timestamp: '2026-05-17T08:30:05Z' },
  { id: 'txn_007', amount: 310, currency: 'AUD', cardType: 'mastercard', geography: 'AU', riskScore: 0.09, timestamp: '2026-05-17T08:38:19Z' },
  { id: 'txn_008', amount: 2200, currency: 'USD', cardType: 'discover', geography: 'US', riskScore: 0.22, timestamp: '2026-05-17T08:45:02Z' },
  { id: 'txn_009', amount: 88, currency: 'EUR', cardType: 'visa', geography: 'EU', riskScore: 0.04, timestamp: '2026-05-17T08:52:41Z' },
  { id: 'txn_010', amount: 6700, currency: 'GBP', cardType: 'amex', geography: 'UK', riskScore: 0.45, timestamp: '2026-05-17T09:01:15Z' },
  { id: 'txn_011', amount: 430, currency: 'USD', cardType: 'mastercard', geography: 'CA', riskScore: 0.11, timestamp: '2026-05-17T09:10:38Z' },
  { id: 'txn_012', amount: 1950, currency: 'EUR', cardType: 'visa', geography: 'EU', riskScore: 0.18, timestamp: '2026-05-17T09:19:54Z' },
  { id: 'txn_013', amount: 280, currency: 'USD', cardType: 'visa', geography: 'US', riskScore: 0.07, timestamp: '2026-05-17T09:28:11Z' },
  { id: 'txn_014', amount: 3400, currency: 'GBP', cardType: 'mastercard', geography: 'UK', riskScore: 0.29, timestamp: '2026-05-17T09:37:44Z' },
  { id: 'txn_015', amount: 120, currency: 'EUR', cardType: 'mastercard', geography: 'EU', riskScore: 0.06, timestamp: '2026-05-17T09:46:02Z' },
  { id: 'txn_016', amount: 7800, currency: 'USD', cardType: 'amex', geography: 'US', riskScore: 0.52, timestamp: '2026-05-17T09:55:29Z' },
  { id: 'txn_017', amount: 660, currency: 'AUD', cardType: 'visa', geography: 'AU', riskScore: 0.14, timestamp: '2026-05-17T10:04:17Z' },
  { id: 'txn_018', amount: 945, currency: 'USD', cardType: 'discover', geography: 'US', riskScore: 0.19, timestamp: '2026-05-17T10:13:58Z' },
  { id: 'txn_019', amount: 5100, currency: 'EUR', cardType: 'visa', geography: 'EU', riskScore: 0.38, timestamp: '2026-05-17T10:23:35Z' },
  { id: 'txn_020', amount: 220, currency: 'GBP', cardType: 'mastercard', geography: 'UK', riskScore: 0.05, timestamp: '2026-05-17T10:32:49Z' },
]

// Routing rule schema example
export const ROUTING_RULE_SCHEMA = {
  id: 'rule_example',
  name: 'High-value US AMEX → Adyen',
  isActive: true,
  priority: 1,
  conditions: [
    { field: 'geography', operator: 'equals', value: 'US' },
    { field: 'cardType', operator: 'equals', value: 'amex' },
    { field: 'amount', operator: 'greaterThan', value: 5000 },
  ],
  targetPsp: 'adyen',
}

// Sample routing rules for seed state
export const ROUTING_RULES = [
  {
    id: 'rule_001',
    name: 'High-risk → Stripe (fraud checks)',
    isActive: true,
    priority: 1,
    conditions: [
      { field: 'riskScore', operator: 'greaterThan', value: 0.5 },
    ],
    targetPsp: 'stripe',
  },
  {
    id: 'rule_002',
    name: 'EU transactions → Adyen',
    isActive: true,
    priority: 2,
    conditions: [
      { field: 'geography', operator: 'equals', value: 'EU' },
    ],
    targetPsp: 'adyen',
  },
  {
    id: 'rule_003',
    name: 'UK large-ticket → Checkout.com',
    isActive: true,
    priority: 3,
    conditions: [
      { field: 'geography', operator: 'equals', value: 'UK' },
      { field: 'amount', operator: 'greaterThan', value: 1000 },
    ],
    targetPsp: 'checkout',
  },
  {
    id: 'rule_004',
    name: 'Low-value US → Braintree (cost saving)',
    isActive: false,
    priority: 4,
    conditions: [
      { field: 'geography', operator: 'equals', value: 'US' },
      { field: 'amount', operator: 'lessThan', value: 200 },
    ],
    targetPsp: 'braintree',
  },
]

// Anomaly scenarios
export const ANOMALY_SCENARIOS = [
  {
    id: 'anomaly_001',
    severity: 'critical',
    title: 'Authorization Rate Drop — Germany',
    psp: 'stripe',
    region: 'EU / DE',
    summary: 'Stripe auth rate in Germany dropped from 96% to 88% this week',
    detectedAt: '2026-05-17T06:00:00Z',
  },
  {
    id: 'anomaly_002',
    severity: 'warning',
    title: 'Latency Spike — APAC (Checkout.com)',
    psp: 'checkout',
    region: 'APAC',
    summary: 'Checkout.com APAC latency increased 340% (120ms → 530ms)',
    detectedAt: '2026-05-17T04:30:00Z',
  },
  {
    id: 'anomaly_003',
    severity: 'warning',
    title: 'High-Risk Decline Spike — Worldpay',
    psp: 'worldpay',
    region: 'Global',
    summary: 'High-risk transaction decline rate spiked 15% on Worldpay',
    detectedAt: '2026-05-16T22:00:00Z',
  },
  {
    id: 'anomaly_004',
    severity: 'info',
    title: 'Fee Reduction Opportunity — Adyen EU Visa',
    psp: 'adyen',
    region: 'EU',
    summary: 'Adyen reduced processing fees for EU Visa transactions by 12%',
    detectedAt: '2026-05-16T18:00:00Z',
  },
]
