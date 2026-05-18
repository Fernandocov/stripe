# Stripe Orchestration AI — Claude Code Build Prompts

## HOW TO USE THIS FILE

1. Open Claude Code in your terminal
2. `cd` into `Desktop/Models/PM/Final Task`
3. Copy-paste **Prompt 0** first (context loading)
4. Then go through Prompts 1–6 **in order**
5. After each prompt, run the **QA Check** before moving on
6. If something breaks, tell Claude Code: "That broke. Revert and try again."

---

## PROMPT 0 — CONTEXT & PROJECT SETUP (do this first)

```
Read all the files in the parent directory (Desktop/Models/PM/). There are 3 PDFs and 1 MD file. They contain my prior coursework on Stripe Payments:

- A product breakdown of Stripe
- A product strategy proposing "Stripe Orchestration" (multi-PSP intelligent routing)
- An experimentation exercise with an A/B test design and an LLM eval framework for an "Intelligent Routing Recommendation Engine"
- An AGENTS.md with coding conventions

Based on that context, here is what we are building:

A local, self-contained prototype of "Stripe Orchestration AI" — a web app where enterprise merchants can:
1. Create payment routing rules visually (form-based)
2. Describe routing rules in natural language and have AI generate them
3. Simulate transactions against their rules
4. See AI-generated explanations of routing anomalies

Tech constraints:
- Everything lives in THIS folder (Desktop/Models/PM/Final Task/)
- Single React app using Vite
- All data is mock/local (no real Stripe API)
- For AI features: use a mock function that returns hardcoded smart responses (no API key needed). Structure it so a real API call could replace it later.
- Use Tailwind CSS for styling
- Stripe visual style: primary color #635bff, clean/minimal UI

Initialize the project now. Create the Vite + React + Tailwind scaffold. Don't build any features yet — just the empty shell with:
- A sidebar with 4 nav items: Dashboard, Rules, Simulator, Anomalies
- A header that says "Stripe Orchestration AI"
- An empty main content area that switches based on nav selection
- A file called mockData.js with this seed data:
  - 5 PSPs: Stripe, Adyen, Checkout.com, Braintree, Worldpay (each with name, id, regions, avgAuthRate, avgLatencyMs, costPerTransaction)
  - 20 sample transactions (each with id, amount, currency, cardType, geography, riskScore, timestamp)
  - A routing rule JSON schema/example (with fields: id, name, conditions array, targetPsp, priority, isActive)

Run the app and confirm it works.
```

### QA CHECK 0
```
Run the dev server. Verify:
- App loads in browser with no errors
- Sidebar shows 4 nav items and they switch the view
- Header says "Stripe Orchestration AI"
- Console.log the mock data and confirm 5 PSPs, 20 transactions, and the rule schema exist
```

---

## PROMPT 1 — VISUAL RULE BUILDER (25 min)

```
Build the Rules page. It needs two parts:

PART A — Rule Creation Form:
- Dropdown: "Target PSP" (populated from mockData PSPs)
- Multi-select or checkboxes: "Card Types" (visa, mastercard, amex, discover)
- Multi-select or checkboxes: "Geographies" (US, EU, UK, LATAM, APAC)
- Number input: "Minimum Amount" (threshold)
- Number input: "Maximum Amount"
- Slider or number input: "Max Risk Score" (0-100)
- Text input: "Rule Name"
- Number input: "Priority" (1-10, lower = higher priority)
- Button: "Create Rule"

When submitted, the rule is saved to a React state array as a JSON object matching the schema in mockData.js.

PART B — Rules List:
- A table/card list showing all created rules
- Each rule shows: name, target PSP, conditions summary (e.g. "Visa, EU, $100-$500"), priority, active/inactive toggle
- Delete button per rule
- Rules are sorted by priority

Style it clean, Stripe-like. Use the #635bff purple for primary actions.
```

### QA CHECK 1
```
Verify the Rules page:
1. Create a rule: "EU High Value" → Adyen, Visa+Mastercard, EU, amount 500-10000, risk <70, priority 1
2. Create a rule: "US Default" → Stripe, all cards, US, amount 0-10000, risk <90, priority 5
3. Create a rule: "LATAM Fallback" → Checkout.com, Visa, LATAM, amount 0-5000, risk <50, priority 3
4. All 3 appear in the list sorted by priority (EU High Value first)
5. Toggle one inactive — visual change confirms it
6. Delete one — it disappears
7. No console errors
```

---

## PROMPT 2 — NATURAL LANGUAGE RULE GENERATION (30 min)

