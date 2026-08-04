# LOOP Dairy Demo | Current Customer Word-for-Word Script

Public demo: <https://wlzhongkk.github.io/loop-dairy-demo/>

This script follows the current demo pages, labels, actions and sample records. The presenter can read it while clicking through the product. If the customer wants more detail, open the linked workspace page rather than inventing a backend rule.

## Before the demo

1. Open the public demo. It starts in English; switch to Chinese only for an internal review.
2. From the home page, click **Open cooperative system**, then click **Reset sample data** at the bottom of the cooperative sidebar.
3. Use the same sample chain throughout: Githunguri Dairy Cooperative, Mary Wanjiku, COL-2471, PAY-1042-JUL26, KES 10,000 and ADV-5297.
4. Recommended order: Three-flow map → Business flow → Information flow → Money flow → Cooperative Operations → Field Agent App → Milk Intake → Verification → Purchase Receipt and Farmer Payables → Farmer USSD → LOOP Connection → Settlement Batch → Repayment Reconciliation → Smart Exception Center.

## 0. Three-flow map: establish the whole solution first

**Click:** Home → **Start with solution flows** → **Business flow**.

> We will not start with an isolated page. We will start with the three-flow map. The business flow follows the physical milk and the changes in responsibility; the information flow shows who records each step, which system confirms it, and what data crosses into LOOP; and the money flow shows LOOP disbursement, cooperative settlement, check-off and repayment.

> These are not three unrelated processes. They are three views of the same transaction. The system nodes on the map open the corresponding product pages, so this map becomes the navigation spine for the rest of the demo.

**Click:** **Business flow**.

> The business flow starts with physical milk and responsibility. The farmer hands over fresh milk, the field team records it under a cooperative-published run and brings it back, and the cooperative completes arrival, reweighing, quality inspection and purchase receipt posting. Accepted milk enters an inventory lot and is dispatched to the processor. The important point is not only the quantity; it is who receives, who confirms and who handles a variance at each stage.

**Click:** the Business flow system nodes for **Field App**, **Milk intake**, **Verification** and **Inventory lot** as needed, then return to the map and select **Information flow**.

> The information flow shows how the same business is recorded and exchanged. KiliMax owns the farmer relationship, collection records, reweighing, quality, purchase receipts, inventory and payables. LOOP owns onboarding and KYC, eligibility, offers, the loan account and repayment status. KiliMax sends verified operating data to LOOP, and LOOP returns the financial results so the cooperative can link them back to the payable and settlement.

**Click:** **Money flow**.

> The money flow shows the final control relationship: LOOP provides the farmer advance, the processor settles with the cooperative, the cooperative uses the approved settlement allocation to reserve the LOOP check-off and pay the farmer residual, and the repayment result is matched back to LOOP. The exact account, payment rail and API contract remain subject to LOOP’s formal rules; this view shows what the product must close.

> Now we will leave the map and open the real operating surfaces, starting with the cooperative’s daily work.

## 1. Home page: explain the product suite

**Click:** Home → **Open cooperative system**.

> This is a complete dairy cooperative product demo. It is not only a lending screen. It brings together the cooperative operations web, the field collection app, the farmer USSD channel, the optional farmer app, and the data exchange between KiliMax and LOOP. We will follow one farmer delivery through payable creation, advance request and settlement.

> In the product boundary shown here, KiliMax owns cooperative operations, field evidence, farmer channels, business references and reconciliation visibility. LOOP owns KYC, finance eligibility, offers, the lending ledger, disbursement and repayment truth.

## 2. Cooperative Operations: see what needs attention today

**Current page:** **Morning milk operations**.

> This is the cooperative manager’s daily operating workspace. The four headline figures show milk collected today, records waiting for verification, farmer payables and outstanding advances. This is an operating system for the cooperative team, not a finance-process slideshow.

> The transport runs show milk moving back from each route to the cooperative. The smart exception priorities tell the manager what to handle first: records that cannot be posted yet, a farmer blocked from receiving a LOOP offer because KYC is still pending, and a repayment amount that needs review.

> The transaction passport at the bottom links the same business story across the field collection, confirmed payable, LOOP advance and repayment. It shows references across systems; it does not replace the LOOP lending ledger.

**Click:** **Collection runs** in the sidebar or **Open register**.

## 3. Collection runs: the cooperative publishes work first

**Current page:** **Daily collection runs and route setup**.

> The field agent does not simply open the app and start collecting. The cooperative first creates a daily collection run from a route, shift, assigned owner, planned farmers and planned litres.

> When we click **Create collection run**, the system copies defaults from the route setup. Publishing creates assigned work only; it does not create a milk collection record. The assigned field person must accept the work before execution starts.

