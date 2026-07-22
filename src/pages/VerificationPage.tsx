import {
  ArrowRight,
  CheckCircle,
  ClipboardText,
  Drop,
  Sparkle,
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
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { StatusBadge } from "../components/StatusBadge";
import { useDemo } from "../store/DemoContext";
import { localizeRoute, useLanguage } from "../i18n/LanguageContext";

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
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedBatchId = searchParams.get("batch") ?? "";
  const allPending = useMemo(
    () =>
      state.collections.filter(
        (item) =>
          item.status === "Pending verification" &&
          item.cooperativeId === state.cooperatives[0]?.id,
      ),
    [state.collections, state.cooperatives],
  );
  const importedPending = useMemo(
    () =>
      requestedBatchId
        ? allPending.filter((item) => item.importBatchId === requestedBatchId)
        : [],
    [allPending, requestedBatchId],
  );
  const isImportedBatchView =
    searchParams.get("source") === "ai" && importedPending.length > 0;
  const pending = isImportedBatchView ? importedPending : allPending;
  const [selectedId, setSelectedId] = useState(pending[0]?.id ?? "");
  const selected = pending.find((item) => item.id === selectedId) ?? pending[0];
  const farmer = state.farmers.find((item) => item.id === selected?.farmerId);
  const [confirmedLitres, setConfirmedLitres] = useState(
    String(selected?.fieldLitres ?? 0),
  );
  const [grade, setGrade] = useState<"A" | "B" | "Rejected">("A");
  const [price, setPrice] = useState("50");
  const [reason, setReason] = useState(
    t(
      "Office reweighing and quality check completed.",
      "办公室已完成重新称量和质量检查。",
    ),
  );
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(
    null,
  );

  useEffect(() => {
    if (!pending.some((item) => item.id === selectedId)) {
      setSelectedId(pending[0]?.id ?? "");
    }
  }, [pending, selectedId]);

  useEffect(() => {
    if (!selected) return;
    setSelectedId(selected.id);
    setConfirmedLitres(String(selected.fieldLitres));
    setGrade("A");
    setPrice("50");
    setReason(
      t(
        "Office reweighing and quality check completed.",
        "办公室已完成重新称量和质量检查。",
      ),
    );
  }, [selected?.id, language]);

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
        title={t("Verify delivery before finance eligibility", "形成融资资格前复核交奶记录")}
        description={t("The cooperative office reweighs, checks quality, and confirms the payable. Field drafts never trigger an advance.", "合作社办公室重新称量、检查质量并确认应付款；现场草稿绝不会直接触发垫款。")}
      />

      {isImportedBatchView ? (
        <section className="ai-queue-banner" role="status">
          <span className="ai-queue-banner__icon">
            <Sparkle size={21} weight="fill" />
          </span>
          <div>
            <strong>{t(`${importedPending.length} AI-extracted drafts are ready for office review`, `${importedPending.length} 条 AI 提取草稿等待办公室复核`)}</strong>
            <p>{t(`Showing batch ${requestedBatchId}. These records are still drafts and cannot create payables or LOOP offers yet.`, `当前仅显示批次 ${requestedBatchId}。这些记录仍是草稿，尚不能形成应付款或 LOOP 垫款方案。`)}</p>
          </div>
          <Button appearance="secondary" onClick={() => setSearchParams({})}>
            {t(`Show all ${allPending.length} pending`, `显示全部 ${allPending.length} 条待复核记录`)}
          </Button>
        </section>
      ) : null}

      {pending.length === 0 && !confirmation ? (
        <section className="surface empty-state">
          <CheckCircle size={52} weight="fill" />
          <h2>{t("Verification queue is clear", "复核队列已清空")}</h2>
          <p>{t("Create a field record to continue the demo flow.", "请先创建一条现场记录以继续演示。")}</p>
          <Button
            appearance="primary"
            icon={<ArrowRight size={17} />}
            iconPosition="after"
            onClick={() => navigate("/field")}
          >
            {t("Open field app", "打开现场应用")}
          </Button>
        </section>
      ) : (
        <div className="verification-layout">
          <section className="surface verification-queue">
            <div className="section-heading section-heading--compact">
              <div>
                <h2>{t("Waiting for review", "等待复核")}</h2>
                <p>
                  {t(
                    `${pending.length} ${pending.length === 1 ? "record needs" : "records need"} an office decision.`,
                    `${pending.length} 条记录需要办公室决定。`,
                  )}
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
                      {collection.source === "AI extraction" ? (
                        <span className="verification-source-badge">
                          <Sparkle size={12} weight="fill" /> {t("AI extracted", "AI 提取")}
                        </span>
                      ) : null}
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
                <h2>{t("Payable confirmed", "应付款已确认")}</h2>
                <p>
                  {t(
                    `${confirmation.farmerName}'s delivery is now eligible for LOOP to evaluate.`,
                    `${confirmation.farmerName} 的交奶记录现在可以交由 LOOP 评估。`,
                  )}
                </p>
                <div className="confirmation-summary">
                  <span>
                    <small>{t("Confirmed quantity", "确认数量")}</small>
                    <strong>{confirmation.litres} L</strong>
                  </span>
                  <span>
                    <small>{t("Confirmed payable", "确认应付款")}</small>
                    <strong>{formatKes(confirmation.payable)}</strong>
                  </span>
                </div>
                <Button
                  appearance="primary"
                  icon={<ArrowRight size={17} />}
                  iconPosition="after"
                  onClick={() => navigate("/coop/payables")}
                >
                  {t("View farmer payables", "查看奶农应付款")}
                </Button>
              </div>
            ) : (
              <form onSubmit={submitVerification}>
                <div className="detail-header">
                  <div>
                    <div className="detail-header__meta">
                      <span>{selected?.id}</span>
                      {selected?.source === "AI extraction" ? (
                        <span className="verification-source-badge">
                          <Sparkle size={12} weight="fill" /> {t("AI extracted", "AI 提取")}
                        </span>
                      ) : null}
                    </div>
                    <h2>{farmer?.name}</h2>
                    <p>
                      {farmer?.memberNumber}, {selected ? localizeRoute(selected.route, language) : ""}. {t("Collected by", "采集人：")} {selected?.agentName}.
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
                      <small>{selected?.source === "AI extraction" ? t("Original AI-extracted draft", "原始 AI 提取草稿") : t("Original field record", "原始现场记录")}</small>
                      <strong>{selected?.fieldLitres} {t("litres", "升")}</strong>
                    </span>
                  </div>
                  <p>
                    {selected?.source === "AI extraction"
                      ? t(`Imported from ${selected.importBatchId}. The extracted value stays immutable for audit even if the office confirms a different amount.`, `导入自 ${selected.importBatchId}。即使办公室确认了不同数量，AI 提取原值也不会被覆盖，以便审计。`)
                      : t("This value remains immutable for audit, even when the office confirms a different amount.", "即使办公室确认了不同数量，该原始值也不会被覆盖，以便审计。")}
                  </p>
                </div>

                <div className="form-grid">
                  <Field label={t("Office-confirmed quantity", "办公室确认数量")} required>
                    <Input
                      value={confirmedLitres}
                      onChange={(_, data) => setConfirmedLitres(data.value)}
                      type="number"
                      min={0}
                      contentAfter={t("litres", "升")}
                    />
                  </Field>
                  <Field label={t("Quality grade", "质量等级")} required>
                    <Select
                      value={grade}
                      onChange={(event) =>
                        setGrade(event.target.value as "A" | "B" | "Rejected")
                      }
                    >
                      <option value="A">{t("Grade A", "A 级")}</option>
                      <option value="B">{t("Grade B", "B 级")}</option>
                      <option value="Rejected">{t("Rejected", "拒收")}</option>
                    </Select>
                  </Field>
                  <Field label={t("Price per litre", "每升价格")} required>
                    <Input
                      value={price}
                      onChange={(_, data) => setPrice(data.value)}
                      type="number"
                      min={0}
                      contentBefore="KES"
                    />
                  </Field>
                  <div className="calculated-field">
                    <span>{t("Calculated payable", "计算应付款")}</span>
                    <strong>{formatKes(payable)}</strong>
                  </div>
                </div>

                {variance !== 0 ? (
                  <div className="variance-notice">
                    <WarningCircle size={19} weight="fill" />
                    <p>
                      {t(
                        `Quantity variance: ${variance > 0 ? "+" : ""}${variance} L. Record a reason before confirmation.`,
                        `数量差异：${variance > 0 ? "+" : ""}${variance} 升。确认前请填写原因。`,
                      )}
                    </p>
                  </div>
                ) : null}

                <Field label={t("Verification note", "复核说明")} required>
                  <Textarea
                    value={reason}
                    onChange={(_, data) => setReason(data.value)}
                    resize="vertical"
                  />
                </Field>

                <div className="form-actions">
                  <Button type="button" appearance="secondary">
                    {t("Save for later", "稍后处理")}
                  </Button>
                  <Button type="submit" appearance="primary">
                    {t("Confirm payable", "确认应付款")}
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
