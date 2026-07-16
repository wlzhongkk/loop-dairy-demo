import {
  ArrowRight,
  CheckCircle,
  ClipboardText,
  Drop,
  WarningCircle,
} from "@phosphor-icons/react";
import {
  Button,
  Field,
  Input,
  Select,
  Textarea,
} from "@fluentui/react-components";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { StatusBadge } from "../components/StatusBadge";
import { useDemo } from "../store/DemoContext";

function formatKes(value: number) {
  return `KES ${value.toLocaleString("en-KE")}`;
}

interface ConfirmationResult {
  farmerName: string;
  litres: number;
  payable: number;
}

export function VerificationPage() {
  const { state, confirmCollection } = useDemo();
  const navigate = useNavigate();
  const pending = useMemo(
    () =>
      state.collections.filter(
        (item) => item.status === "Pending verification",
      ),
    [state.collections],
  );
  const [selectedId, setSelectedId] = useState(pending[0]?.id ?? "");
  const selected = pending.find((item) => item.id === selectedId) ?? pending[0];
  const farmer = state.farmers.find((item) => item.id === selected?.farmerId);
  const [confirmedLitres, setConfirmedLitres] = useState(
    String(selected?.fieldLitres ?? 0),
  );
  const [grade, setGrade] = useState<"A" | "B" | "Rejected">("A");
  const [price, setPrice] = useState("50");
  const [reason, setReason] = useState("Office reweighing and quality check completed.");
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(
    null,
  );

  useEffect(() => {
    if (!selected) return;
    setSelectedId(selected.id);
    setConfirmedLitres(String(selected.fieldLitres));
    setGrade("A");
    setPrice("50");
    setReason("Office reweighing and quality check completed.");
  }, [selected?.id]);

  function submitVerification(event: FormEvent) {
    event.preventDefault();
    if (!selected) return;
    const result = {
      farmerName: farmer?.name ?? "Farmer",
      litres: Number(confirmedLitres),
      payable,
    };
    confirmCollection({
      collectionId: selected.id,
      confirmedLitres: Number(confirmedLitres),
      qualityGrade: grade,
      pricePerLitre: Number(price),
      adjustmentReason: reason,
    });
    setConfirmation(result);
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    });
  }

  const variance = selected
    ? Number(confirmedLitres) - selected.fieldLitres
    : 0;
  const payable =
    grade === "Rejected" ? 0 : Number(confirmedLitres) * Number(price);

  return (
    <div className="page">
      <PageHeader
        title="Verify delivery before finance eligibility"
        description="The cooperative office reweighs, checks quality, and confirms the payable. Field drafts never trigger an advance."
      />

      {pending.length === 0 && !confirmation ? (
        <section className="surface empty-state">
          <CheckCircle size={52} weight="fill" />
          <h2>Verification queue is clear</h2>
          <p>Create a field record to continue the demo flow.</p>
          <Button
            appearance="primary"
            icon={<ArrowRight size={17} />}
            iconPosition="after"
            onClick={() => navigate("/collections")}
          >
            Open field app
          </Button>
        </section>
      ) : (
        <div className="verification-layout">
          <section className="surface verification-queue">
            <div className="section-heading section-heading--compact">
              <div>
                <h2>Waiting for review</h2>
                <p>
                  {pending.length} {pending.length === 1 ? "record needs" : "records need"}{" "}
                  an office decision.
                </p>
              </div>
            </div>
            <div className="verification-list">
              {pending.map((collection) => {
                const itemFarmer = state.farmers.find(
                  (item) => item.id === collection.farmerId,
                );
                return (
                  <button
                    type="button"
                    className={`verification-item${collection.id === selected?.id ? " verification-item--active" : ""}`}
                    key={collection.id}
                    onClick={() => {
                      setSelectedId(collection.id);
                      setConfirmation(null);
                    }}
                  >
                    <span className="verification-item__icon">
                      <Drop size={19} weight="fill" />
                    </span>
                    <span>
                      <strong>{itemFarmer?.name}</strong>
                      <small>
                        {collection.id}, {collection.fieldLitres} L
                      </small>
                    </span>
                    <StatusBadge status={collection.status} />
                  </button>
                );
              })}
            </div>
          </section>

          <section className="surface verification-detail">
            {confirmation ? (
              <div className="verification-success" role="status">
                <CheckCircle size={48} weight="fill" />
                <h2>Payable confirmed</h2>
                <p>
                  {confirmation.farmerName}&apos;s delivery is now eligible for
                  LOOP to evaluate.
                </p>
                <div className="confirmation-summary">
                  <span>
                    <small>Confirmed quantity</small>
                    <strong>{confirmation.litres} L</strong>
                  </span>
                  <span>
                    <small>Confirmed payable</small>
                    <strong>{formatKes(confirmation.payable)}</strong>
                  </span>
                </div>
                <Button
                  appearance="primary"
                  icon={<ArrowRight size={17} />}
                  iconPosition="after"
                  onClick={() => navigate("/payables")}
                >
                  View farmer payables
                </Button>
              </div>
            ) : (
              <form onSubmit={submitVerification}>
                <div className="detail-header">
                  <div>
                    <span>{selected?.id}</span>
                    <h2>{farmer?.name}</h2>
                    <p>
                      {farmer?.memberNumber}, {selected?.route}. Collected by{" "}
                      {selected?.agentName}.
                    </p>
                  </div>
                  <StatusBadge status="Pending verification" />
                </div>

                <div className="source-record">
                  <div>
                    <span className="source-record__icon">
                      <ClipboardText size={20} />
                    </span>
                    <span>
                      <small>Original field record</small>
                      <strong>{selected?.fieldLitres} litres</strong>
                    </span>
                  </div>
                  <p>
                    This value remains immutable for audit, even when the office
                    confirms a different amount.
                  </p>
                </div>

                <div className="form-grid">
                  <Field label="Office-confirmed quantity" required>
                    <Input
                      value={confirmedLitres}
                      onChange={(_, data) => setConfirmedLitres(data.value)}
                      type="number"
                      min={0}
                      contentAfter="litres"
                    />
                  </Field>
                  <Field label="Quality grade" required>
                    <Select
                      value={grade}
                      onChange={(event) =>
                        setGrade(event.target.value as "A" | "B" | "Rejected")
                      }
                    >
                      <option value="A">Grade A</option>
                      <option value="B">Grade B</option>
                      <option value="Rejected">Rejected</option>
                    </Select>
                  </Field>
                  <Field label="Price per litre" required>
                    <Input
                      value={price}
                      onChange={(_, data) => setPrice(data.value)}
                      type="number"
                      min={0}
                      contentBefore="KES"
                    />
                  </Field>
                  <div className="calculated-field">
                    <span>Calculated payable</span>
                    <strong>{formatKes(payable)}</strong>
                  </div>
                </div>

                {variance !== 0 ? (
                  <div className="variance-notice">
                    <WarningCircle size={19} weight="fill" />
                    <p>
                      Quantity variance: {variance > 0 ? "+" : ""}
                      {variance} L. Record a reason before confirmation.
                    </p>
                  </div>
                ) : null}

                <Field label="Verification note" required>
                  <Textarea
                    value={reason}
                    onChange={(_, data) => setReason(data.value)}
                    resize="vertical"
                  />
                </Field>

                <div className="form-actions">
                  <Button type="button" appearance="secondary">
                    Save for later
                  </Button>
                  <Button type="submit" appearance="primary">
                    Confirm payable
                  </Button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