**Optional click:** Open **Route setup**, show the route master data, then return to **Today’s collection runs**.

## 4. Field Agent App: accept the task, then capture each farmer

**Click:** Home → **Field Agent App**, or the top-right **Switch product** menu → **Field Agent App**.

> This is the mobile experience for field collection staff. The first screen is **My tasks**, where the agent sees work published by the cooperative. The agent accepts the assigned run before starting the route.

**Click:** Select a run, then show **Accept task** → **Start collection run** → **Open milk capture**.

> In milk capture, the agent selects the farmer and records the quantity measured at the farmer location. The record is linked to the current collection run. This is a draft record because it represents the field observation, not the cooperative’s final accepted quantity.

> The draft inherits the run, route, agent and time context. It cannot directly trigger finance and it does not create the final farmer payable. When the route is complete, the agent can review the run summary and confirm loading for the return journey.

> The same person may collect and transport. If another person takes over, both people can confirm the handover within the same run.

## 5. Milk Intake: reconcile the run and release its records

**Click:** Cooperative sidebar → **Milk intake**.

> This page does not re-enter the milk. It confirms that a collection run has arrived at the cooperative. The workspace shows the transport run, container count, run litres and every linked collection record.

> Arrival confirmation is a handover control. It does not change the milk quantity and it does not approve finance. After the cooperative confirms arrival, the linked records are released into the reweigh and quality queue.

**Click:** **Confirm cooperative arrival**, then **Release records to verification** or **Open verification queue**.

## 6. Verification: reweigh, quality inspection and purchase receipt posting

**Current page:** **Milk records** or **Verification**.

> This is the actual processing workspace for one collection record. It has three stages: reweigh, quality inspection and purchase receipt posting.

> During reweighing, the system keeps both the field quantity and the cooperative-confirmed quantity. For example, the field record may show 120 litres while the cooperative confirms 118 litres. The original value is not overwritten; the difference and the reason are retained.

> During quality inspection, the cooperative records the test result and chooses whether to accept or reject the delivery. For the normal path, click **Accept and continue**. If the delivery is rejected, the system creates a rejection path and does not post inventory or a farmer payable. For today, we continue with the accepted path.

> The final stage is **Purchase receipt posting**. One posting creates two operational effects: the accepted milk enters the cooperative inventory lot, and the accepted value is added to the farmer payable ledger. The farmer payable is therefore generated from the purchase receipt; it is not typed into existence manually.

**Click:** **Complete reweigh** → **Accept and continue** → **Post purchase receipt**.

## 7. Farmer Payables: the payable comes from posted receipts

**Click:** Cooperative sidebar → **Farmer payables**.

> This is the cooperative’s farmer payable ledger. Each row is a farmer’s payable for the current settlement cycle. The table shows gross payable, the LOOP check-off already reserved, the net amount available for the farmer and the current status.

> For Mary Wanjiku, the confirmed payable is KES 10,000. The system has already reserved a KES 3,000 LOOP check-off, so the net farmer payable is KES 7,000. The source purchase receipt lines can be traced back to the GRN and the collection record. The LOOP linkage only displays the financial result; it does not replace LOOP as the financial source of truth.

> KES 10,000 is what the cooperative owes the farmer. It is not yet a loan. A LOOP advance appears only after the operational data is ready, the farmer has completed the required authorization and KYC path, and the farmer actively applies.

## 8. Farmer USSD: consent, offer and farmer opt-in

**Optional first-time activation:** Click **LOOP onboarding** and open the USSD activation flow, or open the optional farmer app onboarding flow.

> For a first-time LOOP user, the cooperative can invite and assist, but it cannot accept the farmer’s authorization on the farmer’s behalf. The farmer reviews what identity, payment and confirmed milk data will be shared, confirms with the registered mobile OTP, and submits the KYC journey. KiliMax records consent and transmits the authorized data; LOOP owns customer matching, KYC and the financial decision.

**Click:** Return to the normal **Farmer USSD** advance page.

> Now we are looking at a farmer who has already reached the finance journey. USSD works on a basic phone and does not require mobile internet, although it still requires cellular network access. The farmer can view the confirmed milk payable and the available amount, or choose not to apply and wait for normal settlement.

> If the farmer actively applies, this demo uses KES 3,000 as the example request. The 5 percent facility fee is KES 150, leaving KES 2,850 before any transaction charge. The page separately shows the transaction charge as **to be confirmed**, so KES 2,850 must not be described as the final amount received.

**Click:** **Jump to offer** → keep or select **KES 3,000** → **Accept terms**.

> The demo then shows a successful request and the ADV-5297 advance record. The actual fee, payment channel, terms and API behavior remain subject to LOOP’s formal product rules.

