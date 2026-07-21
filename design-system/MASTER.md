# LOOP Dairy Demo Design System

## Design read

Trust-first B2B operations product for dairy cooperatives and financial stakeholders. The interface uses a restrained enterprise language and custom Fluent UI foundations.

## Design dials

- DESIGN_VARIANCE: 4
- MOTION_INTENSITY: 3
- VISUAL_DENSITY: 7

## Product principles

1. Operational truth comes before decoration.
2. Draft, verified, financed, and settled states must be unmistakable.
3. The field experience is touch-first. The office experience is data-dense.
4. Financial assumptions must be labeled as demo assumptions.
5. One primary action per screen.
6. AI prepares draft data and recommendations; cooperative staff confirm operational truth.

## Visual language

- Foundation: Fluent UI React v9 with custom semantic tokens.
- Primary accent: deep cooperative green.
- Neutrals: cool stone and soft grey.
- Type: Manrope Variable for interface text, IBM Plex Mono for numbers and identifiers.
- Radius: 12px surfaces, 8px inputs, full pill only for status badges.
- Motion: 180-240ms transitions for feedback and state changes only.
- Icons: Phosphor, 20px default, regular weight.

## Accessibility

- WCAG AA text contrast.
- Visible keyboard focus.
- Minimum 44px touch targets.
- Color is never the only state signal.
- Reduced-motion mode disables non-essential transitions.

## Demo assumption handling

- Maximum advance is shown as 50% of confirmed payable.
- Facility fee is modeled as 5% deducted before disbursement.
- No fixed 20-day term is modeled.
- Legal guarantee and shortfall responsibility are not modeled.
- These rules remain configurable until LOOP supplies written product rules.

## AI concept handling

- Field-app capture is the standard operating path. Paper import is an optional transition, historical-backfill, and recovery path; never imply duplicate entry.
- Paper-ledger extraction is a deterministic concept interaction, not production OCR.
- AI operations insights are generated from visible sample data and remain explainable.
- AI never confirms a delivery, changes a payable, or makes a LOOP credit decision.
- No model accuracy, fraud-detection performance, or production readiness is claimed.
