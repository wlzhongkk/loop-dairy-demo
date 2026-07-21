import {
  ArrowRight,
  Bank,
  CheckCircle,
  Clock,
  Drop,
  Receipt,
  Sparkle,
  WarningCircle,
} from "@phosphor-icons/react";
import { Button } from "@fluentui/react-components";
import { useNavigate } from "react-router-dom";
import { Metric } from "../components/Metric";
import { PageHeader } from "../components/PageHeader";
import { StatusBadge } from "../components/StatusBadge";
import { useDemo } from "../store/DemoContext";

function formatKes(value: number) {
  return `KES ${value.toLocaleString("en-KE")}`;
}

export function OverviewPage() {
  const { state } = useDemo();
  const navigate = useNavigate();
  const pending = state.collections.filter(
    (item) => item.status === "Pending verification",
  );
  const confirmedToday = state.collections.filter(
    (item) => item.status === "Confirmed",
  );
  const grossPayable = state.farmers.reduce(
    (sum, farmer) => sum + farmer.monthlyPayable,
    0,
  );
  const outstanding = state.advances
    .filter((item) => item.status === "Disbursed")
    .reduce((sum, item) => sum + item.grossAmount, 0);

  return (
    <div className="page">
      <PageHeader
        title="Morning operations at a glance"
        description="Follow each milk delivery from field capture to a verified payable and a recoverable farmer advance."
        actions={
          <Button
            appearance="primary"
            icon={<ArrowRight size={17} />}
            iconPosition="after"
            onClick={() => navigate("/collections")}
          >
            Start demo flow
          </Button>
        }
      />

      <section className="ai-overview-strip">
        <div className="ai-overview-strip__icon">
          <Sparkle size={20} weight="fill" />
        </div>
        <div>
          <strong>New concept: AI-assisted cooperative operations</strong>
          <span>Digitize paper milk sheets and surface explainable exceptions.</span>
        </div>
        <Button
          appearance="subtle"
          icon={<ArrowRight size={16} />}
          iconPosition="after"
          onClick={() => navigate("/ai-workbench")}
        >
          Open AI workbench
        </Button>
      </section>

      <section className="metrics-grid" aria-label="Key metrics">
        <Metric
          label="Collected today"
          value={`${state.collections.reduce((sum, item) => sum + item.fieldLitres, 0)} L`}
          detail={`${state.collections.length} field records`}
          icon={<Drop size={21} weight="fill" />}
        />
        <Metric
          label="Awaiting verification"
          value={String(pending.length)}
          detail="Office review required"
          icon={<Clock size={21} />}
        />
        <Metric
          label="Farmer payables"
          value={formatKes(grossPayable)}
          detail="Current sample cycle"
          icon={<Receipt size={21} />}
        />
        <Metric
          label="Outstanding advances"
          value={formatKes(outstanding)}
          detail={`${state.advances.filter((item) => item.status === "Disbursed").length} active loans`}
          icon={<Bank size={21} />}
        />
      </section>

      <div className="overview-grid">
        <section className="surface process-surface">
          <div className="section-heading">
            <div>
              <h2>Today&apos;s milk flow</h2>
              <p>The normal path is visible as one continuous operating chain.</p>
            </div>
            <span className="section-count">{state.collections.length} records</span>
          </div>

          <div className="process-rail">
            <div className="process-step process-step--complete">
              <span className="process-step__number">1</span>
              <div>
                <strong>Field capture</strong>
                <span>{state.collections.length} records submitted</span>
              </div>
            </div>
            <div className="process-step process-step--active">
              <span className="process-step__number">2</span>
              <div>
                <strong>Cooperative verification</strong>
                <span>{pending.length} need quantity and quality review</span>
              </div>
            </div>
            <div className="process-step">
              <span className="process-step__number">3</span>
              <div>
                <strong>Payable confirmed</strong>
                <span>{confirmedToday.length} records are finance-ready</span>
              </div>
            </div>
            <div className="process-step">
              <span className="process-step__number">4</span>
              <div>
                <strong>Farmer opt-in</strong>
                <span>{state.advances.length} USSD requests completed</span>
              </div>
            </div>
            <div className="process-step">
              <span className="process-step__number">5</span>
              <div>
                <strong>Check-off and reconcile</strong>
                <span>{state.settledFarmerIds.length} farmer cycles cleared</span>
              </div>
            </div>
          </div>
        </section>

        <section className="surface action-surface">
          <div className="section-heading">
            <div>
              <h2>Action queue</h2>
              <p>Only items that need a cooperative decision.</p>
            </div>
          </div>

          <div className="action-list">
            {pending.length > 0 ? (
              pending.slice(0, 3).map((collection) => {
                const farmer = state.farmers.find(
                  (item) => item.id === collection.farmerId,
                );
                return (
                  <button
                    className="action-row"
                    type="button"
                    key={collection.id}
                    onClick={() => navigate("/verification")}
                  >
                    <span className="action-row__icon action-row__icon--warning">
                      <WarningCircle size={19} />
                    </span>
                    <span>
                      <strong>{farmer?.name}</strong>
                      <small>
                        {collection.fieldLitres} L from {collection.route}
                      </small>
                    </span>
                    <ArrowRight size={17} />
                  </button>
                );
              })
            ) : (
              <div className="compact-empty">
                <CheckCircle size={24} weight="fill" />
                <strong>Verification queue is clear</strong>
                <span>New field records will appear here.</span>
              </div>
            )}

            {state.advances.some((item) => item.status === "Disbursed") ? (
              <button
                className="action-row"
                type="button"
                onClick={() => navigate("/settlement")}
              >
                <span className="action-row__icon">
                  <Bank size={19} />
                </span>
                <span>
                  <strong>Prepare settlement check-off</strong>
                  <small>One or more advances can be reconciled.</small>
                </span>
                <ArrowRight size={17} />
              </button>
            ) : null}
          </div>
        </section>
      </div>

      <section className="surface activity-surface">
        <div className="section-heading">
          <div>
            <h2>Recent activity</h2>
            <p>Every important handoff is recorded for audit and follow-up.</p>
          </div>
        </div>
        <div className="activity-table" role="table" aria-label="Recent activity">
          {state.activities.slice(0, 6).map((activity) => (
            <div className="activity-table__row" role="row" key={activity.id}>
              <span className="activity-time" role="cell">
                {activity.timestamp}
              </span>
              <span className="activity-main" role="cell">
                <strong>{activity.title}</strong>
                <small>{activity.detail}</small>
              </span>
              <span role="cell">
                <StatusBadge
                  status={
                    activity.type === "advance"
                      ? "Disbursed"
                      : activity.type === "settlement"
                        ? "Repaid"
                        : activity.type === "verification"
                          ? "Confirmed"
                          : "Synced"
                  }
                />
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
