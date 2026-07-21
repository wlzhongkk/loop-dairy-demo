# LOOP Dairy Demo | English Word-for-Word Script

Public demo: <https://wlzhongkk.github.io/loop-dairy-demo/>

## Before the demo

1. Open the demo and select **Reset sample data**.
2. Keep the interface in English.
3. Open **Demo guide** and follow the sequence below.
4. Do not present demo assumptions as confirmed LOOP product rules.

## Opening

> Today I will show one complete farmer story. KiliMax digitizes cooperative milk operations, while LOOP provides the optional financial service. We begin with the evidence behind the milk delivery, not with a loan application.

## 1. Field collection

> This is the field collection step. The cooperative agent identifies the farmer and records the milk quantity at the collection point. We deliberately keep this as a draft because field data alone is not finance-ready. It records what happened in the field, while the cooperative office remains responsible for the final confirmation.

## 2. Cooperative verification

> When the milk reaches the cooperative, office staff perform the second check. They confirm quantity, quality, and the price per litre. If the confirmed quantity differs from the field record, the system keeps both values and requires a reason. Only after this step can the delivery create a confirmed farmer payable. This is the key control point that makes the operating data usable for finance.

## 3. Farmer payable

> Here the verified milk value becomes the farmer payable. This is what the cooperative owes the farmer; it is not yet a loan. KiliMax can expose the confirmed payable to LOOP for eligibility assessment. In this concept, the maximum advance is shown as 50 percent of the confirmed payable. We also show that a farmer with pending KYC cannot receive an offer, even when milk value has already been recorded.

## 4. Farmer USSD opt-in

> The farmer now decides whether to take an advance. USSD works on a basic phone and does not require mobile internet. The farmer can wait for the normal settlement and pay no LOOP fee, or actively opt in and choose an amount within the available limit. In this demo, a KES 3,000 gross advance has a 5 percent facility fee of KES 150 withheld before disbursement, so the farmer receives KES 2,850. This calculation is a demo assumption and remains configurable pending LOOP's written product rules.

## 5. LOOP integration

> KiliMax does not rebuild LOOP's banking ledger. LOOP remains responsible for KYC, credit decisions, disbursement, and the loan account. After disbursement, LOOP sends a callback containing the farmer reference, loan ID, gross amount, fee, net amount, and status. KiliMax links that result back to the farmer payable so the cooperative knows exactly what to deduct during settlement.

## 6. Settlement and check-off

> At the normal milk settlement, the buyer pays the cooperative. The cooperative checks off the KES 3,000 advance amount and remits it to LOOP, then pays the farmer the remaining milk balance. The system reconciles the cooperative deduction with the LOOP loan record and closes the cycle. This page brings the business flow, money flow, and data flow together.

## 7. AI operations copilot

> This page shows how AI can help a cooperative manager decide what needs attention first. It reads the current operating state and highlights three explainable signals: deliveries that still need verification before financing, a farmer blocked by pending KYC, and quantity adjustments that may need monitoring by route or agent. Every recommendation shows its source evidence and links back to the normal workflow. AI does not confirm deliveries or make LOOP credit decisions. Paper recognition remains an optional lower-page tool for migration, historical backfill, or recovery when a cooperative still has paper records; teams already using the field app do not enter the same delivery twice.

Optional actions: Continue to paper import → Run AI extraction → Confirm the low-confidence value → Import as drafts for cooperative review.

## Closing

> The value of the solution is not simply putting a paper form on a screen. KiliMax turns cooperative operations into verified, traceable, finance-ready payables. Farmers gain optional access to earlier cash, cooperatives reduce paper errors and settlement disputes, and LOOP can offer finance using stronger operating evidence. The product rules and API details remain configurable until LOOP confirms the final specification.

## Sales wording guardrails

- The field app is the standard capture path. AI paper import is an optional migration, backfill, and recovery concept; it does not require duplicate entry or claim production OCR, credit scoring, or model accuracy.
- The 50% maximum limit and 5% up-front facility fee are current demo assumptions.
- Call the 5% charge a `facility fee`, not interest, unless LOOP confirms different wording.
- KiliMax manages cooperative operations and evidence; LOOP owns KYC, credit decisions, disbursement, and the loan ledger.
- A field draft cannot trigger financing until cooperative verification is complete.
