import {
  ArrowRight,
  Brain,
  CheckCircle,
  FileText,
  Lightbulb,
  MagicWand,
  Scan,
  ShieldCheck,
  Sparkle,
  WarningCircle,
} from "@phosphor-icons/react";
import { Button, Spinner } from "@fluentui/react-components";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { useDemo } from "../store/DemoContext";

type ExtractionStage = "ready" | "processing" | "review" | "imported";

const extractedRows = [
  {
    memberNumber: "MBR-1042",
    farmerId: "farmer-1042",
    farmer: "Mary Wanjiku",
    litres: 46,
    route: "North route",
    agentName: "Grace Muthoni",
    confidence: 99,
  },
  {
    memberNumber: "MBR-1187",
    farmerId: "farmer-1187",
    farmer: "Peter Otieno",
    litres: 39,
    route: "North route",
    agentName: "Grace Muthoni",
    confidence: 96,
  },
  {
    memberNumber: "MBR-1234",
    farmerId: "farmer-1234",
    farmer: "Amina Njeri",
    litres: 31,
    route: "North route",
    agentName: "Grace Muthoni",
    confidence: 84,
  },
];

function formatKes(value: number) {
  return `KES ${value.toLocaleString("en-KE")}`;
}

export function AIWorkbenchPage() {
  const { state, addDraftCollection } = useDemo();
  const navigate = useNavigate();
  const [stage, setStage] = useState<ExtractionStage>("ready");
  const [lowConfidenceConfirmed, setLowConfidenceConfirmed] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const brief = useMemo(() => {
    const pending = state.collections.filter(
      (item) => item.status === "Pending verification",
    );
    const confirmed = state.collections.filter(
      (item) => item.status === "Confirmed" && item.confirmedLitres != null,
    );
    const adjustedLitres = confirmed.reduce(
      (sum, item) => sum + Math.abs(item.fieldLitres - (item.confirmedLitres ?? 0)),
      0,
    );
    const pendingKyc = state.farmers.filter(
      (item) => item.kycStatus === "Pending",
    );
    const outstanding = state.advances
      .filter((item) => item.status === "Disbursed")
      .reduce((sum, item) => sum + item.grossAmount, 0);

    return { pending, confirmed, adjustedLitres, pendingKyc, outstanding };
  }, [state]);

  const runExtraction = () => {
    setStage("processing");
    setLowConfidenceConfirmed(false);
    timerRef.current = window.setTimeout(() => {
      setStage("review");
      timerRef.current = null;
    }, 900);
  };

  const importDrafts = () => {
    extractedRows.forEach((row) => {
      addDraftCollection({
        farmerId: row.farmerId,
        litres: row.litres,
        route: row.route,
        agentName: row.agentName,
      });
    });
    setStage("imported");
  };

  return (
    <div className="page ai-page">
      <PageHeader
        title="Turn paper records into action-ready data"
        description="AI assists with capture and prioritization while cooperative staff remain responsible for every confirmed delivery and payable."
        actions={
          <span className="ai-concept-label">
            <Sparkle size={15} weight="fill" /> Concept demo
          </span>
        }
      />

      <section className="ai-principle" aria-label="AI operating principle">
        <div className="ai-principle__icon">
          <ShieldCheck size={22} weight="fill" />
        </div>
        <div>
          <strong>AI prepares. People confirm. LOOP decides.</strong>
          <p>
            Sample intelligence only. No production OCR, credit scoring, or model
            accuracy is claimed in this concept.
          </p>
        </div>
      </section>

      <div className="ai-workbench-grid">
        <section className="surface ai-ledger-panel">
          <div className="section-heading">
            <div>
              <span className="ai-step-label">01 · Assisted digitization</span>
              <h2>Read a paper milk sheet</h2>
              <p>Convert handwriting into draft records without making it official.</p>
            </div>
            <FileText size={23} />
          </div>

          <div className="paper-ledger" aria-label="Sample paper milk collection sheet">
            <div className="paper-ledger__topline">
              <span>GITHUNGURI DAIRY</span>
              <span>16 JUL 2026</span>
            </div>
            <div className="paper-ledger__title">Morning collection · North route</div>
            <div className="paper-ledger__agent">Agent: Grace Muthoni</div>
            <div className="paper-ledger__columns">
              <span>Member</span>
              <span>Farmer</span>
              <span>Litres</span>
            </div>
            {extractedRows.map((row) => (
              <div className="paper-ledger__row" key={row.memberNumber}>
                <span>{row.memberNumber.replace("MBR-", "")}</span>
                <span>{row.farmer}</span>
                <strong className={row.confidence < 90 ? "paper-ledger__unclear" : ""}>
                  {row.litres}{row.confidence < 90 ? "?" : ""}
                </strong>
              </div>
            ))}
            <div className="paper-ledger__footer">
              <span>Collector signature</span>
              <strong>G. Muthoni</strong>
            </div>
          </div>

          <div className="ai-source-note">
            <Scan size={18} />
            <span>Sample source image · handwriting and table structure</span>
          </div>
        </section>

        <section className="surface ai-extraction-panel" aria-live="polite">
          <div className="section-heading">
            <div>
              <span className="ai-step-label">02 · Human review</span>
              <h2>Review extracted drafts</h2>
              <p>Low-confidence values must be confirmed before import.</p>
            </div>
            <MagicWand size={23} />
          </div>

          {stage === "ready" ? (
            <div className="ai-stage-empty">
              <div className="ai-stage-empty__icon">
                <Brain size={31} />
              </div>
              <strong>Sample sheet is ready</strong>
              <p>Run the concept extraction to identify farmers, litres, and route.</p>
              <Button
                appearance="primary"
                icon={<Sparkle size={17} weight="fill" />}
                onClick={runExtraction}
              >
                Run AI extraction
              </Button>
            </div>
          ) : null}

          {stage === "processing" ? (
            <div className="ai-stage-empty" role="status">
              <Spinner size="medium" />
              <strong>Reading the collection sheet</strong>
              <p>Matching member numbers and checking uncertain handwriting.</p>
            </div>
          ) : null}

          {stage === "review" || stage === "imported" ? (
            <>
              <div className="ai-extraction-summary">
                <div>
                  <strong>3</strong>
                  <span>rows found</span>
                </div>
                <div>
                  <strong>{lowConfidenceConfirmed ? "3" : "2"}</strong>
                  <span>ready</span>
                </div>
                <div className="ai-extraction-summary__warning">
                  <strong>{lowConfidenceConfirmed ? "0" : "1"}</strong>
                  <span>needs review</span>
                </div>
              </div>

              <div className="ai-extracted-table" role="table" aria-label="AI extracted milk records">
                <div className="ai-extracted-table__header" role="row">
                  <span role="columnheader">Farmer</span>
                  <span role="columnheader">Litres</span>
                  <span role="columnheader">Confidence</span>
                </div>
                {extractedRows.map((row) => {
                  const needsReview = row.confidence < 90 && !lowConfidenceConfirmed;
                  return (
                    <div
                      className={`ai-extracted-table__row${needsReview ? " ai-extracted-table__row--review" : ""}`}
                      role="row"
                      key={row.memberNumber}
                    >
                      <span role="cell">
                        <strong>{row.farmer}</strong>
                        <small>{row.memberNumber}</small>
                      </span>
                      <strong role="cell">{row.litres} L</strong>
                      <span role="cell">
                        {needsReview ? (
                          <Button
                            appearance="subtle"
                            size="small"
                            icon={<WarningCircle size={15} />}
                            onClick={() => setLowConfidenceConfirmed(true)}
                          >
                            Confirm {row.litres} L
                          </Button>
                        ) : (
                          <span className="ai-confidence">
                            <CheckCircle size={15} weight="fill" />
                            {row.confidence}%
                          </span>
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="ai-extraction-actions">
                {stage === "review" ? (
                  <Button
                    appearance="primary"
                    icon={<CheckCircle size={17} />}
                    disabled={!lowConfidenceConfirmed}
                    onClick={importDrafts}
                  >
                    Approve and import 3 drafts
                  </Button>
                ) : (
                  <Button
                    appearance="primary"
                    icon={<ArrowRight size={17} />}
                    iconPosition="after"
                    onClick={() => navigate("/verification")}
                  >
                    Review in verification queue
                  </Button>
                )}
                <span>
                  {stage === "imported"
                    ? "Imported as drafts. Cooperative verification is still required."
                    : "Approval stays disabled until the uncertain value is checked."}
                </span>
              </div>
            </>
          ) : null}
        </section>
      </div>

      <section className="surface ai-brief-panel">
        <div className="ai-brief-header">
          <div>
            <span className="ai-step-label">03 · Explainable operations brief</span>
            <h2>What needs attention this morning</h2>
            <p>Prioritized from the current sample state, with evidence shown.</p>
          </div>
          <span className="ai-brief-header__time">
            <Sparkle size={15} weight="fill" /> Generated from live demo state
          </span>
        </div>

        <div className="ai-brief-layout">
          <div className="ai-insight-list">
            <article className="ai-insight ai-insight--urgent">
              <span className="ai-insight__rank">01</span>
              <div className="ai-insight__icon">
                <WarningCircle size={20} weight="fill" />
              </div>
              <div>
                <span className="ai-insight__eyebrow">Verify before financing</span>
                <h3>{brief.pending.length} collection records still need office review</h3>
                <p>
                  These field quantities cannot create finance-ready payables until
                  the cooperative confirms quantity and quality.
                </p>
              </div>
              <Button appearance="subtle" onClick={() => navigate("/verification")}>
                Review queue
              </Button>
            </article>

            <article className="ai-insight">
              <span className="ai-insight__rank">02</span>
              <div className="ai-insight__icon">
                <ShieldCheck size={20} weight="fill" />
              </div>
              <div>
                <span className="ai-insight__eyebrow">Eligibility blocker</span>
                <h3>{brief.pendingKyc.length} farmer profile has pending KYC</h3>
                <p>
                  Amina Njeri has recorded milk value but cannot receive a LOOP offer
                  until onboarding is completed.
                </p>
              </div>
              <Button appearance="subtle" onClick={() => navigate("/payables")}>
                View farmer
              </Button>
            </article>

            <article className="ai-insight">
              <span className="ai-insight__rank">03</span>
              <div className="ai-insight__icon">
                <Lightbulb size={20} weight="fill" />
              </div>
              <div>
                <span className="ai-insight__eyebrow">Quantity pattern</span>
                <h3>{brief.adjustedLitres} L adjusted across confirmed records</h3>
                <p>
                  Preserve adjustment reasons and monitor whether the variance repeats
                  by agent or route before treating it as an operational risk.
                </p>
              </div>
              <span className="ai-insight__evidence">
                {brief.confirmed.length} confirmed records
              </span>
            </article>
          </div>

          <aside className="ai-evidence-panel">
            <div className="ai-evidence-panel__icon">
              <Brain size={22} />
            </div>
            <span className="ai-step-label">Evidence used</span>
            <h3>Every suggestion points back to operational data</h3>
            <dl>
              <div>
                <dt>Milk records</dt>
                <dd>{state.collections.length}</dd>
              </div>
              <div>
                <dt>Farmer profiles</dt>
                <dd>{state.farmers.length}</dd>
              </div>
              <div>
                <dt>Active check-off exposure</dt>
                <dd>{formatKes(brief.outstanding)}</dd>
              </div>
            </dl>
            <p>
              AI flags patterns and explains why. Cooperative staff own confirmation;
              LOOP owns credit decisions.
            </p>
          </aside>
        </div>
      </section>
    </div>
  );
}
