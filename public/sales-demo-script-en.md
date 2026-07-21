# LOOP Dairy Demo | English Word-for-Word Script

Public demo: <https://wlzhongkk.github.io/loop-dairy-demo/>

## Before the demo

1. Open the demo and select **Reset sample data**.
2. Keep the interface in English.
3. Open **Demo guide** and follow the sequence below.
4. Do not present demo assumptions as confirmed LOOP product rules.

## Opening

> Today I will show one complete farmer story. KiliMax digitizes cooperative milk operations, while LOOP provides the optional financial service. We begin with the evidence behind the milk delivery, not with a loan application.

## 1. AI workbench

> This first page shows an AI concept for cooperatives that still use paper records. We run extraction on one sample milk sheet. The system finds three rows, but it does not trust every value automatically. One 31-litre entry has lower confidence, so a staff member must confirm it. After approval, the three records move into the cooperative verification queue. Notice that the queue changes from two records to five. They are still drafts: no farmer payable or LOOP offer has been created. The principle is simple: AI prepares, people confirm, and LOOP decides.

Actions: Run AI extraction → Confirm 31 L → Approve and import 3 drafts → Review the 3 new records.

## 2. Field collection

> This is the field collection step. The cooperative agent identifies the farmer and records the milk quantity at the collection point. We deliberately keep this as a draft because field data alone is not finance-ready. It records what happened in the field, while the cooperative office remains responsible for the final confirmation.

## 3. Cooperative verification

> When the milk reaches the cooperative, office staff perform the second check. They confirm quantity, quality, and the price per litre. If the confirmed quantity differs from the field record, the system keeps both values and requires a reason. Only after this step can the delivery create a confirmed farmer payable. This is the key control point that makes the operating data usable for finance.

## 4. Farmer payable

> Here the verified milk value becomes the farmer payable. This is what the cooperative owes the farmer; it is not yet a loan. KiliMax can expose the confirmed payable to LOOP for eligibility assessment. In this concept, the maximum advance is shown as 50 percent of the confirmed payable. We also show that a farmer with pending KYC cannot receive an offer, even when milk value has already been recorded.

## 5. Farmer USSD opt-in

> The farmer now decides whether to take an advance. USSD works on a basic phone and does not require mobile internet. The farmer can wait for the normal settlement and pay no LOOP fee, or actively opt in and choose an amount within the available limit. In this demo, a KES 3,000 gross advance has a 5 percent facility fee of KES 150 withheld before disbursement, so the farmer receives KES 2,850. This calculation is a demo assumption and remains configurable pending LOOP's written product rules.

## 6. LOOP integration

> KiliMax does not rebuild LOOP's banking ledger. LOOP remains responsible for KYC, credit decisions, disbursement, and the loan account. After disbursement, LOOP sends a callback containing the farmer reference, loan ID, gross amount, fee, net amount, and status. KiliMax links that result back to the farmer payable so the cooperative knows exactly what to deduct during settlement.

## 7. Settlement and check-off

> At the normal milk settlement, the buyer pays the cooperative. The cooperative checks off the KES 3,000 advance amount and remits it to LOOP, then pays the farmer the remaining milk balance. The system reconciles the cooperative deduction with the LOOP loan record and closes the cycle. This page brings the business flow, money flow, and data flow together.

## Closing

> The value of the solution is not simply putting a paper form on a screen. KiliMax turns cooperative operations into verified, traceable, finance-ready payables. Farmers gain optional access to earlier cash, cooperatives reduce paper errors and settlement disputes, and LOOP can offer finance using stronger operating evidence. The product rules and API details remain configurable until LOOP confirms the final specification.

## Sales wording guardrails

- AI is a concept interaction; it does not claim production OCR, credit scoring, or model accuracy.
- The 50% maximum limit and 5% up-front facility fee are current demo assumptions.
- Call the 5% charge a `facility fee`, not interest, unless LOOP confirms different wording.
- KiliMax manages cooperative operations and evidence; LOOP owns KYC, credit decisions, disbursement, and the loan ledger.
- A field draft cannot trigger financing until cooperative verification is complete.
