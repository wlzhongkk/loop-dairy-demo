import {
  ArrowRight,
  CheckCircle,
  ClipboardText,
  Clock,
  Database,
  MagnifyingGlass,
  PlugsConnected,
  Receipt,
  ShieldCheck,
  Sparkle,
  WarningCircle,
} from "@phosphor-icons/react";
import { Button, Input, Select } from "@fluentui/react-components";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { ProductBadge } from "../components/ProductBadge";
import { useLanguage } from "../i18n/LanguageContext";
import { useDemo } from "../store/DemoContext";

type FindingStatus = "Open" | "Acknowledged" | "Resolved";
type FindingSeverity = "Urgent" | "Review" | "Notice";
type FindingModule =
  | "Milk records"
  | "LOOP onboarding"
  | "Farmer payables"
  | "Reconciliation"
  | "Integration";

interface Finding {
  id: string;
  severity: FindingSeverity;
  module: FindingModule;
  title: string;
  summary: string;
  record: string;
  evidence: string[];
  recommendation: string;
  owner: string;
  route: string;
  status: FindingStatus;
  updatedAt: string;
}

export function AIWorkbenchPage() {
  const { state } = useDemo();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [moduleFilter, setModuleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("active");
  const [statusOverrides, setStatusOverrides] = useState<Record<string, FindingStatus>>({});

  const cooperativeId = state.cooperatives[0]?.id;
  const pendingCollections = state.collections.filter(
    (item) =>
      item.cooperativeId === cooperativeId &&
      item.status === "Pending verification",
  );
  const pendingKycFarmer = state.farmers.find(
    (item) => item.cooperativeId === cooperativeId && item.kycStatus === "Pending",
  );
  const exceptionRepayment = state.repayments.find(
    (item) => item.cooperativeId === cooperativeId && item.status === "Exception",
  );
  const failedEvent = state.integrationEvents.find(
    (item) => item.cooperativeId === cooperativeId && item.status === "Failed",
  );
  const financedPayableFarmer = state.farmers.find(
    (farmer) =>
      state.advances.some(
        (advance) =>
          advance.farmerId === farmer.id && advance.status === "Disbursed",
      ),
  );

  const findings = useMemo<Finding[]>(() => {
    const firstPending = pendingCollections[0];
    const rows: Finding[] = [
      {
        id: "AIF-2401",
        severity: "Urgent",
        module: "Milk records",
        title: t(
          `${pendingCollections.length} milk records cannot post yet`,
          `${pendingCollections.length} 条收奶记录尚不能入账`,
        ),
        summary: t(
          "Field quantities are present, but cooperative reweighing or quality checks are incomplete.",
          "现场数量已经记录，但合作社复称或质检尚未完成。",
        ),
        record: firstPending?.id ?? "COL-2473",
        evidence: [
          t("Status: awaiting acceptance", "状态：等待验收"),
          t(
            `Field quantity: ${firstPending?.fieldLitres ?? 76} L`,
            `现场数量：${firstPending?.fieldLitres ?? 76} L`,
          ),
          t("No posted purchase receipt", "尚未生成已过账采购入库单"),
        ],
        recommendation: t(
          "Open the acceptance record, complete reweighing and quality inspection, then post the purchase receipt.",
          "打开验收记录，完成复称与质检，再过账采购入库单。",
        ),
        owner: t("Milk intake supervisor", "收奶主管"),
        route: `/coop/collections/review?collection=${firstPending?.id ?? "COL-2473"}&stage=reweigh`,
        status: "Open",
        updatedAt: "09:18",
      },
      {
        id: "AIF-2402",
        severity: "Urgent",
        module: "LOOP onboarding",
        title: t(
          `${pendingKycFarmer?.name ?? "Amina Njeri"} cannot receive a LOOP offer`,
          `${pendingKycFarmer?.name ?? "Amina Njeri"} 暂时无法获得 LOOP Offer`,
        ),
        summary: t(
          "The farmer has operating records, but LOOP KYC has not returned a completed result.",
          "该奶农已有运营记录，但 LOOP KYC 尚未返回完成结果。",
        ),
        record: pendingKycFarmer?.memberNumber ?? "MBR-1234",
        evidence: [
          t("Cooperative membership: active", "合作社成员关系：有效"),
          t("LOOP service consent: recorded", "LOOP 服务授权：已记录"),
          t("KYC result: pending", "KYC 结果：处理中"),
        ],
        recommendation: t(
          "Open the farmer onboarding record and verify whether LOOP needs another document or a callback retry.",
          "打开奶农服务开通记录，检查 LOOP 是否需要补充资料或重试回调。",
        ),
        owner: t("Member services", "会员服务人员"),
        route: `/coop/onboarding?farmer=${pendingKycFarmer?.id ?? "farmer-1234"}`,
        status: "Open",
        updatedAt: "09:12",
      },
      {
        id: "AIF-2403",
        severity: "Review",
        module: "Farmer payables",
        title: t(
          "Payable includes an active LOOP check-off",
          "应付单包含一笔有效的 LOOP 代扣",
        ),
        summary: t(
          "The payable can be settled, but the reserved LOOP amount and farmer residual must remain linked to the same batch.",
          "该应付单可以结算，但 LOOP 预留金额与奶农剩余款必须进入同一个结算批次。",
        ),
        record: financedPayableFarmer
          ? `PAY-${financedPayableFarmer.memberNumber.replace(/\D/g, "")}-JUL26`
          : "PAY-1042-JUL26",
        evidence: [
          t("Gross payable: KES 10,000", "应付总额：KES 10,000"),
          t("Reserved check-off: KES 3,000", "预留代扣：KES 3,000"),
          t("Farmer residual: KES 7,000", "奶农剩余款：KES 7,000"),
        ],
        recommendation: t(
          "Review the automatically generated settlement allocation before approval. Do not enter another deduction manually.",
          "审批前复核系统自动生成的结算分配，不要重复手工登记代扣。",
        ),
        owner: t("Cooperative finance", "合作社财务"),
        route: financedPayableFarmer
          ? `/coop/payables?payable=PAY-${financedPayableFarmer.memberNumber.replace(/\D/g, "")}-JUL26`
          : "/coop/payables?payable=PAY-1042-JUL26",
        status: "Acknowledged",
        updatedAt: "08:56",
      },
      {
        id: "AIF-2404",
        severity: "Urgent",
        module: "Reconciliation",
        title: t(
          "LOOP repayment is lower than the reserved check-off",
          "LOOP 实收低于已预留代扣金额",
        ),
        summary: t(
          "The settlement reference is linked, but the received amount does not match the expected repayment.",
          "结算编号已经关联，但 LOOP 实收金额与应还金额不一致。",
        ),
        record: exceptionRepayment?.id ?? "RPY-5299",
        evidence: [
          t(
            `Expected: KES ${(exceptionRepayment?.expectedAmount ?? 3000).toLocaleString("en-KE")}`,
            `应还：KES ${(exceptionRepayment?.expectedAmount ?? 3000).toLocaleString("en-KE")}`,
          ),
          t(
            `Received: KES ${(exceptionRepayment?.amount ?? 2850).toLocaleString("en-KE")}`,
            `实收：KES ${(exceptionRepayment?.amount ?? 2850).toLocaleString("en-KE")}`,
          ),
          t(
            `Difference: KES ${Math.abs(exceptionRepayment?.difference ?? -150).toLocaleString("en-KE")}`,
            `差额：KES ${Math.abs(exceptionRepayment?.difference ?? -150).toLocaleString("en-KE")}`,
          ),
        ],
        recommendation: t(
          "Review the bank reference and LOOP repayment callback before reopening the settlement batch.",
          "在重新打开结算批次前，核对银行流水与 LOOP 还款回调。",
        ),
        owner: t("Cooperative finance", "合作社财务"),
        route: `/coop/reconciliation?repayment=${exceptionRepayment?.id ?? "RPY-5299"}`,
        status: "Open",
        updatedAt: "08:41",
      },
      {
        id: "AIF-2405",
        severity: "Review",
        module: "Integration",
        title: t(
          "A LOOP callback reached the retry threshold",
          "一条 LOOP 回调已达到重试阈值",
        ),
        summary: t(
          "The event passed schema checks, but the target service did not acknowledge delivery.",
          "事件已通过数据格式校验，但目标服务未确认接收。",
        ),
        record: failedEvent?.id ?? "EVT-REP-7114",
        evidence: [
          t("HTTP response: 503", "HTTP 响应：503"),
          t(`Attempts: ${failedEvent?.attempts ?? 3} / 3`, `投递次数：${failedEvent?.attempts ?? 3} / 3`),
          t("Idempotency key retained", "幂等键已保留"),
        ],
        recommendation: t(
          "Open the event, confirm the upstream service status and queue a safe retry with the same idempotency key.",
          "打开事件，确认上游服务状态，并使用相同幂等键安全重试。",
        ),
        owner: t("KiliMax integration operations", "KiliMax 集成运维"),
        route: `/coop/integration?event=${failedEvent?.referenceId ?? failedEvent?.id ?? "REP-7114"}`,
        status: "Open",
        updatedAt: "08:33",
      },
    ];
    return rows.map((item) => ({
      ...item,
      status: statusOverrides[item.id] ?? item.status,
    }));
  }, [
    exceptionRepayment,
    failedEvent,
    financedPayableFarmer,
    language,
    pendingCollections,
    pendingKycFarmer,
    statusOverrides,
  ]);

  const visibleFindings = findings.filter((item) => {
    const matchesQuery = `${item.id} ${item.title} ${item.record} ${item.module}`
      .toLowerCase()
      .includes(query.toLowerCase());
    const matchesModule = moduleFilter === "all" || item.module === moduleFilter;
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && item.status !== "Resolved") ||
      item.status === statusFilter;
    return matchesQuery && matchesModule && matchesStatus;
  });
  const [selectedId, setSelectedId] = useState("AIF-2401");
  const selected =
    findings.find((item) => item.id === selectedId) ?? visibleFindings[0] ?? findings[0];
  const openCount = findings.filter((item) => item.status === "Open").length;
  const urgentCount = findings.filter(
    (item) => item.status !== "Resolved" && item.severity === "Urgent",
  ).length;
  const acknowledgedCount = findings.filter(
    (item) => item.status === "Acknowledged",
  ).length;

  const severityTone = (severity: FindingSeverity) =>
    severity === "Urgent" ? "assumption" : severity === "Review" ? "sample" : "confirmed";

  return (
    <div className="page ai-operations-page">
      <PageHeader
        title={t("Smart exception center", "智能异常中心")}
        description={t(
          "A prioritized exception inbox built from cooperative records. AI explains the signal and opens the exact record; people still make every operational decision.",
          "基于合作社业务记录生成的异常处理队列。AI 解释信号并跳转到具体单据，所有业务决定仍由人员完成。",
        )}
        actions={
          <ProductBadge tone="sample">
            <Sparkle size={15} weight="fill" /> {t("Explainable suggestions", "可解释建议")}
          </ProductBadge>
        }
      />

      <section className="ai-ops-summary" aria-label={t("AI findings summary", "AI 发现汇总")}>
        <span><WarningCircle size={20} /><small>{t("Open findings", "待处理发现")}</small><strong>{openCount}</strong><em>{t("Needs an owner", "需要负责人处理")}</em></span>
        <span><ShieldCheck size={20} /><small>{t("Urgent", "紧急")}</small><strong>{urgentCount}</strong><em>{t("Blocks posting or finance", "阻塞入账或融资")}</em></span>
        <span><Clock size={20} /><small>{t("Acknowledged", "已接单")}</small><strong>{acknowledgedCount}</strong><em>{t("Work in progress", "正在处理中")}</em></span>
        <span><CheckCircle size={20} /><small>{t("Resolved today", "今日已解决")}</small><strong>6</strong><em>{t("Human-confirmed outcomes", "均由人员确认结果")}</em></span>
      </section>

      <section className="ai-ops-toolbar" aria-label={t("AI finding filters", "AI 发现筛选")}>
        <Input
          contentBefore={<MagnifyingGlass size={18} />}
          value={query}
          onChange={(_, data) => setQuery(data.value)}
          placeholder={t("Search finding or business record", "搜索发现或业务单据")}
        />
        <Select value={moduleFilter} onChange={(event) => setModuleFilter(event.target.value)}>
          <option value="all">{t("All modules", "全部业务模块")}</option>
          <option value="Milk records">{t("Milk records", "收奶记录")}</option>
          <option value="LOOP onboarding">{t("LOOP onboarding", "LOOP 服务开通")}</option>
          <option value="Farmer payables">{t("Farmer payables", "奶农应付款")}</option>
          <option value="Reconciliation">{t("Reconciliation", "还款对账")}</option>
          <option value="Integration">{t("Integration", "连接监控")}</option>
        </Select>
        <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="active">{t("Active findings", "进行中的发现")}</option>
          <option value="Open">{t("Open", "待处理")}</option>
          <option value="Acknowledged">{t("Acknowledged", "已接单")}</option>
          <option value="Resolved">{t("Resolved", "已解决")}</option>
          <option value="all">{t("All statuses", "全部状态")}</option>
        </Select>
        <span>{visibleFindings.length} {t("findings", "条发现")}</span>
      </section>

      <div className="ai-ops-layout">
        <section className="surface ai-finding-list">
          <div className="ai-finding-list__head">
            <span>{t("Finding / business record", "发现 / 业务单据")}</span>
            <span>{t("Module", "业务模块")}</span>
            <span>{t("Owner / status", "负责人 / 状态")}</span>
          </div>
          {visibleFindings.map((item) => (
            <button
              type="button"
              className={`ai-finding-row${item.id === selected.id ? " active" : ""}`}
              key={item.id}
              onClick={() => setSelectedId(item.id)}
            >
              <span className="ai-finding-row__main">
                <ProductBadge tone={severityTone(item.severity)}>
                  {item.severity === "Urgent"
                    ? t("Urgent", "紧急")
                    : item.severity === "Review"
                      ? t("Review", "关注")
                      : t("Notice", "提示")}
                </ProductBadge>
                <strong>{item.title}</strong>
                <small>{item.id} · {item.record} · {item.updatedAt}</small>
              </span>
              <span><b>{t(item.module, {
                "Milk records": "收奶记录",
                "LOOP onboarding": "LOOP 服务开通",
                "Farmer payables": "奶农应付款",
                Reconciliation: "还款对账",
                Integration: "连接监控",
              }[item.module])}</b><small>{item.summary}</small></span>
              <span><b>{item.owner}</b><ProductBadge tone={item.status === "Resolved" ? "confirmed" : item.status === "Acknowledged" ? "sample" : "assumption"}>{item.status === "Open" ? t("Open", "待处理") : item.status === "Acknowledged" ? t("Acknowledged", "已接单") : t("Resolved", "已解决")}</ProductBadge></span>
            </button>
          ))}
          {!visibleFindings.length ? (
            <div className="ai-finding-empty"><CheckCircle size={28} weight="fill" /><strong>{t("No findings match these filters", "没有符合筛选条件的发现")}</strong></div>
          ) : null}
        </section>

        <aside className="surface ai-finding-detail">
          <header>
            <div>
              <span className="section-kicker">{t("FINDING DETAIL", "发现详情")}</span>
              <h2>{selected.title}</h2>
              <p>{selected.id} · {selected.record}</p>
            </div>
            <ProductBadge tone={severityTone(selected.severity)}>
              {selected.severity === "Urgent" ? t("Urgent", "紧急") : t("Review", "关注")}
            </ProductBadge>
          </header>

          <div className="ai-finding-explanation">
            <Sparkle size={19} weight="fill" />
            <div><small>{t("Why AI raised this", "为什么产生这条提示")}</small><p>{selected.summary}</p></div>
          </div>

          <section>
            <h3><Database size={18} /> {t("Evidence used", "判断依据")}</h3>
            <ul className="ai-finding-evidence">
              {selected.evidence.map((item) => <li key={item}><CheckCircle size={16} weight="fill" /><span>{item}</span></li>)}
            </ul>
          </section>

          <section>
            <h3><ClipboardText size={18} /> {t("Recommended next step", "建议下一步")}</h3>
            <p className="ai-finding-recommendation">{selected.recommendation}</p>
          </section>

          <dl className="ai-finding-meta">
            <div><dt>{t("Business module", "业务模块")}</dt><dd>{selected.module}</dd></div>
            <div><dt>{t("Owner", "负责人")}</dt><dd>{selected.owner}</dd></div>
            <div><dt>{t("Status", "状态")}</dt><dd>{selected.status}</dd></div>
          </dl>

          <footer>
            {selected.status === "Open" ? (
              <Button appearance="secondary" onClick={() => setStatusOverrides((current) => ({ ...current, [selected.id]: "Acknowledged" }))}>
                {t("Acknowledge", "接单处理")}
              </Button>
            ) : null}
            <Button appearance="primary" icon={<ArrowRight size={17} />} iconPosition="after" onClick={() => navigate(selected.route)}>
              {t("Open business record", "打开业务单据")}
            </Button>
          </footer>
          <div className="ai-human-boundary">
            <ShieldCheck size={17} />
            <span>{t("AI does not approve receipts, change payables or make LOOP credit decisions.", "AI 不审批入库、不修改应付款，也不代替 LOOP 作出信用决策。")}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
