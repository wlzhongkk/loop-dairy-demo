# LOOP Dairy Cooperative Demo

Interactive procurement concept for a connected KiliMax and LOOP dairy product suite.

## Product surfaces

1. **Cooperative Operations Web** — members, routes, milk ledger, verification, payables, advances, settlement and reconciliation.
2. **Field Agent App** — route work, farmer identification, draft collection, receipts and sync.
3. **Farmer USSD** — the phase-one feature-phone channel for balances and voluntary advance requests.
4. **Optional Farmer App** — a richer smartphone experience for records, receipts and finance visibility.
5. **LOOP Partner Operations concept** — cooperative portfolio, data readiness, finance references, recovery and integration exceptions. It is explicitly not a replacement for LOOP core lending.
6. **Three-flow map** — physical milk, operational information and money movements shown separately.

The suite supports two cooperative adoption modes: KiliMax Full Stack for paper-based partners, and Existing ERP Connected through a standardised adapter.

## Run locally

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:4173`.

## Recommended demo path

- Product suite hub
- Cooperative Operations Web
- Field Agent App and verification
- Farmer USSD and optional Farmer App
- LOOP Partner Operations concept
- Goods, information and money-flow map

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
- `Ready / Review / Blocked` is an explainable operational data-readiness status, not a LOOP credit score or approval.
- The Cooperative Milk Purchase Facility is a separate proposed extension with the cooperative as borrower. It is not mixed into the current Farmer Advance model.

These assumptions are visible inside the demo and remain configurable pending written LOOP product and API rules.
