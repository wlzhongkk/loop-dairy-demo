import {
  ArrowRight,
  Bank,
  CheckCircle,
  ClipboardText,
  Clock,
  Coins,
  Drop,
  Gauge,
  PlugsConnected,
  Receipt,
  Path,
  Scan,
  Sparkle,
  Truck,
  Users,
  WarningCircle,
} from "@phosphor-icons/react";
import { Button, Field, Input, Select } from "@fluentui/react-components";
import { useMemo, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { MilkRecordPassport } from "../components/MilkRecordPassport";
import { ProductBadge } from "../components/ProductBadge";
import { localizeRoute, localizeStatus, useLanguage } from "../i18n/LanguageContext";
import { useDemo } from "../store/DemoContext";
import type { FacilityPayoutMode } from "../types";

function kes(value: number) { return `KES ${value.toLocaleString("en-KE")}`; }

const readinessEvidenceZh: Record<string, string> = {
  "90-day delivery continuity": "90 天交奶连续性",
  "Current confirmed payable": "当前确认应付款",
  "Verification variance": "复核差异率",
  "Existing exposure": "现有风险敞口",
  "Delivery data": "交奶数据",
  "Prior advance": "历史垫款",
  "Pending verification": "待复核",
  "Open quality dispute": "未解决质量争议",
};

function WorkspaceHeading({ kicker, title, description, badge }: { kicker: string; title: string; description: string; badge?: React.ReactNode }) {
  return <header className="workspace-heading"><div><span className="section-kicker">{kicker}</span><h1>{title}</h1><p>{description}</p></div>{badge}</header>;
}

function MetricStrip({ items }: { items: { label: string; value: string; note: string; icon: React.ComponentType<{ size?: number }> }[] }) {
  return <div className="metric-strip">{items.map(({ label, value, note, icon: Icon }) => <div key={label}><span><Icon size={20} /></span><small>{label}</small><strong>{value}</strong><em>{note}</em></div>)}</div>;
}

export function CooperativeOverviewPage() {
  const { state } = useDemo(); const { t, language } = useLanguage(); const navigate = useNavigate();
  const coop = state.cooperatives[0];
  const pending = state.collections.filter((c) => c.cooperativeId === coop.id && c.status === "Pending verification");
  const pendingKyc = state.farmers.find((farmer) => farmer.cooperativeId === coop.id && farmer.kycStatus === "Pending");
  const repaymentException = state.repayments.find((repayment) => repayment.cooperativeId === coop.id && repayment.status === "Exception");
  return <div className="product-page">
    <WorkspaceHeading kicker={t("COOPERATIVE OPERATIONS", "合作社运营")} title={t("Morning milk operations", "早间收奶运营")} description={t("A real operational workspace for the cooperative team—not a finance-process slideshow.", "面向合作社团队的真实运营工作台，而不是融资流程幻灯片。")} badge={<ProductBadge tone="confirmed">{t("Operational system", "运营系统")}</ProductBadge>} />
    <MetricStrip items={[
      { label: t("Collected today", "今日收奶"), value: "1,591 L", note: t("41 farmer visits", "41 次奶农走访"), icon: Drop },
      { label: t("Awaiting verification", "等待复核"), value: String(pending.length), note: t("Office action required", "需要办公室处理"), icon: Clock },
      { label: t("Farmer payables", "奶农应付款"), value: kes(coop.currentPayables), note: t("July cycle", "7 月周期"), icon: Receipt },
      { label: t("Outstanding advances", "未结清垫款"), value: kes(coop.outstandingAdvance), note: t("LOOP callback records", "LOOP 回调记录"), icon: Bank },
    ]} />
    <div className="dashboard-grid">
      <section className="data-panel data-panel--wide">
          <header><div><span className="section-kicker">{t("TODAY'S TRANSPORT RUNS", "今日运输批次")}</span><h2>{t("Milk moving back to the cooperative", "正在归集回合作社的牛奶")}</h2></div><Button appearance="subtle" onClick={() => navigate("/coop/routes")}>{t("Open register", "查看批次台账")}</Button></header>
        <div className="route-board">{state.collectionRuns.filter((run) => run.cooperativeId === coop.id).slice(0, 3).map((run) => {
          const intakeReady = ["In transit", "Arrived", "Handed over"].includes(run.status);
          const progress = run.plannedFarmers ? Math.round((run.visitedFarmers / run.plannedFarmers) * 100) : 0;
          return <button key={run.id} type="button" onClick={() => navigate(intakeReady ? `/coop/intake?trip=${run.id}` : `/field?run=${run.id}`)}><span className="route-icon"><Truck size={21} /></span><div><strong>{run.id}</strong><small>{localizeRoute(run.routeName, language)} · {run.visitedFarmers}/{run.plannedFarmers} {t("farmers", "户")} · {run.collectedLitres} L</small><span className="route-progress"><i style={{ width: `${progress}%` }} /></span></div><b>{localizeStatus(run.status, language)}</b></button>;
        })}</div>
      </section>
      <section className="data-panel action-panel overview-intelligence-panel"><header><div><span className="section-kicker">{t("SMART EXCEPTION PRIORITIES", "智能异常优先事项")}</span><h2>{t("What needs attention first", "今天优先处理什么")}</h2></div><Button appearance="subtle" onClick={() => navigate("/coop/ai")}>{t("View all findings", "查看全部发现")}</Button></header>
        {pending[0] ? <button onClick={() => navigate(`/coop/collections/review?collection=${pending[0].id}&stage=reweigh`)}><span className="overview-ai-rank">01</span><span><strong>{t(`${pending.length} milk records cannot post yet`, `${pending.length} 条收奶记录尚不能入账`)}</strong><small>{t("Reweigh or quality checks are incomplete", "复称或质检尚未完成")}</small></span><ProductBadge tone="assumption">{t("Urgent", "紧急")}</ProductBadge><ArrowRight size={17}/></button> : null}
        {pendingKyc ? <button onClick={() => navigate(`/coop/onboarding?farmer=${pendingKyc.id}`)}><span className="overview-ai-rank">02</span><span><strong>{t(`${pendingKyc.name} cannot receive a LOOP offer`, `${pendingKyc.name} 暂时无法获得 LOOP Offer`)}</strong><small>{t("LOOP KYC result is still pending", "LOOP KYC 结果仍在处理中")}</small></span><ProductBadge tone="assumption">{t("Urgent", "紧急")}</ProductBadge><ArrowRight size={17}/></button> : null}
        {repaymentException ? <button onClick={() => navigate(`/coop/reconciliation?repayment=${repaymentException.id}`)}><span className="overview-ai-rank">03</span><span><strong>{t("Repayment amount does not match", "还款金额存在差异")}</strong><small>{repaymentException.id} · {kes(Math.abs(repaymentException.difference))} {t("difference", "差额")}</small></span><ProductBadge tone="sample">{t("Review", "关注")}</ProductBadge><ArrowRight size={17}/></button> : null}
        <footer><Sparkle size={16} weight="fill" /><span>{t("AI prioritizes and explains. People complete every business action.", "AI 负责排序和解释，具体业务操作仍由人员完成。")}</span></footer>
      </section>
    </div>
    <MilkRecordPassport compact />
  </div>;
}

export function FarmersPage() {
  const { state, getOutstandingAdvance, getReadiness } = useDemo(); const { t, language } = useLanguage(); const [query,setQuery]=useState("");
  const [searchParams] = useSearchParams();
  const requestedFarmer = searchParams.get("farmer");
  const rows=state.farmers.filter(f=>f.cooperativeId===state.cooperatives[0].id && `${f.name} ${f.memberNumber}`.toLowerCase().includes(query.toLowerCase()));
  return <div className="product-page"><WorkspaceHeading kicker={t("MEMBER OPERATIONS", "会员运营")} title={t("Farmer member registry", "奶农会员档案")} description={t("One operational identity links collection evidence, payables and LOOP references.", "一个运营身份连接收奶证据、应付款和 LOOP 编号。")}/>
    <div className="table-toolbar"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t("Search name or member number", "搜索姓名或会员编号")}/><Button appearance="primary">{t("Add farmer", "新增奶农")}</Button></div>
    <div className="data-table"><div className="data-table__head"><span>{t("Farmer", "奶农")}</span><span>{t("KYC link", "KYC 关联")}</span><span>{t("Credit readiness", "信用准备度")}</span><span>{t("July payable", "7 月应付款")}</span><span>{t("Advance", "垫款")}</span></div>{rows.map(f=><div className={`data-table__row${requestedFarmer === f.id ? " highlighted" : ""}`} key={f.id}><span className="primary-cell"><b>{f.name}</b><small>{f.memberNumber} · {f.village}</small></span><span><ProductBadge tone={f.kycStatus==="Verified"?"confirmed":"assumption"}>{localizeStatus(f.kycStatus,language)}</ProductBadge><small>{f.loopCustomerId??t("Not linked", "未关联")}</small></span><span><b>{localizeStatus(getReadiness(f.id)?.status??"Review",language)}</b><small>{getReadiness(f.id)?.reason}</small></span><span><b>{kes(f.monthlyPayable)}</b><small>{f.lastDeliveryDate}</small></span><span><b>{kes(getOutstandingAdvance(f.id))}</b><small>{f.paymentChannel}</small></span></div>)}</div>
  </div>;
}

