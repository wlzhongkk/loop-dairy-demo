import {
  ArrowRight,
  CheckCircle,
  ClipboardText,
  Drop,
  Flask,
  Package,
  Scales,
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
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { ProductBadge } from "../components/ProductBadge";
import { StatusBadge } from "../components/StatusBadge";
import { useDemo } from "../store/DemoContext";
import { localizeRoute, useLanguage } from "../i18n/LanguageContext";

type VerificationStage = "reweigh" | "quality" | "receipt";

const stageOrder: VerificationStage[] = ["reweigh", "quality", "receipt"];

function formatKes(value: number) {
  return `KES ${value.toLocaleString("en-KE")}`;
}

export function VerificationPage() {
  const { state, confirmCollection } = useDemo();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedBatchId = searchParams.get("batch") ?? "";
  const requestedCollectionId = searchParams.get("collection") ?? "";
  const requestedStage = searchParams.get("stage") as VerificationStage | null;
  const validRequestedStage = stageOrder.includes(requestedStage as VerificationStage)
    ? requestedStage as VerificationStage
    : "reweigh";
  const requestedCollection = state.collections.find(
    (item) =>
      item.id === requestedCollectionId &&
      item.cooperativeId === state.cooperatives[0]?.id,
  );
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
  const queue = requestedCollection
    ? [requestedCollection]
    : isImportedBatchView
      ? importedPending
      : allPending;
  const [selectedId, setSelectedId] = useState(queue[0]?.id ?? "");
  const selected = queue.find((item) => item.id === selectedId) ?? queue[0];
  const farmer = state.farmers.find((item) => item.id === selected?.farmerId);
  const isPosted = Boolean(selected && selected.status === "Confirmed");
  const isRejected = Boolean(selected && selected.status === "Disputed");
  const isReadOnly = isPosted || isRejected;
  const [stage, setStage] = useState<VerificationStage>(validRequestedStage);
  const [completedStages, setCompletedStages] = useState<VerificationStage[]>([]);
  const [confirmedLitres, setConfirmedLitres] = useState(
    String(selected?.confirmedLitres ?? selected?.fieldLitres ?? 0),
  );
  const [grade, setGrade] = useState<"A" | "B" | "Rejected">(
    selected?.qualityGrade ?? "A",
  );
  const [price, setPrice] = useState(String(selected?.pricePerLitre ?? 50));
  const [reason, setReason] = useState(
    t(
      "Cooperative scale confirmed a two-litre difference.",
      "合作社复称确认与现场记录相差 2 升。",
    ),
  );
  const [receiptPosted, setReceiptPosted] = useState(false);

  useEffect(() => {
    if (!queue.some((item) => item.id === selectedId)) {
      setSelectedId(queue[0]?.id ?? "");
    }
  }, [queue, selectedId]);

  useEffect(() => {
    setStage(validRequestedStage);
  }, [validRequestedStage]);

  useEffect(() => {
    if (!selected) return;
    setConfirmedLitres(
      String(selected.confirmedLitres ?? selected.fieldLitres),
    );
    setGrade(selected.qualityGrade ?? "A");
    setPrice(String(selected.pricePerLitre ?? 50));
    setReason(
      selected.adjustmentReason ??
        t(
          "Cooperative scale confirmed a two-litre difference.",
          "合作社复称确认与现场记录相差 2 升。",
        ),
    );
    setCompletedStages(
      selected.status === "Confirmed"
        ? ["reweigh", "quality", "receipt"]
        : selected.status === "Disputed"
          ? ["reweigh", "quality"]
          : [],
    );
    setReceiptPosted(selected.status === "Confirmed");
  }, [selected?.id, language]);

  function changeStage(nextStage: VerificationStage) {
    setStage(nextStage);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("stage", nextStage);
    if (selected) nextParams.set("collection", selected.id);
    setSearchParams(nextParams, { replace: true });
  }

  function completeStage(currentStage: VerificationStage) {
    if (!completedStages.includes(currentStage)) {
      setCompletedStages((current) => [...current, currentStage]);
    }
    if (currentStage === "reweigh") changeStage("quality");
    if (currentStage === "quality" && grade !== "Rejected") changeStage("receipt");
  }

  function postReceipt() {
    if (!selected) return;
    confirmCollection({
      collectionId: selected.id,
      confirmedLitres: Number(confirmedLitres),
      qualityGrade: grade,
      pricePerLitre: Number(price),
      adjustmentReason: reason,
    });
    setCompletedStages(["reweigh", "quality", "receipt"]);
    setReceiptPosted(true);
  }

  const acceptedLitres = grade === "Rejected" ? 0 : Number(confirmedLitres);
  const variance = selected ? acceptedLitres - selected.fieldLitres : 0;
  const receiptValue = acceptedLitres * Number(price);
  const monthlyPayableAfterPosting =
    (farmer?.monthlyPayable ?? 0) + (isPosted ? 0 : receiptValue);
  const recordNumber = selected?.id.replace("COL-", "") ?? "";
  const reweighId = `WGT-${recordNumber}`;
  const qualityId = `QCT-${recordNumber}`;
  const receiptId = `GRN-${recordNumber}`;
  const payableId = farmer
    ? `PAY-${farmer.memberNumber.replace(/\D/g, "")}-JUL26`
    : "PAY-PENDING";

  const stageMeta = [
    {
      id: "reweigh" as const,
      icon: Scales,
      label: t("Reweigh", "复称"),
      document: reweighId,
    },
    {
      id: "quality" as const,
      icon: Flask,
      label: t("Quality inspection", "质量检验"),
      document: qualityId,
    },
    {
      id: "receipt" as const,
      icon: Package,
      label: t("Purchase receipt", "采购入库"),
      document: receiptId,
    },
  ];

  return (
    <div className="page verification-workbench-page">
      <PageHeader
        title={t("Milk record acceptance", "收奶记录验收处理")}
        description={t(
          "This is the action view inside Milk Records. Process one field collection through reweighing, quality inspection and purchase receipt posting while preserving the linked document trail.",
          "这是“收奶记录”模块内的处理视图；将一张现场收奶单依次完成复称、质检和采购入库，并保留完整关联单据链。",
        )}
        actions={<Button appearance="secondary" onClick={() => navigate("/coop/collections")}>{t("Back to milk records", "返回收奶记录")}</Button>}
      />

      {isImportedBatchView ? (
        <section className="ai-queue-banner" role="status">
          <span className="ai-queue-banner__icon">
            <Sparkle size={21} weight="fill" />
          </span>
          <div>
            <strong>
              {t(
                `${importedPending.length} AI-extracted drafts are ready for office review`,
                `${importedPending.length} 条 AI 提取草稿等待办公室复核`,
              )}
            </strong>
            <p>
              {t(
                `Batch ${requestedBatchId} remains unposted until a cooperative user completes all acceptance stages.`,
                `批次 ${requestedBatchId} 仍未入账，必须由合作社人员完成全部验收环节。`,
              )}
            </p>
          </div>
          <Button appearance="secondary" onClick={() => setSearchParams({})}>
            {t("Show all pending", "显示全部待处理记录")}
          </Button>
        </section>
      ) : null}

      {queue.length === 0 ? (
        <section className="surface empty-state">
          <CheckCircle size={52} weight="fill" />
          <h2>{t("Acceptance queue is clear", "验收队列已清空")}</h2>
          <p>{t("Create a field record to continue.", "请先创建一条现场收奶记录。")}</p>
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
        <div className="verification-layout verification-layout--workbench">
          <section className="surface verification-queue">
            <div className="section-heading section-heading--compact">
              <div>
                <h2>{t("Acceptance queue", "验收队列")}</h2>
                <p>
                  {isReadOnly
                    ? t("Showing the linked posted record.", "正在查看流程图关联的已入账记录。")
                    : t(`${queue.length} records require action.`, `${queue.length} 条记录等待处理。`)}
                </p>
              </div>
            </div>
            <div className="verification-list">
              {queue.map((collection) => {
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
                      const next = new URLSearchParams(searchParams);
                      next.set("collection", collection.id);
                      setSearchParams(next, { replace: true });
                    }}
                  >
                    <span className="verification-item__icon">
                      <Drop size={19} weight="fill" />
                    </span>
                    <span>
                      <strong>{itemFarmer?.name}</strong>
                      <small>{collection.id} · {collection.fieldLitres} L</small>
                    </span>
                    <StatusBadge status={collection.status} />
                  </button>
                );
              })}
            </div>
          </section>

          <section className="surface verification-stage-workspace">
            <header className="acceptance-record-header">
              <div>
                <span className="section-kicker">{t("SOURCE COLLECTION", "源收奶单")}</span>
                <h2>{selected?.id} · {farmer?.name}</h2>
                <p>
                  {farmer?.memberNumber} · {selected ? localizeRoute(selected.route, language) : ""} · {selected?.collectedAt}
                </p>
              </div>
              <StatusBadge status={selected?.status ?? "Pending verification"} />
            </header>

            <div className="document-trace-strip" aria-label={t("Linked documents", "关联单据")}>
              <span><ClipboardText size={18} /><small>{t("Field collection", "现场收奶单")}</small><b>{selected?.id}</b></span>
              <ArrowRight size={18} />
              <span><Scales size={18} /><small>{t("Reweigh record", "复称记录")}</small><b>{reweighId}</b></span>
              <ArrowRight size={18} />
              <span><Flask size={18} /><small>{t("Quality record", "质检记录")}</small><b>{qualityId}</b></span>
              <ArrowRight size={18} />
              <span><Package size={18} /><small>{t("Purchase receipt", "采购入库单")}</small><b>{receiptId}</b></span>
            </div>

            <nav className="acceptance-stage-tabs" aria-label={t("Acceptance stages", "验收阶段")}>
              {stageMeta.map(({ id, icon: Icon, label, document }, index) => {
                const complete = isReadOnly || completedStages.includes(id);
                const available =
                  index === 0 ||
                  isReadOnly ||
                  completedStages.includes(stageOrder[index - 1]);
                return (
                  <button
                    key={id}
                    type="button"
                    className={stage === id ? "active" : ""}
                    onClick={() => changeStage(id)}
                    disabled={!available}
                  >
                    <span><Icon size={19} /></span>
                    <span><small>{label}</small><b>{document}</b></span>
                    {complete ? <CheckCircle size={17} weight="fill" /> : <em>{index + 1}</em>}
                  </button>
                );
              })}
            </nav>

            {stage === "reweigh" ? (
              <div className="stage-panel">
                <div className="stage-panel__heading">
                  <div><span className="section-kicker">{t("WEIGHT CONTROL", "数量复核")}</span><h3>{t("Compare the cooperative scale with the field record", "将合作社复称结果与现场数量进行对比")}</h3></div>
                  <ProductBadge tone={isReadOnly || completedStages.includes("reweigh") ? "confirmed" : "sample"}>
                    {isReadOnly || completedStages.includes("reweigh") ? t("Completed", "已完成") : t("In progress", "处理中")}
                  </ProductBadge>
                </div>
                {selected ? (
                  <div className={`embedded-ai-signal${Math.abs(Number(confirmedLitres) - selected.fieldLitres) >= 2 ? " embedded-ai-signal--warning" : ""}`}>
                    <Sparkle size={18} weight="fill" />
                    <div>
                      <small>{t("AI acceptance check", "AI 验收检查")}</small>
                      <strong>{Math.abs(Number(confirmedLitres) - selected.fieldLitres) >= 2
                        ? t("Quantity difference needs an explanation", "当前数量差异需要填写原因")
                        : t("No material quantity difference detected yet", "当前尚未发现明显数量差异")}</strong>
                      <p>{Math.abs(Number(confirmedLitres) - selected.fieldLitres) >= 2
                        ? t("Check the scale reading and keep a reason before completing reweighing. AI has not changed either quantity.", "完成复称前请核对秤读数并填写差异原因；AI 没有修改任何数量。")
                        : t("Complete the physical reweighing before moving to quality inspection. This suggestion does not approve the record.", "请完成实际复称后再进入质检；该提示不会审批这条记录。")}</p>
                    </div>
                  </div>
                ) : null}
                <div className="stage-form-grid">
                  <div className="read-only-field"><small>{t("Original field quantity", "现场原始数量")}</small><strong>{selected?.fieldLitres} L</strong><p>{t("Immutable source value", "源数据不可覆盖")}</p></div>
                  <Field label={t("Cooperative reweigh", "合作社复称数量")} required>
                    <Input value={confirmedLitres} onChange={(_, data) => setConfirmedLitres(data.value)} type="number" contentAfter="L" disabled={isReadOnly} />
                  </Field>
                  <div className={`read-only-field${variance !== 0 ? " read-only-field--warning" : ""}`}><small>{t("Variance", "数量差异")}</small><strong>{variance > 0 ? "+" : ""}{variance} L</strong><p>{t("Field vs cooperative scale", "现场记录与合作社复称之差")}</p></div>
                  <Field label={t("Scale", "使用地磅 / 电子秤")}><Select disabled={isReadOnly}><option>SCALE-02 · Intake bay</option></Select></Field>
                  <Field label={t("Reweighed by", "复称人员")}><Input value="James Kamau" readOnly /></Field>
                  <Field label={t("Reweigh time", "复称时间")}><Input value="16 Jul 2026, 09:02" readOnly /></Field>
                </div>
                <Field label={t("Variance reason", "差异原因")} required>
                  <Textarea value={reason} onChange={(_, data) => setReason(data.value)} disabled={isReadOnly} resize="vertical" />
                </Field>
                <div className="stage-actions"><Button appearance="secondary" disabled={isReadOnly}>{t("Save draft", "保存草稿")}</Button><Button appearance="primary" disabled={isReadOnly} onClick={() => completeStage("reweigh")}>{isReadOnly ? t("Reweigh completed", "复称已完成") : t("Complete reweigh", "完成复称")}</Button></div>
              </div>
            ) : null}

            {stage === "quality" ? (
              <div className="stage-panel">
                <div className="stage-panel__heading">
                  <div><span className="section-kicker">{t("QUALITY CONTROL", "质量检验")}</span><h3>{t("Record each test and make an acceptance decision", "逐项记录检测结果并作出接收决定")}</h3></div>
                  <ProductBadge tone={isReadOnly || completedStages.includes("quality") ? "confirmed" : "sample"}>
                    {grade === "Rejected" ? t("Rejected", "拒收") : isReadOnly || completedStages.includes("quality") ? t("Passed", "已通过") : t("Testing", "检测中")}
                  </ProductBadge>
                </div>
                <div className="quality-test-table">
                  <div className="quality-test-table__head"><span>{t("Test", "检测项目")}</span><span>{t("Result", "结果")}</span><span>{t("Acceptance standard", "接收标准")}</span><span>{t("Status", "判定")}</span></div>
                  {[
                    [t("Temperature", "温度"), "4.1°C", "≤ 6.0°C"],
                    [t("Density", "密度"), "1.030", "1.026–1.034"],
                    [t("Alcohol test", "酒精试验"), t("Negative", "阴性"), t("Negative", "阴性")],
                    [t("Adulteration screen", "掺假筛查"), t("Not detected", "未检出"), t("Not detected", "未检出")],
                  ].map(([name, result, standard]) => (
                    <div key={name}><span><b>{name}</b></span><span>{result}</span><span>{standard}</span><span><ProductBadge tone="confirmed">{t("Pass", "通过")}</ProductBadge></span></div>
                  ))}
                </div>
                <div className="stage-form-grid stage-form-grid--quality">
                  <Field label={t("Quality grade", "质量等级")} required><Select value={grade} onChange={(event) => setGrade(event.target.value as "A" | "B" | "Rejected")} disabled={isReadOnly}><option value="A">{t("Grade A · Accept", "A 级 · 接收")}</option><option value="B">{t("Grade B · Accept", "B 级 · 接收")}</option><option value="Rejected">{t("Reject delivery", "拒收本次交付")}</option></Select></Field>
                  <Field label={t("QC officer", "质检人员")}><Input value="Lucy Njeri" readOnly /></Field>
                  <Field label={t("Inspection time", "质检时间")}><Input value="16 Jul 2026, 09:04" readOnly /></Field>
                </div>
                {grade === "Rejected" ? <div className="variance-notice"><WarningCircle size={19} weight="fill" /><p>{t("A rejected delivery creates no purchase receipt, inventory or farmer payable. A rejection record will be opened for return handling.", "拒收后不形成采购入库、库存或奶农应付款；系统将生成拒收记录并进入退回处理。")}</p></div> : null}
                <div className="stage-actions"><Button appearance="secondary" disabled={isReadOnly}>{t("Save test results", "保存检测结果")}</Button><Button appearance="primary" disabled={isReadOnly} onClick={() => completeStage("quality")}>{isReadOnly ? t("Inspection completed", "质检已完成") : grade === "Rejected" ? t("Confirm rejection", "确认拒收") : t("Accept and continue", "接收并继续")}</Button></div>
              </div>
            ) : null}

            {stage === "receipt" ? (
              <div className="stage-panel">
                <div className="stage-panel__heading">
                  <div><span className="section-kicker">{t("PURCHASE RECEIPT POSTING", "采购入库过账")}</span><h3>{t("Post accepted milk into inventory and the farmer payable ledger", "将已验收牛奶同时记入库存和奶农应付款台账")}</h3></div>
                  <ProductBadge tone={receiptPosted || isPosted ? "confirmed" : "sample"}>{receiptPosted || isPosted ? t("Posted", "已过账") : t("Ready to post", "待过账")}</ProductBadge>
                </div>
                <div className="receipt-source-grid">
                  <span><small>{t("Source collection", "源收奶单")}</small><b>{selected?.id}</b></span>
                  <span><small>{t("Reweigh record", "复称记录")}</small><b>{reweighId}</b></span>
                  <span><small>{t("Quality record", "质检记录")}</small><b>{qualityId} · {grade}</b></span>
                </div>
                <div className="receipt-lines">
                  <div className="receipt-lines__head"><span>{t("Farmer / item", "奶农 / 品项")}</span><span>{t("Accepted quantity", "验收数量")}</span><span>{t("Unit price", "采购单价")}</span><span>{t("Line amount", "本单金额")}</span></div>
                  <div><span><b>{farmer?.name}</b><small>{farmer?.memberNumber} · Raw milk</small></span><span><b>{acceptedLitres} L</b></span><span><Field><Input value={price} onChange={(_, data) => setPrice(data.value)} contentBefore="KES" disabled={isReadOnly} /></Field></span><span><b>{formatKes(receiptValue)}</b></span></div>
                </div>
                <div className="stage-form-grid">
                  <Field label={t("Inventory destination", "入库目标")}><Select disabled={isReadOnly}><option>{t("Cooling tank A · LOT-GDC-0722", "冷却罐 A · LOT-GDC-0722")}</option></Select></Field>
                  <div className="read-only-field"><small>{t("Farmer payable after posting", "过账后奶农本月累计应付款")}</small><strong>{formatKes(monthlyPayableAfterPosting)}</strong><p>{payableId}</p></div>
                  <div className="read-only-field"><small>{t("Purchase receipt", "采购入库单")}</small><strong>{receiptId}</strong><p>{t("Links inventory and payable ledgers", "关联库存与应付款台账")}</p></div>
                </div>
                <div className="posting-effects">
                  <div><Package size={20} /><span><small>{t("Inventory effect", "库存影响")}</small><b>{t(`Add ${acceptedLitres} L to LOT-GDC-0722`, `向 LOT-GDC-0722 增加 ${acceptedLitres} L`)}</b></span></div>
                  <div><ClipboardText size={20} /><span><small>{t("Payable effect", "应付款影响")}</small><b>{t(`Add ${formatKes(receiptValue)} to ${payableId}`, `向 ${payableId} 增加 ${formatKes(receiptValue)}`)}</b></span></div>
                </div>
                <div className="stage-actions"><Button appearance="secondary" disabled={isReadOnly}>{t("Save unposted", "保存未过账单据")}</Button><Button appearance="primary" disabled={isReadOnly} onClick={postReceipt}>{receiptPosted || isPosted ? t("Purchase receipt posted", "采购入库已过账") : t("Post purchase receipt", "采购入库过账")}</Button></div>
              </div>
            ) : null}
          </section>
        </div>
      )}
    </div>
  );
}
