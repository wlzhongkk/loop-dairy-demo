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
import { useLanguage } from "../i18n/LanguageContext";

type ExtractionStage = "ready" | "processing" | "review" | "imported";
const AI_BATCH_ID = "AI-1607-NORTH-01";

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
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [stage, setStage] = useState<ExtractionStage>("ready");
  const [lowConfidenceConfirmed, setLowConfidenceConfirmed] = useState(false);
  const [queueBeforeImport, setQueueBeforeImport] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const cooperativeId = state.cooperatives[0]?.id;

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const brief = useMemo(() => {
    const pending = state.collections.filter(
      (item) =>
        item.status === "Pending verification" &&
        item.cooperativeId === cooperativeId,
    );
    const confirmed = state.collections.filter(
      (item) =>
        item.status === "Confirmed" &&
        item.confirmedLitres != null &&
        item.cooperativeId === cooperativeId,
    );
    const adjustedLitres = confirmed.reduce(
      (sum, item) => sum + Math.abs(item.fieldLitres - (item.confirmedLitres ?? 0)),
      0,
    );
    const pendingKyc = state.farmers.filter(
      (item) =>
        item.kycStatus === "Pending" && item.cooperativeId === cooperativeId,
    );
    const outstanding = state.advances
      .filter(
        (item) =>
          item.status === "Disbursed" && item.cooperativeId === cooperativeId,
      )
      .reduce((sum, item) => sum + item.grossAmount, 0);

    return { pending, confirmed, adjustedLitres, pendingKyc, outstanding };
  }, [state]);

  const importedBatch = useMemo(
    () =>
      state.collections.filter(
        (item) => item.importBatchId === AI_BATCH_ID,
      ),
    [state.collections],
  );

  const currentFlowStep =
    stage === "ready" ? 1 : stage === "processing" ? 2 : stage === "review" ? 3 : 4;

  const runExtraction = () => {
    setStage("processing");
    setLowConfidenceConfirmed(false);
    timerRef.current = window.setTimeout(() => {
      setStage("review");
      timerRef.current = null;
    }, 900);
  };

  const importDrafts = () => {
    setQueueBeforeImport(brief.pending.length - importedBatch.length);
    extractedRows.forEach((row) => {
      addDraftCollection({
        farmerId: row.farmerId,
        litres: row.litres,
        route: row.route,
        agentName: row.agentName,
        source: "AI extraction",
        importBatchId: AI_BATCH_ID,
      });
    });
    setStage("imported");
  };

  const reviewImportedDrafts = () => {
    navigate(`/verification?source=ai&batch=${encodeURIComponent(AI_BATCH_ID)}`);
  };

  const flowSteps = [
    t("Paper source", "纸质单据"),
    t("AI drafts", "AI 草稿"),
    t("Human check", "人工确认"),
    t("Verification queue", "复核队列"),
  ];

  return (
    <div className="page ai-page">
      <PageHeader
        title={t("AI operations copilot", "AI 运营助手")}
        description={t("Turn live cooperative data into an explainable morning priority list while people retain operational control and LOOP retains credit decisions.", "将合作社实时数据转化为可解释的每日行动优先级；业务确认仍由人员负责，金融决策仍由 LOOP 负责。")}
        actions={
          <span className="ai-concept-label">
            <Sparkle size={15} weight="fill" /> {t("AI concept demo", "AI 概念演示")}
          </span>
        }
      />

      <section className="ai-use-scope" aria-label={t("When to use paper import", "纸质导入适用范围")}>
        <div className="ai-use-scope__lead">
          <span className="ai-use-scope__eyebrow">{t("Standard operating path", "标准运营路径")}</span>
          <strong>{t("Field app → cooperative verification", "现场 APP → 合作社复核")}</strong>
          <p>{t("For digitized cooperatives, agents capture milk once in the field app. No paper copy or duplicate entry is required.", "对于已数字化的合作社，现场人员只需在 APP 中采集一次，不要求再填纸单或重复录入。")}</p>
        </div>
        <div className="ai-use-scope__optional">
          <span className="ai-use-scope__eyebrow">{t("Use this optional path for", "以下情况可使用本能力")}</span>
          <ul>
            <li>{t("Onboarding a cooperative that still operates on paper", "帮助仍使用纸质流程的合作社低门槛上线")}</li>
            <li>{t("Backfilling historical milk records", "补录历史收奶记录")}</li>
            <li>{t("Recovering data after weak-network or device interruptions", "弱网或设备故障后的应急数据恢复")}</li>
          </ul>
        </div>
      </section>

      <section className="ai-principle" aria-label={t("AI operating principle", "AI 运行原则")}>
        <div className="ai-principle__icon">
          <ShieldCheck size={22} weight="fill" />
        </div>
        <div>
          <strong>{t("AI prepares a draft. People confirm. LOOP decides.", "AI 只生成草稿，人员负责确认，LOOP 负责金融决策。")}</strong>
          <p>
            {t("Sample intelligence only. No production OCR, credit scoring, or model accuracy is claimed in this concept.", "仅展示示例智能能力；本概念不承诺生产级 OCR、信用评分或模型准确率。")}
          </p>
        </div>
      </section>

      <section className="ai-optional-heading">
        <div>
          <span className="ai-step-label">{t("Optional tool", "可选工具")}</span>
          <h2>{t("Paper migration, backfill, and recovery", "纸质迁移、历史补录与应急恢复")}</h2>
          <p>{t("Use this only when a cooperative still has paper records. The standard path remains one-time capture in the field app.", "仅在合作社仍有纸质记录时使用；标准路径仍是在现场 APP 中一次采集。")}</p>
        </div>
        <span>{t("Not duplicate entry", "不要求双录")}</span>
      </section>

      <ol className="ai-flow-rail" aria-label={t("AI-assisted import flow", "AI 辅助导入流程")}>
        {flowSteps.map((label, index) => {
          const stepNumber = index + 1;
          const isComplete = stepNumber < currentFlowStep;
          const isCurrent = stepNumber === currentFlowStep;
          return (
            <li
              className={`ai-flow-rail__step${isComplete ? " ai-flow-rail__step--complete" : ""}${isCurrent ? " ai-flow-rail__step--current" : ""}`}
              aria-current={isCurrent ? "step" : undefined}
              key={label}
            >
              <span className="ai-flow-rail__number">
                {isComplete ? <CheckCircle size={17} weight="fill" /> : stepNumber}
              </span>
              <span>{label}</span>
            </li>
          );
        })}
      </ol>

      <div className="ai-workbench-grid">
        <section className="surface ai-ledger-panel">
          <div className="section-heading">
            <div>
              <span className="ai-step-label">{t("Optional tool · Assisted digitization", "可选工具 · 辅助数字化")}</span>
              <h2>{t("Read a paper milk sheet", "读取纸质收奶单")}</h2>
              <p>{t("Convert an existing paper record into drafts without retyping it or making it official.", "将已有纸质记录直接转为草稿，减少手工重录，但不会直接形成正式数据。")}</p>
            </div>
            <FileText size={23} />
          </div>

          <div className="paper-ledger" aria-label={t("Sample paper milk collection sheet", "纸质收奶单示例")}>
            <div className="paper-ledger__topline">
              <span>GITHUNGURI DAIRY</span>
              <span>16 JUL 2026</span>
            </div>
            <div className="paper-ledger__title">{t("Morning collection · North route", "早间收奶 · 北线")}</div>
            <div className="paper-ledger__agent">{t("Agent: Grace Muthoni", "现场人员：Grace Muthoni")}</div>
            <div className="paper-ledger__columns">
              <span>{t("Member", "会员")}</span>
              <span>{t("Farmer", "奶农")}</span>
              <span>{t("Litres", "升数")}</span>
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
              <span>{t("Collector signature", "收奶员签名")}</span>
              <strong>G. Muthoni</strong>
            </div>
          </div>

          <div className="ai-source-note">
            <Scan size={18} />
            <span>{t("Sample source image · handwriting and table structure", "示例源图像 · 手写内容与表格结构")}</span>
          </div>
        </section>

        <section className="surface ai-extraction-panel" aria-live="polite">
          <div className="section-heading">
            <div>
              <span className="ai-step-label">{t("Optional tool · Human review", "可选工具 · 人工复核")}</span>
              <h2>{t("Review extracted drafts", "复核提取的草稿")}</h2>
              <p>{t("Low-confidence values must be confirmed before import.", "低置信度数值必须人工确认后才能导入。")}</p>
            </div>
            <MagicWand size={23} />
          </div>

          {stage === "ready" ? (
            <div className="ai-stage-empty">
              <div className="ai-stage-empty__icon">
                <Brain size={31} />
              </div>
              <strong>{t("Sample sheet is ready", "示例收奶单已就绪")}</strong>
              <p>{t("Run the concept extraction to identify farmers, litres, and route.", "运行概念提取，识别奶农、升数和路线。")}</p>
              <Button
                appearance="primary"
                icon={<Sparkle size={17} weight="fill" />}
                onClick={runExtraction}
              >
                {t("Run AI extraction", "运行 AI 提取")}
              </Button>
            </div>
          ) : null}

          {stage === "processing" ? (
            <div className="ai-stage-empty" role="status">
              <Spinner size="medium" />
              <strong>{t("Reading the collection sheet", "正在读取收奶单")}</strong>
              <p>{t("Matching member numbers and checking uncertain handwriting.", "正在匹配会员编号并检查不确定的手写内容。")}</p>
            </div>
          ) : null}

          {stage === "review" || stage === "imported" ? (
            <>
              <div className="ai-extraction-summary">
                <div>
                  <strong>3</strong>
                  <span>{t("rows found", "识别行数")}</span>
                </div>
                <div>
                  <strong>{lowConfidenceConfirmed ? "3" : "2"}</strong>
                  <span>{t("ready", "已就绪")}</span>
                </div>
                <div className="ai-extraction-summary__warning">
                  <strong>{lowConfidenceConfirmed ? "0" : "1"}</strong>
                  <span>{t("needs review", "待复核")}</span>
                </div>
              </div>

              <div className="ai-extracted-table" role="table" aria-label={t("AI extracted milk records", "AI 提取的收奶记录")}>
                <div className="ai-extracted-table__header" role="row">
                  <span role="columnheader">{t("Farmer", "奶农")}</span>
                  <span role="columnheader">{t("Litres", "升数")}</span>
                  <span role="columnheader">{t("Confidence", "置信度")}</span>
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
                            {t(`Confirm ${row.litres} L`, `确认 ${row.litres} 升`)}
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

              {stage === "review" ? (
                <div className="ai-extraction-actions">
                  <Button
                    appearance="primary"
                    icon={<CheckCircle size={17} />}
                    disabled={!lowConfidenceConfirmed}
                    onClick={importDrafts}
                  >
                    {t("Approve and import 3 drafts", "批准并导入 3 条草稿")}
                  </Button>
                  <span>{t("Approval stays disabled until the uncertain value is checked.", "在不确定数值被确认前，批准按钮保持禁用。")}</span>
                </div>
              ) : (
                <div className="ai-import-success" role="status">
                  <span className="ai-import-success__icon">
                    <CheckCircle size={22} weight="fill" />
                  </span>
                  <div>
                    <span className="ai-import-success__eyebrow">{t("Batch imported", "批次已导入")}</span>
                    <h3>{t("3 drafts are now waiting for cooperative verification", "3 条草稿已进入合作社复核队列")}</h3>
                    <p>{t("No payable or LOOP offer has been created. Office confirmation is still required.", "尚未形成应付款或 LOOP 垫款方案，仍需办公室确认。")}</p>
                  </div>
                  <div className="ai-import-success__metrics" aria-label={t("Import result", "导入结果")}>
                    <span>
                      <small>{t("Review queue", "复核队列")}</small>
                      <strong>{queueBeforeImport ?? brief.pending.length - importedBatch.length} → {brief.pending.length}</strong>
                    </span>
                    <span>
                      <small>{t("Source batch", "来源批次")}</small>
                      <strong>{AI_BATCH_ID}</strong>
                    </span>
                    <span>
                      <small>{t("Finance status", "融资状态")}</small>
                      <strong>{t("Draft only", "仅为草稿")}</strong>
                    </span>
                  </div>
                  <Button
                    appearance="primary"
                    icon={<ArrowRight size={17} />}
                    iconPosition="after"
                    onClick={reviewImportedDrafts}
                  >
                    {t("Review the 3 new records", "查看刚导入的 3 条记录")}
                  </Button>
                </div>
              )}
            </>
          ) : null}
        </section>
      </div>

      <section className="surface ai-brief-panel">
        <div className="ai-brief-header">
          <div>
            <span className="ai-step-label">{t("AI operations copilot", "AI 运营助手")}</span>
            <h2>{t("What needs attention this morning", "今早需要关注什么")}</h2>
            <p>{t("Prioritized from the current sample state, with evidence shown.", "根据当前示例状态排定优先级，并展示依据。")}</p>
          </div>
          <span className="ai-brief-header__time">
            <Sparkle size={15} weight="fill" /> {stage === "imported"
              ? t("Updated after AI batch import", "AI 批次导入后已更新")
              : t("Generated from all live demo data", "根据全部实时演示数据生成")}
          </span>
        </div>

        <div className={`ai-brief-scope${stage === "imported" ? " ai-brief-scope--updated" : ""}`}>
          <Brain size={19} />
          <div>
            <strong>{stage === "imported" ? t("The review queue changed because of this batch", "本批次已更新复核队列") : t("This brief reads the whole cooperative state", "本简报读取合作社整体状态")}</strong>
            <p>
              {stage === "imported"
                ? t("The imported paper sheet added 3 drafts. KYC and quantity signals below still come from the cooperative's wider demo data.", "这张纸质单据新增了 3 条草稿；下方 KYC 与数量差异信号仍来自合作社的整体演示数据。")
                : t("KYC and quantity signals come from the current cooperative dataset, independently of the optional paper tool below.", "KYC 与数量差异信号来自当前合作社数据，不依赖下方的可选纸质导入工具。")}
            </p>
          </div>
        </div>

        <div className="ai-brief-layout">
          <div className="ai-insight-list">
            <article className="ai-insight ai-insight--urgent">
              <span className="ai-insight__rank">01</span>
              <div className="ai-insight__icon">
                <WarningCircle size={20} weight="fill" />
              </div>
              <div>
                <span className="ai-insight__eyebrow">{t("Verify before financing", "融资前先复核")}</span>
                <h3>{t(`${brief.pending.length} collection records still need office review`, `仍有 ${brief.pending.length} 条收奶记录等待办公室复核`)}</h3>
                <span className="ai-insight__source">
                  {stage === "imported"
                    ? t(`Live queue · +${importedBatch.length} from ${AI_BATCH_ID}`, `实时队列 · ${AI_BATCH_ID} 新增 ${importedBatch.length} 条`)
                    : t("Source · live verification queue", "来源 · 实时复核队列")}
                </span>
                <p>
                  {t("These field quantities cannot create finance-ready payables until the cooperative confirms quantity and quality.", "在合作社确认数量和质量前，这些现场数量不能形成可融资应付款。")}
                </p>
              </div>
              <Button appearance="subtle" onClick={() => navigate("/coop/verification")}>
                {t("Review queue", "复核队列")}
              </Button>
            </article>

            <article className="ai-insight">
              <span className="ai-insight__rank">02</span>
              <div className="ai-insight__icon">
                <ShieldCheck size={20} weight="fill" />
              </div>
              <div>
                <span className="ai-insight__eyebrow">{t("Eligibility blocker", "资格阻塞")}</span>
                <h3>{t(`${brief.pendingKyc.length} farmer profile has pending KYC`, `${brief.pendingKyc.length} 个奶农档案的 KYC 待完成`)}</h3>
                <span className="ai-insight__source">{t("Source · farmer profile data", "来源 · 奶农档案数据")}</span>
                <p>
                  {t("Amina Njeri has recorded milk value but cannot receive a LOOP offer until onboarding is completed.", "Amina Njeri 已有交奶价值记录，但在完成准入前无法获得 LOOP 垫款方案。")}
                </p>
              </div>
              <Button appearance="subtle" onClick={() => navigate("/coop/payables")}>
                {t("View farmer", "查看奶农")}
              </Button>
            </article>

            <article className="ai-insight">
              <span className="ai-insight__rank">03</span>
              <div className="ai-insight__icon">
                <Lightbulb size={20} weight="fill" />
              </div>
              <div>
                <span className="ai-insight__eyebrow">{t("Quantity pattern", "数量模式")}</span>
                <h3>{t(`${brief.adjustedLitres} L adjusted across confirmed records`, `确认记录中累计调整 ${brief.adjustedLitres} 升`)}</h3>
                <span className="ai-insight__source">{t(`Source · ${brief.confirmed.length} confirmed records`, `来源 · ${brief.confirmed.length} 条确认记录`)}</span>
                <p>
                  {t("Preserve adjustment reasons and monitor whether the variance repeats by agent or route before treating it as an operational risk.", "保留调整原因，并观察差异是否按现场人员或路线重复出现，再判断是否属于运营风险。")}
                </p>
              </div>
              <span className="ai-insight__evidence">
                {t(`${brief.confirmed.length} confirmed records`, `${brief.confirmed.length} 条确认记录`)}
              </span>
            </article>
          </div>

          <aside className="ai-evidence-panel">
            <div className="ai-evidence-panel__icon">
              <Brain size={22} />
            </div>
            <span className="ai-step-label">{t("Evidence used", "使用的证据")}</span>
            <h3>{t("Every suggestion points back to operational data", "每条建议都可追溯到运营数据")}</h3>
            <dl>
              <div>
                <dt>{t("Milk records", "收奶记录")}</dt>
                <dd>{state.collections.length}</dd>
              </div>
              <div>
                <dt>{t("AI batch drafts", "AI 批次草稿")}</dt>
                <dd>{stage === "imported" ? importedBatch.length : "—"}</dd>
              </div>
              <div>
                <dt>{t("Farmer profiles", "奶农档案")}</dt>
                <dd>{state.farmers.length}</dd>
              </div>
              <div>
                <dt>{t("Active check-off exposure", "在途代扣敞口")}</dt>
                <dd>{formatKes(brief.outstanding)}</dd>
              </div>
            </dl>
            <p>
              {t("AI flags patterns and explains why. Cooperative staff own confirmation; LOOP owns credit decisions.", "AI 标记模式并解释原因；合作社人员负责确认，LOOP 负责信用决策。")}
            </p>
          </aside>
        </div>
      </section>
    </div>
  );
}