export function CreditReadinessPage() {
  const { state }=useDemo(); const {t,language}=useLanguage();
  return <div className="product-page"><WorkspaceHeading kicker={t("OPERATIONAL EVIDENCE", "运营证据")} title={t("Credit readiness—not a credit score", "信用准备度，而非信用评分")} description={t("The cooperative explains whether verified operating data is ready for LOOP evaluation. LOOP still owns the financial decision.", "合作社解释运营数据是否已具备供 LOOP 评估的条件；金融决策仍由 LOOP 负责。")} badge={<ProductBadge tone="assumption">{t("No invented score", "不虚构评分")}</ProductBadge>}/>
    <div className="readiness-grid">{state.readiness.filter(r=>r.cooperativeId===state.cooperatives[0].id).map(r=>{const f=state.farmers.find(x=>x.id===r.farmerId)!;return <article key={r.farmerId} className={`readiness-card readiness-card--${r.status.toLowerCase()}`}><header><div><strong>{f.name}</strong><small>{f.memberNumber}</small></div><ProductBadge tone={r.status==="Ready"?"confirmed":r.status==="Blocked"?"assumption":"proposed"}>{localizeStatus(r.status,language)}</ProductBadge></header><p>{language==="zh"?(r.status==="Ready"?"合作社证据已确认，可提交 LOOP 评估。":r.status==="Blocked"?"身份状态阻止金融评估。":"运营证据需要人工复核。") : r.reason}</p><div>{r.evidence.map(e=><span key={e.label}><small>{language === "zh" ? (readinessEvidenceZh[e.label] ?? e.label) : e.label}</small><b>{language === "zh" ? localizeStatus(e.value, language).replace("days active", "天有交奶").replace("delivery", "条交奶") : e.value}</b></span>)}</div></article>})}</div>
    <div className="boundary-note"><CheckCircle size={21} weight="fill"/><div><strong>{t("Boundary", "边界")}</strong><p>{t("Ready means the operational evidence is complete enough to send. It does not mean approved, eligible or guaranteed by LOOP.", "“就绪”只表示运营证据足以提交，不代表 LOOP 已批准、已授信或提供保证。")}</p></div></div>
  </div>;
}