```
Add an AI-powered rule generation feature to the Rules page. Place it ABOVE the manual form as the primary way to create rules.

UI:
- A text area with placeholder: "Describe your routing rule in plain English..."
- Example prompts shown as clickable chips below: "Route all EU debit cards over €500 to Adyen", "Send high-risk US transactions to Stripe Radar", "Use Checkout.com as fallback for LATAM when Stripe is down"
- A "Generate Rule" button
- When clicked, show a loading state, then display the generated rule as a preview card
- Preview card has "Add Rule" and "Discard" buttons

Logic:
- Create a file called aiEngine.js with a function generateRuleFromNL(prompt, availablePSPs).
- For now, implement it as a smart mock: parse keywords from the input to build a rule.
  - Look for PSP names (Adyen, Stripe, Checkout.com, Braintree, Worldpay)
  - Look for regions (EU, US, UK, LATAM, APAC, Europe, America, etc.)
  - Look for card types (visa, mastercard, amex, debit, credit)
  - Look for amounts (numbers with $ or € symbols, "over", "under", "above", "below")
  - Look for risk keywords ("high-risk" = riskScore > 70, "low-risk" = riskScore < 30)
  - Return a valid rule object matching the schema
- Structure aiEngine.js so the mock function could be swapped for a real API call later. Add a comment showing where the fetch() call would go.
- Add a 1.5 second artificial delay to simulate API latency.

When "Add Rule" is clicked on the preview, the rule is added to the same rules list from Prompt 1.
```

### QA CHECK 2
```
Test these natural language inputs:
1. "Route all EU Visa transactions over $500 to Adyen" → should generate a rule with PSP=Adyen, geo=EU, cardType=visa, minAmount=500
2. "Send high-risk US transactions to Stripe" → should generate rule with PSP=Stripe, geo=US, riskScore condition
3. Click one of the example chips → should auto-fill and generate
4. Click "Add Rule" → rule appears in the rules list below
5. Click "Discard" → rule disappears, nothing added
6. Loading state shows during the 1.5s delay
7. No console errors
```

---

## PROMPT 3 — TRANSACTION SIMULATOR (20 min)

```
Build the Simulator page. This is where merchants test their rules against live transaction data.

UI:
- Top section: summary stats (total transactions, routed via rules, fell to default, avg auth rate)
- A "Run Simulation" button that processes all 20 mock transactions against the current rules
- Results table showing each transaction with columns:
  - Transaction ID, Amount, Card Type, Geography, Risk Score
  - Matched Rule (name or "No match — Default")
  - Routed To (PSP name)
  - Estimated Auth Rate (from the PSP's avgAuthRate in mockData)
  - Status indicator (green if auth rate > 90%, yellow 80-90%, red < 80%)

Logic:
- Create a file called routingEngine.js with a function routeTransaction(transaction, rules, psps)
- The engine checks each ACTIVE rule sorted by priority
- For each rule, check if the transaction matches ALL conditions (card type, geography, amount range, risk score)
- First matching rule wins. If no rule matches, default to Stripe.
- Return: { matchedRule, targetPsp, estimatedAuthRate }

- Also add a "Run Single Transaction" mini-form at the top where the user can input custom transaction details and see instant routing result (without adding to the table).

Wire it up so the simulator uses whatever rules currently exist in the Rules page.
```

### QA CHECK 3
```
1. Go to Rules, create 2-3 rules (e.g., EU→Adyen, US→Stripe, LATAM→Checkout.com)
2. Go to Simulator, click "Run Simulation"
3. 20 transactions appear in the table, each routed to the correct PSP based on rules
4. Transactions not matching any rule show "Default → Stripe"
5. Summary stats are correct (count of routed vs default)
6. Color indicators match auth rates
7. Test "Run Single Transaction" with a custom EU Visa $1000 transaction — routes to Adyen
8. Go back to Rules, delete a rule, re-run simulation — results change
```

---

## PROMPT 4 — ANOMALY NARRATION (20 min)

