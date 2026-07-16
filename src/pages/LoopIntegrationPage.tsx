import {
  ArrowRight,
  ArrowsLeftRight,
  CheckCircle,
  Clock,
  Database,
  WarningCircle,
} from "@phosphor-icons/react";
import { Button } from "@fluentui/react-components";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { StatusBadge } from "../components/StatusBadge";
import { useDemo } from "../store/DemoContext";

export function LoopIntegrationPage() {
  const { state } = useDemo();
  const navigate = useNavigate();
  const latestAdvance = state.advances[0];
  const farmer = state.farmers.find(
    (item) => item.id === latestAdvance?.farmerId,
  );

  const callbackPayload = latestAdvance
    ? {
        event: "loan.disbursed",
        cooperativeId: "COOP-GDC-01",
        farmerId: latestAdvance.farmerId,
        payableReference: latestAdvance.payableReference,
        loanId: latestAdvance.id,
        grossAdvance: latestAdvance.grossAmount,
        facilityFee: latestAdvance.facilityFee,
        netDisbursed: latestAdvance.netDisbursed,
        status: latestAdvance.status,
      }
    : null;

  return (
    <div className="page">
      <PageHeader
        title="Connect verified operations to LOOP through APIs"
        description="Each system keeps the objects it owns. Shared identifiers and callbacks maintain one auditable financing chain."
        actions={
          <Button
            appearance="primary"
            icon={<ArrowRight size={17} />}
            iconPosition="after"
            onClick={() => navigate("/settlement")}
            disabled={!latestAdvance}
          >
            Prepare settlement
          </Button>
        }
      />

      <section className="integration-map" aria-label="Integration ownership map">
        <div className="integration-system integration-system--kilimax">
          <div className="integration-system__icon">
            <Database size={22} />
          </div>
          <span>KiliMax / cooperative</span>
          <h2>Operational truth</h2>
          <ul>
            <li>Farmer and cooperative relationship</li>
            <li>Draft and confirmed delivery</li>
            <li>Quality, price, and payable</li>
            <li>Settlement deduction record</li>
          </ul>
        </div>
        <div className="integration-bridge">
          <ArrowsLeftRight size={28} />
          <strong>LOOP exposed APIs</strong>
          <span>Shared IDs, callbacks, retry</span>
        </div>
        <div className="integration-system integration-system--loop">
          <div className="integration-system__icon">
            <CheckCircle size={22} />
          </div>
          <span>LOOP</span>
          <h2>Financial truth</h2>
          <ul>
            <li>Farmer onboarding and KYC</li>
            <li>Eligibility and offer</li>
            <li>Opt-in and loan account</li>
            <li>Disbursement and repayment status</li>
          </ul>
        </div>
      </section>

      <div className="integration-detail-grid">
        <section className="surface event-stream">
          <div className="section-heading">
            <div>
              <h2>Event stream</h2>
              <p>Business events in the current demo state.</p>
            </div>
          </div>
          <div className="event-list">
            <div className="event-item">
              <span className="event-item__icon event-item__icon--success">
                <CheckCircle size={18} weight="fill" />
              </span>
              <div>
                <strong>payable.confirmed</strong>
                <p>Cooperative verified delivery and payable data.</p>
              </div>
              <StatusBadge status="Received" />
            </div>
            <div className="event-item">
              <span className="event-item__icon event-item__icon--success">
                <CheckCircle size={18} weight="fill" />
              </span>
              <div>
                <strong>offer.available</strong>
                <p>LOOP evaluated the confirmed payable for the farmer.</p>
              </div>
              <StatusBadge status="Received" />
            </div>
            <div className="event-item">
              <span
                className={`event-item__icon${latestAdvance ? " event-item__icon--success" : ""}`}
              >
                {latestAdvance ? (
                  <CheckCircle size={18} weight="fill" />
                ) : (
                  <Clock size={18} />
                )}
              </span>
              <div>
                <strong>loan.disbursed</strong>
                <p>
                  {latestAdvance
                    ? `${latestAdvance.id} callback linked to ${farmer?.name}.`
                    : "Waiting for a farmer to opt in through USSD."}
                </p>
              </div>
              <StatusBadge status={latestAdvance ? "Received" : "Pending"} />
            </div>
            <div className="event-item">
              <span className="event-item__icon">
                <Clock size={18} />
              </span>
              <div>
                <strong>repayment.completed</strong>
                <p>Sent after the cooperative check-off is reconciled.</p>
              </div>
              <StatusBadge
                status={latestAdvance?.status === "Repaid" ? "Received" : "Pending"}
              />
            </div>
          </div>
        </section>

        <section className="surface payload-panel">
          <div className="section-heading">
            <div>
              <h2>Latest callback</h2>
              <p>The real contract remains subject to LOOP API documentation.</p>
            </div>
          </div>
          {callbackPayload ? (
            <pre aria-label="Sample callback payload">
              {JSON.stringify(callbackPayload, null, 2)}
            </pre>
          ) : (
            <div className="payload-empty">
              <WarningCircle size={34} />
              <strong>No callback received</strong>
              <p>Complete a USSD request to populate this panel.</p>
              <Button appearance="secondary" onClick={() => navigate("/ussd")}>
                Open USSD
              </Button>
            </div>
          )}
        </section>
      </div>

      <div className="contract-note">
        <WarningCircle size={20} weight="fill" />
        <p>
          AOC meaning, endpoint direction, field names, status values, idempotency,
          and retry behavior must be confirmed from LOOP&apos;s formal API
          documentation.
        </p>
      </div>
    </div>
  );
}