export function RoutesPage() {
  const { state, createCollectionRun } = useDemo();
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [view, setView] = useState<"trips" | "routes">("trips");
  const [showCreate, setShowCreate] = useState(false);
  const routes = state.routes.filter((route) => route.cooperativeId === state.cooperatives[0].id);
  const runs = state.collectionRuns.filter((run) => run.cooperativeId === state.cooperatives[0].id);
  const [routeId, setRouteId] = useState(routes[0]?.id ?? "");
  const selectedRoute = routes.find((route) => route.id === routeId) ?? routes[0];
  const [agentId, setAgentId] = useState(selectedRoute?.agentId ?? "");
  const [shift, setShift] = useState<"Morning" | "Evening">("Morning");
  const [plannedFarmers, setPlannedFarmers] = useState(String(selectedRoute?.assignedFarmers ?? 0));
  const [plannedLitres, setPlannedLitres] = useState(String(selectedRoute?.plannedLitres ?? 0));
  const arrivedRuns = runs.filter((run) => ["Arrived", "Handed over"].includes(run.status)).length;
  const activeRuns = runs.filter((run) => ["Accepted", "Collecting", "Collection completed", "In transit"].includes(run.status)).length;
  const assignedRuns = runs.filter((run) => ["Draft", "Assigned"].includes(run.status)).length;
  const totalLitres = runs.reduce((sum, run) => sum + run.collectedLitres, 0);

  function selectRoute(nextRouteId: string) {
    const route = routes.find((candidate) => candidate.id === nextRouteId);
    setRouteId(nextRouteId);
    if (route) {
      setAgentId(route.agentId);
      setPlannedFarmers(String(route.assignedFarmers));
      setPlannedLitres(String(route.plannedLitres));
    }
  }

  function submitRun(event: FormEvent) {
    event.preventDefault();
    const runId = createCollectionRun({
      routeId,
      date: "22 Jul 2026",
      shift,
      agentId,
      plannedFarmers: Number(plannedFarmers),
      plannedLitres: Number(plannedLitres),
    });
    setShowCreate(false);
    navigate(`/coop/routes?run=${runId}`);
  }

  return <div className="product-page route-operations-page">
    <WorkspaceHeading
      kicker={t("COLLECTION OPERATIONS", "收奶运营")}
      title={t("Daily collection runs and route setup", "每日收奶任务与路线设置")}
      description={t(
        "Create and assign each daily collection run from a route, then track field execution, transport and cooperative arrival.",
        "基于路线创建并分配每日收奶任务，持续追踪现场执行、运输和合作社到站。",
      )}
      badge={<ProductBadge tone="confirmed">{t("Route → task → collection → intake", "路线 → 任务 → 收奶 → 入站")}</ProductBadge>}
    />

    <div className="route-operations-tabs" role="tablist" aria-label={t("Route workspace view", "路线工作台视图")}>
      <button type="button" role="tab" aria-selected={view === "trips"} className={view === "trips" ? "active" : ""} onClick={() => setView("trips")}>
        <Truck size={18} />
        <span>{t("Today's collection runs", "今日收奶任务")}</span>
        <b>{runs.length}</b>
      </button>
      <button type="button" role="tab" aria-selected={view === "routes"} className={view === "routes" ? "active" : ""} onClick={() => setView("routes")}>
        <Path size={18} />
        <span>{t("Route setup", "路线设置")}</span>
        <b>{routes.length}</b>
      </button>
    </div>

    {view === "trips" ? <>
      <div className="route-run-toolbar">
        <div><strong>{t("Daily collection execution", "每日收奶执行")}</strong><span>{t("The cooperative publishes the work; assigned staff accept and execute it in the Field App.", "合作社发布任务，指定现场人员在 App 中接收并执行。")}</span></div>
        <Button appearance="primary" onClick={() => setShowCreate((value) => !value)}>{showCreate ? t("Close form", "收起表单") : t("Create collection run", "创建收奶任务")}</Button>
      </div>

      {showCreate && <form className="collection-run-form" onSubmit={submitRun}>
        <header><div><span className="section-kicker">{t("NEW DAILY RUN", "新增每日任务")}</span><h2>{t("Publish work to the Field App", "发布任务到现场人员 App")}</h2><p>{t("Route defaults are copied into this run and may be adjusted before publishing.", "系统从路线复制默认配置，管理员可在发布前调整。")}</p></div></header>
        <div>
          <Field label={t("Run date", "任务日期")}><Input type="date" value="2026-07-22" readOnly /></Field>
          <Field label={t("Route", "来源路线")} required><Select value={routeId} onChange={(event) => selectRoute(event.target.value)}>{routes.map((route) => <option key={route.id} value={route.id}>{localizeRoute(route.name, language)} · {route.region}</option>)}</Select></Field>
          <Field label={t("Shift", "班次")} required><Select value={shift} onChange={(event) => setShift(event.target.value as "Morning" | "Evening")}><option value="Morning">{t("Morning", "早班")}</option><option value="Evening">{t("Evening", "晚班")}</option></Select></Field>
          <Field label={t("Assigned field owner", "指定现场负责人")} required><Select value={agentId} onChange={(event) => setAgentId(event.target.value)}>{state.agents.filter((agent) => agent.cooperativeId === state.cooperatives[0].id).map((agent) => <option value={agent.id} key={agent.id}>{agent.name}</option>)}</Select></Field>
          <Field label={t("Planned farmers", "计划走访奶农")} required><Input type="number" min={1} value={plannedFarmers} onChange={(_, data) => setPlannedFarmers(data.value)} /></Field>
          <Field label={t("Planned litres", "计划奶量")} required><Input type="number" min={1} contentAfter="L" value={plannedLitres} onChange={(_, data) => setPlannedLitres(data.value)} /></Field>
        </div>
        <footer><span>{t("Publishing creates an assigned task; it does not create any milk collection record yet.", "发布后只生成待执行任务，此时还不会产生任何收奶单。")}</span><Button appearance="primary" type="submit">{t("Publish collection run", "发布收奶任务")}</Button></footer>
      </form>}

      <div className="route-run-summary">
        <div><small>{t("Assigned / draft", "待接收 / 草稿")}</small><strong>{assignedRuns}</strong><span>{t("Waiting for staff acceptance", "等待现场人员接收")}</span></div>
        <div><small>{t("Active", "执行中")}</small><strong>{activeRuns}</strong><span>{t("Collecting or transporting", "正在收奶或运输")}</span></div>
        <div><small>{t("Arrived", "已到站")}</small><strong>{arrivedRuns}</strong><span>{t("Ready for intake reconciliation", "可进入入站核对")}</span></div>
        <div><small>{t("Recorded litres", "任务累计奶量")}</small><strong>{totalLitres.toLocaleString()} L</strong><span>{t("Before cooperative reweighing", "合作社复称前数量")}</span></div>
      </div>

      <section className="route-run-panel">
        <header>
          <div>
            <span className="section-kicker">{t("22 JUL · MORNING", "7 月 22 日 · 早班")}</span>
            <h2>{t("Collection run register", "每日收奶任务台账")}</h2>
            <p>{t("Each run starts as assigned work, accumulates field records, then continues through transport and intake.", "每条任务从人员分配开始，逐步归集现场收奶单，并继续进入运输和入站。")}</p>
          </div>
        </header>
        <div className="route-run-table">
          <div className="route-run-row route-run-row--head">
            <span>{t("Run / route", "任务 / 路线")}</span>
            <span>{t("Assigned owner", "指定负责人")}</span>
            <span>{t("Visit progress", "走访进度")}</span>
            <span>{t("Actual / planned", "实际 / 计划奶量")}</span>
            <span>{t("Execution time", "执行时间")}</span>
            <span>{t("Status", "状态")}</span>
            <span>{t("Action", "操作")}</span>
          </div>
          {runs.map((run) => {
            const isAtIntake = ["In transit", "Arrived", "Handed over"].includes(run.status);
            return <div className="route-run-row" key={run.id}>
              <span className="route-run-primary"><b>{run.id}</b><small>{localizeRoute(run.routeName, language)} · {run.shift === "Morning" ? t("Morning", "早班") : t("Evening", "晚班")}</small></span>
              <span><b>{run.agentName}</b><small>{t("Published by cooperative dispatch", "由合作社调度发布")}</small></span>
              <span><b>{run.visitedFarmers}/{run.plannedFarmers} {t("farmers", "户")}</b><small>{run.collectionIds.length} {t("collection records", "笔收奶单")}</small></span>
              <span><b>{run.collectedLitres.toLocaleString()} / {run.plannedLitres.toLocaleString()} L</b><small>{run.containers} {t("containers recorded", "个奶桶已登记")}</small></span>
              <span><b>{run.startedAt ?? t("Not started", "尚未开始")}</b><small>{run.departedAt ? `${t("Departed", "返程")} ${run.departedAt}${run.arrivedAt ? ` · ${t("Arrived", "到站")} ${run.arrivedAt}` : ""}` : t("Field execution", "现场执行阶段")}</small></span>
              <span><ProductBadge tone={["Arrived", "Handed over"].includes(run.status) ? "confirmed" : run.status === "Assigned" ? "sample" : "proposed"}>{localizeStatus(run.status, language)}</ProductBadge></span>
              <span><Button appearance={["Arrived", "Handed over"].includes(run.status) ? "primary" : "secondary"} onClick={() => navigate(isAtIntake ? `/coop/intake?trip=${run.id}` : `/field?run=${run.id}`)}>{["Arrived", "Handed over"].includes(run.status) ? t("Open intake", "进入入站") : t("Open task", "查看任务")}</Button></span>
            </div>;
          })}
        </div>
      </section>
    </> : <section className="route-setup-panel">
      <header>
        <div><span className="section-kicker">{t("ROUTE MASTER DATA", "路线基础资料")}</span><h2>{t("Configured collection routes", "已配置收奶路线")}</h2><p>{t("Routes define service coverage and defaults. They do not represent today's execution until a collection run is published.", "路线只定义服务范围和默认配置；发布每日收奶任务后，才形成当天的实际执行。")}</p></div>
      </header>
      <div className="route-setup-table">
        <div className="route-setup-row route-setup-row--head"><span>{t("Route", "路线")}</span><span>{t("Coverage", "覆盖区域")}</span><span>{t("Default owner", "默认负责人")}</span><span>{t("Assigned farmers", "关联奶农")}</span><span>{t("Planned volume", "计划奶量")}</span><span>{t("Configuration", "配置状态")}</span></div>
        {routes.map((route) => {
          const agent = state.agents.find((candidate) => candidate.id === route.agentId);
          return <div className="route-setup-row" key={route.id}>
            <span className="route-run-primary"><b>{localizeRoute(route.name, language)}</b><small>{route.id}</small></span>
            <span><b>{route.region}</b><small>{t("Cooperative service area", "合作社服务区域")}</small></span>
            <span><b>{agent?.name}</b><small>{agent?.phone}</small></span>
            <span><b>{route.assignedFarmers}</b><small>{t("Active members on route", "条路线上的有效奶农")}</small></span>
            <span><b>{route.plannedLitres.toLocaleString()} L</b><small>{t("Daily planning reference", "每日计划参考值")}</small></span>
            <span><ProductBadge tone="confirmed">{t("Configured", "已配置")}</ProductBadge></span>
          </div>;
        })}
      </div>
    </section>}
  </div>;
}

