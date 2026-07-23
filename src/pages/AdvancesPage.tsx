import {
  ArrowRight,
  Bank,
  CheckCircle,
  Clock,
  CurrencyCircleDollar,
  IdentificationCard,
  MagnifyingGlass,
  Phone,
  Receipt,
  WarningCircle,
} from "@phosphor-icons/react";
import { Button, Input, Select } from "@fluentui/react-components";
import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { ProductBadge } from "../components/ProductBadge";
import { useDemo } from "../store/DemoContext";
import { useLanguage } from "../i18n/LanguageContext";

const formatKes = (value: number) => `KES ${value.toLocaleString("en-KE")}`;

type CaseStage =
  | "Eligibility review"
  | "Offer available"
  | "Awaiting check-off"
  | "Repaid"
  | "Blocked"
  | "Exception";

export function AdvancesPage() {
  const { state, getEligibleAdvance } = useDemo();
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const cooperativeId = state.cooperatives[0]?.id;
  const farmers = state.farmers.filter(
    (farmer) => farmer.cooperativeId === cooperativeId,
  );

  const cases = useMemo(
    () =>
      farmers.map((farmer, index) => {
        const readiness = state.readiness.find(
          (item) => item.farmerId === farmer.id,
        );
        const advance = state.advances.find(
          (item) =>
            item.cooperativeId === cooperativeId &&
            item.farmerId === farmer.id,
        );
        const repayment = advance
          ? state.repayments.find(
              (item) => item.referenceId === advance.id,
            )
          : undefined;
        const eligible = getEligibleAdvance(farmer.id);
        const offerId =
          advance?.offerId ??
          (index === 0 ? "OFR-92014" : `OFR-${92020 + index}`);
        const applicationId = advance
          ? advance.id.replace("ADV-", "APP-")
          : undefined;
        let stage: CaseStage = "Eligibility review";
        if (readiness?.status === "Blocked") stage = "Blocked";
        else if (advance?.status === "Suspended") stage = "Exception";
        else if (
          advance?.status === "Repaid" ||
          repayment?.status === "Matched"
        )
          stage = "Repaid";
        else if (advance?.status === "Disbursed")
          stage = "Awaiting check-off";
        else if (eligible > 0) stage = "Offer available";

        return {
          id: `FIN-${farmer.memberNumber.replace(/\D/g, "")}-JUL26`,
          farmer,
          readiness,
          payableId: `PAY-${farmer.memberNumber.replace(/\D/g, "")}-JUL26`,
          payableAmount: farmer.monthlyPayable,
          originalLimit: Math.floor(farmer.monthlyPayable * 0.5),
          eligible,
          offerId,
          applicationId,
          advance,
          repayment,
          stage,
        };
      }),
    [
      cooperativeId,
      farmers,
      getEligibleAdvance,
      state.advances,
      state.readiness,
      state.repayments,
    ],
  );

  const requestedAdvance = searchParams.get("advance");
  const requestedOffer = searchParams.get("offer");
  const requestedApplication = searchParams.get("application");
  const requestedCase = cases.find(
    (item) =>
      item.advance?.id === requestedAdvance ||
      item.offerId === requestedOffer ||
      item.applicationId === requestedApplication,
  );
  const [selectedCaseId, setSelectedCaseId] = useState(
    requestedCase?.id ?? cases[0]?.id ?? "",
  );
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("all");
  const selected =
    cases.find((item) => item.id === selectedCaseId) ?? cases[0];
  const visibleCases = cases.filter((item) => {
    const matchesSearch = `${item.id} ${item.farmer.name} ${item.farmer.memberNumber} ${item.payableId} ${item.offerId} ${item.advance?.id ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesStage =
      stageFilter === "all" ||
      (stageFilter === "offers" && item.stage === "Offer available") ||
      (stageFilter === "active" && item.stage === "Awaiting check-off") ||
      (stageFilter === "repaid" && item.stage === "Repaid") ||
      (stageFilter === "attention" &&
        ["Blocked", "Exception", "Eligibility review"].includes(item.stage));
    return matchesSearch && matchesStage;
  });

  if (!selected) return null;

  const stageLabel = (stage: CaseStage) => {
    if (language === "en") return stage;
    return {
      "Eligibility review": "资格评估中",
      "Offer available": "Offer 可申请",
      "Awaiting check-off": "等待代扣",
      Repaid: "已还款",
      Blocked: "已阻塞",
      Exception: "异常",
    }[stage];
  };

  const stageTone = (
    stage: CaseStage,
  ): "confirmed" | "sample" | "assumption" =>
    stage === "Repaid"
      ? "confirmed"
      : stage === "Blocked" || stage === "Exception"
        ? "assumption"
        : "sample";

  const offerCompleted = Boolean(
    selected.advance || selected.eligible > 0,
  );
  const applicationCompleted = Boolean(selected.applicationId);
  const disbursementCompleted = Boolean(
    selected.advance &&
      ["Disbursed", "Repaid"].includes(selected.advance.status),
  );
  const repaymentCompleted = Boolean(
    selected.advance?.status === "Repaid" ||
      selected.repayment?.status === "Matched",
  );

  const timeline = [
    {
      key: "eligibility",
      icon: IdentificationCard,
      title: t("Eligibility confirmed", "融资资格确认"),
      reference: selected.readiness?.status ?? "Review",
      detail: selected.readiness?.updatedAt ?? t("Awaiting evidence", "等待运营证据"),
      state:
        selected.stage === "Blocked"
          ? "blocked"
          : selected.readiness?.status === "Ready"
            ? "complete"
            : "current",
    },
    {
      key: "offer",
      icon: CurrencyCircleDollar,
      title: t("LOOP offer", "LOOP Offer"),
      reference: offerCompleted ? selected.offerId : "—",
      detail: offerCompleted
        ? `${formatKes(selected.eligible || selected.originalLimit)} · ${t("available limit", "可用额度")}`
        : t("Not generated", "尚未生成"),
      state: offerCompleted
        ? selected.advance
          ? "complete"
          : "current"
        : "pending",
    },
    {
      key: "application",
      icon: Phone,
      title: t("Farmer application", "奶农主动申请"),
      reference: selected.applicationId ?? "—",
      detail: selected.advance
        ? `${formatKes(selected.advance.grossAmount)} · ${selected.advance.channel}`
        : t("Farmer has not applied", "奶农尚未申请"),
      state: applicationCompleted ? "complete" : "pending",
    },
    {
      key: "disbursement",
      icon: Bank,
      title: t("Disbursement callback", "放款结果回调"),
      reference: selected.advance?.id ?? "—",
      detail: selected.advance
        ? `${formatKes(selected.advance.netDisbursed)} · ${selected.advance.callbackStatus}`
        : t("No advance created", "尚未形成垫款"),
      state: disbursementCompleted
        ? repaymentCompleted
          ? "complete"
          : "current"
        : "pending",
    },
    {
      key: "repayment",
      icon: Receipt,
      title: t("Check-off and repayment", "代扣与还款"),
      reference: selected.repayment?.id ?? "—",
      detail: repaymentCompleted
        ? t("Matched and closed", "已匹配并结清")
        : selected.advance
          ? t("Reserved in farmer payable", "已在奶农应付款中预留")
          : t("Not applicable yet", "尚未进入本阶段"),
      state: repaymentCompleted
        ? "complete"
        : selected.advance
          ? "current"
          : "pending",
    },
  ];

  return (
    <div className="page finance-case-page">
      <PageHeader
        title={t("Farmer advance cases", "奶农垫款业务台账")}
        description={t(
          "Follow each farmer from eligibility and offer through application, disbursement, check-off and repayment in one operational record.",
          "将融资资格、Offer、奶农申请、放款、代扣和还款统一展示为一笔完整业务案例。",
        )}
        actions={
          <Button
            appearance="secondary"
            icon={<Phone size={17} />}
            onClick={() =>
              navigate(`/farmer/ussd?farmer=${selected.farmer.id}`)
            }
          >
            {t("Open farmer channel", "打开奶农渠道")}
          </Button>
        }
      />

      <section className="finance-case-summary">
        <span><small>{t("Total cases", "业务案例")}</small><strong>{cases.length}</strong><em>{t("Current cycle", "当前结算周期")}</em></span>
        <span><small>{t("Offers available", "Offer 可申请")}</small><strong>{cases.filter((item) => item.stage === "Offer available").length}</strong><em>{formatKes(cases.filter((item) => item.stage === "Offer available").reduce((sum, item) => sum + item.eligible, 0))}</em></span>
        <span><small>{t("Awaiting check-off", "等待代扣")}</small><strong>{cases.filter((item) => item.stage === "Awaiting check-off").length}</strong><em>{formatKes(cases.filter((item) => item.stage === "Awaiting check-off").reduce((sum, item) => sum + (item.advance?.grossAmount ?? 0), 0))}</em></span>
        <span><small>{t("Need attention", "需要处理")}</small><strong>{cases.filter((item) => ["Blocked", "Exception", "Eligibility review"].includes(item.stage)).length}</strong><em>{t("KYC, evidence or callback", "KYC、证据或回调异常")}</em></span>
      </section>

      <section className="finance-case-workbench">
        <div className="finance-case-list">
          <div className="finance-case-toolbar">
            <Input
              contentBefore={<MagnifyingGlass size={18} />}
              value={search}
              onChange={(_, data) => setSearch(data.value)}
              placeholder={t("Search case, farmer or reference", "搜索案例、奶农或业务编号")}
            />
            <Select
              aria-label={t("Case stage", "案例阶段")}
              value={stageFilter}
              onChange={(event) => setStageFilter(event.target.value)}
            >
              <option value="all">{t("All stages", "全部阶段")}</option>
              <option value="offers">{t("Offer available", "Offer 可申请")}</option>
              <option value="active">{t("Awaiting check-off", "等待代扣")}</option>
              <option value="repaid">{t("Repaid", "已还款")}</option>
              <option value="attention">{t("Need attention", "需要处理")}</option>
            </Select>
          </div>

          <div className="finance-case-table" role="table" aria-label={t("Farmer advance cases", "奶农垫款业务台账")}>
            <div className="finance-case-row finance-case-row--head" role="row">
              <span>{t("Case / farmer", "案例 / 奶农")}</span>
              <span>{t("Payable", "应付款")}</span>
              <span>{t("Current stage", "当前阶段")}</span>
              <span>{t("Offer / advance", "Offer / 垫款")}</span>
              <span>{t("Next action", "下一步")}</span>
            </div>
            {visibleCases.map((item) => (
              <button
                type="button"
                className={`finance-case-row${item.id === selected.id ? " active" : ""}`}
                key={item.id}
                onClick={() => setSelectedCaseId(item.id)}
              >
                <span><b>{item.id}</b><small>{item.farmer.name} · {item.farmer.memberNumber}</small></span>
                <span><b>{formatKes(item.payableAmount)}</b><small>{item.payableId}</small></span>
                <span><ProductBadge tone={stageTone(item.stage)}>{stageLabel(item.stage)}</ProductBadge><small>{item.readiness?.status ?? "Review"}</small></span>
                <span><b>{item.advance ? formatKes(item.advance.grossAmount) : formatKes(item.eligible)}</b><small>{item.advance?.id ?? item.offerId}</small></span>
                <span><b>{item.stage === "Awaiting check-off" ? t("Include in settlement batch", "进入结算批次") : item.stage === "Offer available" ? t("Wait for farmer", "等待奶农申请") : item.stage === "Repaid" ? t("No action", "无需处理") : t("Review exception", "检查阻塞原因")}</b><small>{item.advance?.callbackStatus ?? item.readiness?.updatedAt}</small></span>
              </button>
            ))}
          </div>
        </div>

        <aside className="finance-case-detail">
          <header>
            <div><span className="section-kicker">{t("CASE DETAIL", "案例详情")}</span><h2>{selected.id}</h2><p>{selected.farmer.name} · {selected.farmer.memberNumber} · {selected.farmer.loopCustomerId ?? t("No LOOP customer ID", "暂无 LOOP 客户编号")}</p></div>
            <ProductBadge tone={stageTone(selected.stage)}>{stageLabel(selected.stage)}</ProductBadge>
          </header>

          <div className="finance-case-facts">
            <span><small>{t("Farmer payable", "奶农应付款")}</small><strong>{formatKes(selected.payableAmount)}</strong><em>{selected.payableId}</em></span>
            <span><small>{t("Current available offer", "当前可用 Offer")}</small><strong>{formatKes(selected.eligible)}</strong><em>{selected.offerId}</em></span>
            <span><small>{t("Advance principal", "垫款本金")}</small><strong>{formatKes(selected.advance?.grossAmount ?? 0)}</strong><em>{selected.advance?.id ?? t("Not disbursed", "尚未放款")}</em></span>
          </div>

          <section className="finance-case-timeline">
            <div className="finance-case-section-heading"><h3>{t("Case lifecycle", "业务生命周期")}</h3><p>{t("One case, linked business records", "一笔案例，关联多张业务单据")}</p></div>
            {timeline.map(({ key, icon: Icon, title, reference, detail, state: timelineState }, index) => (
              <div className={`finance-timeline-step finance-timeline-step--${timelineState}`} key={key}>
                <span className="finance-timeline-step__marker">{timelineState === "complete" ? <CheckCircle size={19} weight="fill" /> : timelineState === "blocked" ? <WarningCircle size={19} weight="fill" /> : <Icon size={18} />}</span>
                <div><small>{String(index + 1).padStart(2, "0")} · {title}</small><b>{reference}</b><p>{detail}</p></div>
                <em>{timelineState === "complete" ? t("Completed", "已完成") : timelineState === "current" ? t("Current", "当前阶段") : timelineState === "blocked" ? t("Blocked", "已阻塞") : t("Pending", "未开始")}</em>
              </div>
            ))}
          </section>

          <section className="finance-case-links">
            <div className="finance-case-section-heading"><h3>{t("Linked records", "关联业务单据")}</h3><p>{t("KiliMax stores references needed for operations and settlement.", "KiliMax 保存运营和结算所需的关联编号。")}</p></div>
            <button type="button" onClick={() => navigate(`/coop/payables?payable=${selected.payableId}`)}><Receipt size={18} /><span><small>{t("Farmer payable", "奶农应付单")}</small><b>{selected.payableId}</b></span><ArrowRight size={16} /></button>
            <div><CurrencyCircleDollar size={18} /><span><small>LOOP Offer</small><b>{selected.offerId}</b></span><ProductBadge tone="sample">LOOP</ProductBadge></div>
            {selected.applicationId ? <div><Phone size={18} /><span><small>{t("Farmer application", "奶农申请")}</small><b>{selected.applicationId}</b></span><ProductBadge tone="confirmed">{t("Accepted", "已受理")}</ProductBadge></div> : null}
            {selected.advance ? <div><Bank size={18} /><span><small>{t("Advance / disbursement", "垫款 / 放款")}</small><b>{selected.advance.id}</b></span><ProductBadge tone={selected.advance.callbackStatus === "Received" ? "confirmed" : "assumption"}>{selected.advance.callbackStatus}</ProductBadge></div> : null}
          </section>

          <footer className="finance-case-actions">
            {selected.advance && !repaymentCompleted ? <Button appearance="primary" icon={<ArrowRight size={17} />} iconPosition="after" onClick={() => navigate(`/coop/payables?view=batches&payable=${selected.advance?.payableReference ?? ""}`)}>{t("Review settlement batch", "查看结算批次")}</Button> : <Button appearance="secondary" icon={<Phone size={17} />} onClick={() => navigate(`/farmer/ussd?farmer=${selected.farmer.id}`)}>{t("Open farmer channel", "打开奶农渠道")}</Button>}
          </footer>
        </aside>
      </section>
    </div>
  );
}
