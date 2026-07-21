# LOOP Dairy Cooperative Demo

Interactive frontend demo for the proposed KiliMax and LOOP dairy workflow.

## What the demo shows

1. A field agent records an original milk collection draft.
2. The cooperative office verifies quantity, quality, and price.
3. A confirmed farmer payable becomes eligible for LOOP evaluation.
4. The farmer opts in through a USSD simulation.
5. LOOP returns a loan-disbursement callback.
6. The cooperative runs settlement check-off and reconciliation.
7. An AI operations copilot prioritizes explainable verification, KYC, and quantity signals; optional paper import supports migration, backfill, and recovery without duplicate entry.

## Run locally

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:4173`.

## Recommended demo path

- Field collection
- Verification
- Farmer payables
- Farmer USSD
- LOOP integration
- Settlement

The application stores demo progress in browser local storage. Use **Reset sample data** in the navigation to restart the flow.

The interface supports English and Simplified Chinese. Every new browser load starts in English; the language switch is session-only so a customer demo never inherits an internal Chinese preference.

The **Demo guide** now includes a page-by-page English or Chinese word-for-word sales script. Shareable copies are also published as `sales-demo-script-en.md` and `sales-demo-script-zh.md` with every deployment.

## Important assumptions

- Maximum advance is shown as 50% of confirmed payable.
- Facility fee is modeled as 5% deducted before disbursement.
- No fixed 20-day term is modeled.
- Legal guarantee and shortfall responsibility are not modeled.
- Callback fields are illustrative and are not a final LOOP API contract.
- Field-app capture is the standard path. AI extraction is an optional transition, backfill, and recovery concept based on sample data—not duplicate entry, production OCR, or a credit model.

These assumptions are visible inside the demo and remain configurable pending written LOOP product and API rules.