export function CollectionLedgerPage() {
  const { state, addDraftCollection } = useDemo();
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(searchParams.get("status") ?? "all");
  const [showImport, setShowImport] = useState(false);
  const [importStage, setImportStage] = useState<"ready" | "review" | "imported">("ready");
  const [uncertainValueConfirmed, setUncertainValueConfirmed] = useState(false);
  const cooperativeId = state.cooperatives[0]?.id;
  const records = state.collections.filter((item) => item.cooperativeId === cooperativeId);
  const visibleRecords = records.filter((item) => {
    const farmer = state.farmers.find((candidate) => candidate.id === item.farmerId);
    const matchesQuery = `${item.id} ${item.receiptNumber ?? ""} ${farmer?.name ?? ""} ${farmer?.memberNumber ?? ""} ${item.route}`
      .toLowerCase()
      .includes(query.toLowerCase());
    const matchesStatus =
      status === "all" ||
      (status === "pending" && item.status === "Pending verification") ||
      (status === "confirmed" && item.status === "Confirmed") ||
      (status === "exception" && item.status === "Disputed");
    return matchesQuery && matchesStatus;
  });
  const pendingCount = records.filter((item) => item.status === "Pending verification").length;
  const confirmedCount = records.filter((item) => item.status === "Confirmed").length;
  const exceptionCount = records.filter((item) => item.status === "Disputed").length;

  function openRecord(collectionId: string, collectionStatus: string) {
    const stage = collectionStatus === "Confirmed" ? "receipt" : collectionStatus === "Disputed" ? "quality" : "reweigh";
    navigate(`/coop/collections/review?collection=${collectionId}&stage=${stage}`);
  }

  const paperImportRows = [
    { farmerId: "farmer-1042", member: "MBR-1042", name: "Mary Wanjiku", litres: 46, confidence: 99 },
    { farmerId: "farmer-1187", member: "MBR-1187", name: "Peter Otieno", litres: 39, confidence: 96 },
    { farmerId: "farmer-1234", member: "MBR-1234", name: "Amina Njeri", litres: 31, confidence: 84 },
  ];
  const importBatchId = "AI-1607-NORTH-01";

  function importPaperDrafts() {
    if (!state.collections.some((item) => item.importBatchId === importBatchId)) {
      paperImportRows.forEach((row) => {
        addDraftCollection({
          farmerId: row.farmerId,
          litres: row.litres,
          route: "North route",
          agentName: "Grace Muthoni",
          source: "AI extraction",
          importBatchId,
        });
      });
    }
    setImportStage("imported");
  }

  return (
    <div className="product-page milk-records-page">
      <WorkspaceHeading
        kicker={t("MILK RECORDS", "收奶记录")}
        title={t("Collection records and acceptance", "收奶记录与验收处理")}
        description={t(
          "One list preserves every field record. Pending records continue into reweighing, quality inspection and purchase receipt posting without creating a separate ledger.",
          "一个列表保留全部现场原始记录；待处理记录继续完成复称、质检和采购入库，不再拆分成独立台账与复核菜单。",
        )}
        badge={<Button appearance="secondary" icon={<Scan size={18} />} onClick={() => setShowImport((current) => !current)}>{t("Import paper records", "导入纸质记录")}</Button>}
      />

      {showImport ? (
        <section className="paper-import-workbench" aria-label={t("AI-assisted paper import", "AI 辅助纸质导入")}>
          <header>
            <div>
              <span className="section-kicker">{t("OPTIONAL RECORD IMPORT", "可选记录导入")}</span>
              <h2>{t("Create draft milk records from a paper sheet", "从纸质收奶单生成草稿记录")}</h2>
              <p>{t(
                "Use this for historical backfill or temporary paper operations. Imported rows enter the normal acceptance queue and never create a payable directly.",
                "用于历史补录或临时纸质作业；导入记录只进入正常验收队列，不会直接形成应付款。",
              )}</p>
            </div>
            <ProductBadge tone="sample"><Sparkle size={15} weight="fill" /> {t("Human review required", "必须人工复核")}</ProductBadge>
          </header>
          <div className="paper-import-layout">
            <div className="paper-import-source">
              <div className="paper-import-source__top"><b>GITHUNGURI DAIRY</b><span>16 JUL 2026</span></div>
              <small>{t("Morning collection · North route", "早间收奶 · 北线")}</small>
              {paperImportRows.map((row) => <span key={row.member}><b>{row.member}</b><em>{row.name}</em><strong>{row.litres}{row.confidence < 90 ? "?" : ""} L</strong></span>)}
              <footer>{t("Collector", "收奶员")} · Grace Muthoni</footer>
            </div>
            <div className="paper-import-review">
              {importStage === "ready" ? (
                <div className="paper-import-empty">
                  <Scan size={28} />
                  <strong>{t("Paper sheet ready for extraction", "纸质收奶单已准备就绪")}</strong>
                  <p>{t("AI will propose farmer, quantity and route fields as editable drafts.", "AI 将奶农、数量和路线识别为可修改的草稿字段。")}</p>
                  <Button appearance="primary" icon={<Sparkle size={17} />} onClick={() => setImportStage("review")}>{t("Extract draft rows", "提取草稿记录")}</Button>
                </div>
              ) : (
                <>
                  <div className="paper-import-table">
                    <div><span>{t("Farmer", "奶农")}</span><span>{t("Quantity", "数量")}</span><span>{t("Confidence / action", "置信度 / 操作")}</span></div>
                    {paperImportRows.map((row) => {
                      const needsCheck = row.confidence < 90 && !uncertainValueConfirmed;
                      return <div className={needsCheck ? "needs-review" : ""} key={row.member}>
                        <span><b>{row.name}</b><small>{row.member}</small></span>
                        <strong>{row.litres} L</strong>
                        <span>{needsCheck ? <Button size="small" appearance="secondary" onClick={() => setUncertainValueConfirmed(true)}>{t("Confirm 31 L", "确认 31 升")}</Button> : <ProductBadge tone="confirmed">{row.confidence}%</ProductBadge>}</span>
                      </div>;
                    })}
                  </div>
                  {importStage === "imported" ? (
                    <div className="paper-import-success"><CheckCircle size={20} weight="fill" /><span><b>{t("3 drafts imported", "已导入 3 条草稿")}</b><small>{t("No payable was created. Continue in the acceptance queue.", "尚未形成应付款，请继续进入验收队列。")}</small></span><Button appearance="primary" onClick={() => navigate(`/coop/collections/review?source=ai&batch=${importBatchId}`)}>{t("Review imported records", "复核导入记录")}</Button></div>
                  ) : (
                    <footer><span>{t("The uncertain value must be confirmed before import.", "低置信度数值确认后才能导入。")}</span><Button appearance="primary" disabled={!uncertainValueConfirmed} onClick={importPaperDrafts}>{t("Import 3 drafts", "导入 3 条草稿")}</Button></footer>
                  )}
                </>
              )}
            </div>
          </div>
        </section>
      ) : null}

      <section className="milk-record-summary" aria-label={t("Collection record summary", "收奶记录汇总")}>
        <span><ClipboardText size={20} /><small>{t("All records", "全部记录")}</small><strong>{records.length}</strong><em>{t("Original field evidence retained", "保留现场原始凭证")}</em></span>
        <span><Clock size={20} /><small>{t("Awaiting acceptance", "等待验收")}</small><strong>{pendingCount}</strong><em>{t("Reweigh, quality or posting required", "需要复称、质检或入库")}</em></span>
        <span><CheckCircle size={20} /><small>{t("Posted", "已完成入库")}</small><strong>{confirmedCount}</strong><em>{t("Inventory and payable created", "已形成库存与应付款")}</em></span>
        <span><WarningCircle size={20} /><small>{t("Exceptions", "异常记录")}</small><strong>{exceptionCount}</strong><em>{t("Rejected or disputed", "拒收或争议处理")}</em></span>
      </section>

      <nav className="milk-record-tabs" aria-label={t("Collection record statuses", "收奶记录状态")}>
        {[
          ["all", t("All records", "全部记录"), records.length],
          ["pending", t("Awaiting acceptance", "待验收"), pendingCount],
          ["confirmed", t("Posted", "已完成"), confirmedCount],
          ["exception", t("Exceptions", "异常"), exceptionCount],
        ].map(([value, label, count]) => (
          <button type="button" className={status === value ? "active" : ""} key={String(value)} onClick={() => setStatus(String(value))}>
            <span>{label}</span><b>{count}</b>
          </button>
        ))}
      </nav>

      <section className="milk-record-list-panel">
        <div className="milk-record-toolbar">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("Search collection, receipt, farmer or route", "搜索收奶单、凭证、奶农或路线")}
          />
          <Button appearance="secondary" onClick={() => setStatus("pending")}>{t("Open acceptance queue", "查看待验收队列")}</Button>
        </div>

        <div className="milk-record-table" role="table" aria-label={t("Milk collection records", "收奶记录列表")}>
          <div className="milk-record-row milk-record-row--head" role="row">
            <span>{t("Collection / receipt", "收奶单 / 凭证")}</span>
            <span>{t("Farmer", "奶农")}</span>
            <span>{t("Route / collector", "路线 / 收奶人员")}</span>
            <span>{t("Field / confirmed", "现场 / 确认数量")}</span>
            <span>{t("Quality / value", "质量 / 金额")}</span>
            <span>{t("Current step", "当前环节")}</span>
          </div>
          {visibleRecords.map((collection) => {
            const farmer = state.farmers.find((item) => item.id === collection.farmerId);
            const value = (collection.confirmedLitres ?? 0) * (collection.pricePerLitre ?? 0);
            const currentStep =
              collection.status === "Confirmed"
                ? t("Purchase receipt posted", "采购入库已过账")
                : collection.status === "Disputed"
                  ? t("Exception review", "异常处理中")
                  : t("Start reweighing", "进入复称");
            return (
              <button type="button" className="milk-record-row" key={collection.id} onClick={() => openRecord(collection.id, collection.status)}>
                <span><b>{collection.id}</b><small>{collection.receiptNumber ?? t("No field receipt", "无现场凭证")}</small></span>
                <span><b>{farmer?.name ?? "—"}</b><small>{farmer?.memberNumber ?? "—"}</small></span>
                <span><b>{localizeRoute(collection.route, language)}</b><small>{collection.agentName}</small></span>
                <span><b>{collection.fieldLitres} / {collection.confirmedLitres ?? "—"} L</b><small>{collection.adjustmentReason ?? t("Awaiting cooperative confirmation", "等待合作社确认")}</small></span>
                <span><b>{collection.qualityGrade ?? t("Pending", "待检测")} · {value ? kes(value) : "—"}</b><small>{collection.pricePerLitre ? `${kes(collection.pricePerLitre)} / L` : t("Price not posted", "尚未过账单价")}</small></span>
                <span><ProductBadge tone={collection.status === "Confirmed" ? "confirmed" : collection.status === "Disputed" ? "assumption" : "sample"}>{localizeStatus(collection.status, language)}</ProductBadge><small>{currentStep} →</small></span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export function CooperativeFacilityPage() {
  const {state,drawFacility}=useDemo();const{t}=useLanguage();const[mode,setMode]=useState<FacilityPayoutMode>("Controlled account");const[done,setDone]=useState(false);
  const coop=state.cooperatives[0]; const existing=state.facilities.find(f=>f.cooperativeId===coop.id);
  return <div className="product-page"><WorkspaceHeading kicker={t("PROPOSED FINANCE EXTENSION", "建议的金融扩展")} title={t("Cooperative Milk Purchase Facility", "合作社牛奶采购融资")} description={t("A separate product for cooperatives that need working capital to pay farmers earlier. The cooperative—not the farmer—is the proposed borrower.", "为需要提前支付奶农的合作社提供独立营运资金产品；建议借款人为合作社，而非奶农。") } badge={<ProductBadge tone="proposed">{t("Proposed concept", "建议概念")}</ProductBadge>}/>
    <div className="facility-layout"><section className="facility-summary"><span className="section-kicker">{t("FACILITY POSITION", "融资头寸")}</span><h2>{existing?.id??"FAC-2201"}</h2><div className="facility-number"><small>{t("Approved limit", "批准额度")}</small><strong>{kes(existing?.approvedLimit??1500000)}</strong></div><div className="facility-meter"><i style={{width:`${((existing?.drawnAmount??620000)/(existing?.approvedLimit??1500000))*100}%`}}/></div><div className="facility-stats"><span><small>{t("Drawn", "已提款")}</small><b>{kes(existing?.drawnAmount??620000)}</b></span><span><small>{t("Repaid", "已偿还")}</small><b>{kes(existing?.repaidAmount??280000)}</b></span><span><small>{t("Available", "可用")}</small><b>{kes((existing?.approvedLimit??1500000)-(existing?.drawnAmount??620000))}</b></span></div></section>
      <section className="data-panel"><header><div><span className="section-kicker">{t("NEW DRAWDOWN", "新增提款")}</span><h2>{t("Choose how funds reach farmers", "选择资金如何到达奶农")}</h2></div></header><div className="payout-options"><button className={mode==="Controlled account"?"active":""} onClick={()=>setMode("Controlled account")}><Bank size={22}/><strong>{t("Controlled account", "受控账户")}</strong><p>{t("LOOP funds a controlled cooperative account; approved farmer payments are released from the batch.", "LOOP 向受控合作社账户提供资金，再按已批准的奶农付款批次释放。")}</p></button><button className={mode==="Direct farmer payout"?"active":""} onClick={()=>setMode("Direct farmer payout")}><Users size={22}/><strong>{t("Direct farmer payout", "直接支付奶农")}</strong><p>{t("LOOP pays the approved farmer list directly while the cooperative keeps the procurement ledger.", "LOOP 直接向已批准奶农清单付款，合作社保留采购台账。")}</p></button></div><Button appearance="primary" disabled={done} onClick={()=>{drawFacility(coop.id,450000,mode);setDone(true)}}>{done?t("Sample drawdown created", "示例提款已创建"):t("Create sample drawdown", "创建示例提款")}</Button></section></div>
    <div className="boundary-note boundary-note--proposed"><WarningCircle size={21}/><div><strong>{t("Why this is separate", "为什么必须分开")}</strong><p>{t("This facility changes the borrower, money flow and risk model. It must not be mixed into the current farmer-advance rules.", "该融资改变了借款人、资金流和风险模型，不能混入现有奶农垫款规则。")}</p></div></div>
  </div>;
}