```
Build the Anomalies page. This shows AI-generated explanations of routing performance issues.

UI:
- A list of 3-4 pre-built anomaly scenario cards. Each card shows:
  - Severity badge (Critical / Warning / Info)
  - Title (e.g., "Authorization Rate Drop in Germany")
  - Affected PSP and region
  - A "Get AI Analysis" button
- When "Get AI Analysis" is clicked, show a loading state, then expand the card with:
  - Plain-English explanation of what happened
  - Impact summary (estimated revenue at risk, affected transaction volume)
  - 2-3 suggested routing adjustments as actionable cards
  - A "Apply Suggestion" button on each suggestion that creates a new rule in the Rules page

Logic:
- Create pre-built anomaly scenarios in mockData.js:
  1. Critical: "Stripe authorization rate in Germany dropped from 96% to 88% this week" → suggest routing DE traffic to Adyen
  2. Warning: "Checkout.com latency for APAC transactions increased 340% (120ms → 530ms)" → suggest switching APAC to Braintree
  3. Warning: "High-risk transaction decline rate spiked 15% on Worldpay" → suggest routing risk>70 to Stripe Radar
  4. Info: "Adyen reduced processing fees for EU Visa by 12%" → suggest shifting EU Visa volume to Adyen

- Add a function in aiEngine.js called analyzeAnomaly(scenario) that returns the mock analysis (hardcoded per scenario but structured as if an LLM generated it).
- Add 1.5s artificial delay for the analysis.
- "Apply Suggestion" should navigate to the Rules page with the new rule already added.
```

### QA CHECK 4
```
1. Anomalies page shows 4 scenario cards with correct severity badges
2. Click "Get AI Analysis" on the Germany scenario → loading state → analysis expands
3. Analysis shows: explanation text, impact numbers, 2-3 suggestions
4. Click "Apply Suggestion" on one → navigates to Rules page with the new rule added
5. Go to Simulator, run simulation → the new rule is actively routing transactions
6. Go back to Anomalies, click analysis on another scenario → works independently
7. No console errors
```

---

## PROMPT 5 — DASHBOARD OVERVIEW (10 min)

```
Build the Dashboard page as the landing/home page. It should give a quick overview of the system.

UI — 4 sections:

1. Stats row (4 cards):
   - Total Active Rules (count from rules state)
   - PSPs Connected (always 5)
   - Transactions Simulated (count, starts at 0 until simulation is run)
   - Avg Auth Rate (from last simulation, or "—" if none run)

2. Quick Actions row (3 buttons):
   - "Create Rule with AI" → navigates to Rules page
   - "Run Simulation" → navigates to Simulator page
   - "View Anomalies" → navigates to Anomalies page

3. Recent Rules (last 3 created rules, or "No rules yet" empty state)

4. Active Anomalies (count of unresolved anomalies with severity breakdown)

Keep it simple and clean. This page should feel like a command center.
```

### QA CHECK 5
```
1. Dashboard loads as the default page
2. Stats show correct counts (rules, PSPs)
3. "No rules yet" shows when no rules exist
4. Create some rules → dashboard updates
5. Quick action buttons navigate correctly
6. Looks polished and Stripe-like
```

---

## PROMPT 6 — FINAL POLISH (10 min, only if time permits)

```
Final polish pass:

1. Add a Stripe-style gradient header bar (subtle, using #635bff → #8b5cf6)
2. Add "Powered by AI" badge next to the NL rule generator and anomaly analysis
3. Add a small footer: "Stripe Orchestration AI — MGMT 276 Final Project — Fernando Covarrubias"
4. Make sure the app is responsive (doesn't break on smaller screens)
5. Add subtle animations: cards fade in, loading spinners are smooth, nav transitions are instant
6. Make sure there are zero console warnings or errors
7. Test the full flow: Dashboard → Create AI rule → Simulator → Anomalies → Apply suggestion → Re-simulate
```

### QA CHECK 6 (FINAL)
```
Full end-to-end test:
1. App loads to Dashboard — clean, no errors
2. Navigate to Rules → type "Route EU Visa over $500 to Adyen" → rule generates → add it
3. Create one more manual rule for US
4. Navigate to Simulator → Run Simulation → transactions route correctly
5. Navigate to Anomalies → Get AI Analysis on Germany scenario → read explanation → Apply Suggestion
6. Navigate to Simulator → Re-run → new anomaly rule is now active and routing
7. Dashboard reflects updated counts
8. Everything looks professional and Stripe-branded
```

---

## EMERGENCY FALLBACKS

**If Vite/React setup fails:**
```
Skip Vite. Build it as a single index.html file with inline CSS and JS. Use vanilla JavaScript. Include React and Tailwind via CDN links. Same features, just one file.
```

**If a feature breaks and you're running out of time:**
Priorities in order: Rules page (manual + AI) > Simulator > Anomalies > Dashboard > Polish.
The AI rule generation is the single most important feature — it's what makes this an "AI-native" prototype.

**If you need to show it and the dev server won't start:**
```
Build the project for production and open the dist/index.html directly in the browser.
```