## 9. LOOP Connection: inspect the callback without rebuilding the lending ledger

**Click:** **Inspect LOOP callback** after the request, or open **LOOP connection** from the cooperative sidebar.

> This is the cross-system message view, not another banking ledger. On the KiliMax and cooperative side are farmer identity, draft and confirmed delivery, quality, purchase receipt, payable and check-off records. On the LOOP side are onboarding and KYC, eligibility and offer, farmer opt-in, the loan account, disbursement and repayment status.

> The demo event stream includes payable.confirmed, offer.available and loan.disbursed. The disbursement callback returns references such as the farmer, payable, loan ID, gross advance, facility fee, net amount and status. KiliMax links that callback back to the farmer payable so the cooperative can reserve the correct check-off during settlement.

> The AOC meaning, endpoint direction, field names, status values, idempotency and retry behavior are illustrative in this demo. The formal LOOP API documentation remains the contract.

## 10. Finance Activity: follow one case from offer to repayment

**Click:** Cooperative sidebar → **Finance activity**.

> This is the cooperative-side finance activity workbench, not the LOOP core lending ledger. It brings together the payable, offer, farmer application, disbursement callback and check-off status so the cooperative knows what should happen next.

> The selected case shows one linked lifecycle: eligibility, LOOP offer, farmer application, disbursement callback, and finally check-off and repayment. LOOP remains the source of truth for the financial status and loan balance.

## 11. Settlement batch: the system assembles the allocation automatically

**Click:** **Review settlement batch** from Finance activity, or **Review in settlement batch** from Farmer payables.

> This is an automatically generated settlement batch, not a second manual deduction screen. The system assembles posted farmer payables, reserved LOOP check-offs and residual farmer payouts into one batch.

> An authorised cooperative user reviews whether the allocation is balanced. For Mary Wanjiku, KES 10,000 is split into a KES 3,000 LOOP check-off and a KES 7,000 farmer payout. Click **Approve allocation** to show the approval boundary. The demo represents the approved controlled payment service as the component that executes the money movement and returns the result; it does not claim that the browser itself moves real funds.

## 12. Repayment Reconciliation: automatic matching, exceptions only

**Click:** **Open reconciliation** from the settlement batch.

> This is not a page where finance staff re-enter a repayment. The system automatically matches the KiliMax check-off, bank payment reference, settlement batch and LOOP repayment result. Matching amounts close automatically; only pending or mismatched records require human review.

> The cooperative can see the expected repayment, the bank amount, the LOOP result and whether the finance cycle is closed. In the demo, an exception remains open and AI may suggest what to compare, but AI does not write off the difference.

## 13. Smart Exception Center: AI prioritizes and explains

**Click:** Cooperative sidebar → **Smart exception center**.

> This is the cooperative’s exception work queue. It consolidates issues from milk records, KYC, settlement and integration callbacks into open findings, urgent items, acknowledged work and resolved outcomes.

> Each finding shows the exact business record, owner, current status and reason. For example, a milk record cannot post because reweigh or quality is incomplete; a farmer cannot receive an offer because LOOP KYC is pending; or a repayment difference needs comparison across the check-off, bank reference and LOOP callback.

> AI only discovers, prioritizes and explains. People still perform reweighing, quality inspection, receipt posting and settlement approval, while LOOP still owns the financial decision. Paper recognition lower on the page is an optional migration, historical backfill and recovery tool; teams already using the Field App do not enter the same delivery twice.

## Closing

> This demo is not one collection screen and not one loan screen. It is a role-based product suite: the cooperative manages operations, field staff execute assigned work, farmers use USSD or the optional app to view records and opt in, KiliMax manages operational data and references, and LOOP manages the financial truth.

> The result is a traceable purchase receipt and farmer payable for the cooperative, an optional path for the farmer to access part of the payable earlier, and stronger verified operating evidence for LOOP’s financial service. The limits, fees and API fields shown in this demo are configurable examples; final rules remain subject to LOOP’s product and API confirmation.

## Six wording guardrails for sales

- Field staff must first accept a collection run published by the cooperative; the app does not assume that work exists.
- Field quantity is a draft. Reweigh, quality inspection and purchase receipt posting must complete before a finance-ready farmer payable exists.
- Purchase receipt posting automatically updates inventory and the farmer payable; the payable is not manually invented.
- KES 3,000, the 5 percent facility fee and KES 2,850 are demo values; the transaction charge is still shown as to be confirmed.
- KiliMax manages cooperative operations, farmer channels, linked records and reconciliation visibility; LOOP manages KYC, offers, the lending ledger, disbursement and repayment truth.
- AI supports operations and explains exceptions. It does not confirm business records or make LOOP credit decisions.
