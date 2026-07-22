import {
  ArrowRight,
  Bank,
  CheckCircle,
  Clock,
  Coins,
  Drop,
  Gauge,
  MapPin,
  PlugsConnected,
  Receipt,
  Path,
  TrendUp,
  Users,
  WarningCircle,
} from "@phosphor-icons/react";
import { Button, Select } from "@fluentui/react-components";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MilkRecordPassport } from "../components/MilkRecordPassport";
import { ProductBadge } from "../components/ProductBadge";
import { localizeStatus, useLanguage } from "../i18n/LanguageContext";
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
  const { state } = useDemo(); const { t } = useLanguage(); const navigate = useNavigate();
  const coop = state.cooperatives[0];
  const pending = state.collections.filter((c) => c.cooperativeId === coop.id && c.status === "Pending verification");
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
          <header><div><span className="section-kicker">{t("TODAY'S ROUTES", "今日路线")}</span><h2>{t("Collection progress by route", "按路线查看收奶进度")}</h2></div><Button appearance="subtle" onClick={() => navigate("/coop/routes")}>{t("Open routes", "查看路线")}</Button></header>
        <div className="route-board">{state.routes.filter(r => r.cooperativeId === coop.id).map(route => { const pct = Math.round(route.visitedFarmers / route.assignedFarmers * 100); return <button key={route.id} type="button" onClick={() => navigate("/coop/routes")}><span className="route-icon"><Path size={21} /></span><div><strong>{route.name}</strong><small>{route.visitedFarmers}/{route.assignedFarmers} {t("farmers", "位奶农")} · {route.collectedLitres} L</small><span className="route-progress"><i style={{ width: `${pct}%` }} /></span></div><b>{pct}%</b></button>; })}</div>
      </section>
      <section className="data-panel action-panel"><header><div><span className="section-kicker">{t("ACTION QUEUE", "待办队列")}</span><h2>{t("Decisions needed", "需要处理的事项")}</h2></div></header>
        {pending.slice(0,3).map(item => { const f=state.farmers.find(x=>x.id===item.farmerId); return <button key={item.id} onClick={() => navigate("/coop/verification")}><WarningCircle size={19} /><span><strong>{f?.name}</strong><small>{item.fieldLitres} L · {item.route}</small></span><ArrowRight size={17}/></button>; })}
        <button onClick={() => navigate("/coop/readiness")}><Gauge size={19}/><span><strong>{t("2 readiness exceptions", "2 个准备度异常")}</strong><small>{t("KYC and delivery evidence", "KYC 与交付证据")}</small></span><ArrowRight size={17}/></button>
      </section>
    </div>
    <MilkRecordPassport compact />
  </div>;
}

export function FarmersPage() {
  const { state, getOutstandingAdvance, getReadiness } = useDemo(); const { t, language } = useLanguage(); const [query,setQuery]=useState("");
  const rows=state.farmers.filter(f=>f.cooperativeId===state.cooperatives[0].id && `${f.name} ${f.memberNumber}`.toLowerCase().includes(query.toLowerCase()));
  return <div className="product-page"><WorkspaceHeading kicker={t("MEMBER OPERATIONS", "会员运营")} title={t("Farmer member registry", "奶农会员档案")} description={t("One operational identity links collection evidence, payables and LOOP references.", "一个运营身份连接收奶证据、应付款和 LOOP 编号。")}/>
    <div className="table-toolbar"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t("Search name or member number", "搜索姓名或会员编号")}/><Button appearance="primary">{t("Add farmer", "新增奶农")}</Button></div>
    <div className="data-table"><div className="data-table__head"><span>{t("Farmer", "奶农")}</span><span>{t("KYC link", "KYC 关联")}</span><span>{t("Credit readiness", "信用准备度")}</span><span>{t("July payable", "7 月应付款")}</span><span>{t("Advance", "垫款")}</span></div>{rows.map(f=><div className="data-table__row" key={f.id}><span className="primary-cell"><b>{f.name}</b><small>{f.memberNumber} · {f.village}</small></span><span><ProductBadge tone={f.kycStatus==="Verified"?"confirmed":"assumption"}>{localizeStatus(f.kycStatus,language)}</ProductBadge><small>{f.loopCustomerId??t("Not linked", "未关联")}</small></span><span><b>{localizeStatus(getReadiness(f.id)?.status??"Review",language)}</b><small>{getReadiness(f.id)?.reason}</small></span><span><b>{kes(f.monthlyPayable)}</b><small>{f.lastDeliveryDate}</small></span><span><b>{kes(getOutstandingAdvance(f.id))}</b><small>{f.paymentChannel}</small></span></div>)}</div>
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
  const {state}=useDemo();const{t}=useLanguage();
  return <div className="product-page"><WorkspaceHeading kicker={t("FIELD NETWORK", "现场网络")} title={t("Collection routes and agents", "收奶路线与现场人员")} description={t("Plan daily visits, monitor litres and identify variance before office verification.", "计划每日走访，在办公室复核前监控奶量并识别差异。")}/><div className="route-card-grid">{state.routes.filter(r=>r.cooperativeId===state.cooperatives[0].id).map(r=>{const a=state.agents.find(x=>x.id===r.agentId)!;const pct=Math.round(r.visitedFarmers/r.assignedFarmers*100);return <article key={r.id}><header><span><MapPin size={21}/></span><div><strong>{r.name}</strong><small>{r.region}</small></div><ProductBadge tone={r.status==="Completed"?"confirmed":"sample"}>{r.status}</ProductBadge></header><div className="route-stat"><span><small>{t("Agent", "现场人员")}</small><b>{a.name}</b></span><span><small>{t("Visited", "已走访")}</small><b>{r.visitedFarmers}/{r.assignedFarmers}</b></span><span><small>{t("Collected", "已收奶")}</small><b>{r.collectedLitres} L</b></span></div><div className="route-progress route-progress--large"><i style={{width:`${pct}%`}}/></div><footer><span>{t("Sync", "同步")}: {a.syncStatus}</span><b>{t("Variance", "差异率")} {a.varianceRate}%</b></footer></article>})}</div></div>;
}

export function CollectionLedgerPage() {
  const {state}=useDemo();const{t,language}=useLanguage();
  return <div className="product-page"><WorkspaceHeading kicker={t("MILK LEDGER", "收奶台账")} title={t("Every field record, preserved", "保留每一条现场原始记录")} description={t("Draft and confirmed quantities remain visible together for audit and dispute handling.", "草稿量与确认量并排保留，用于审计和争议处理。")}/><div className="data-table"><div className="data-table__head data-table__head--ledger"><span>{t("Receipt", "凭证")}</span><span>{t("Farmer", "奶农")}</span><span>{t("Source", "来源")}</span><span>{t("Field / confirmed", "现场 / 确认")}</span><span>{t("Value", "金额")}</span><span>{t("Status", "状态")}</span></div>{state.collections.filter(c=>c.cooperativeId===state.cooperatives[0].id).map(c=>{const f=state.farmers.find(x=>x.id===c.farmerId)!;const value=(c.confirmedLitres??0)*(c.pricePerLitre??0);return <div className="data-table__row data-table__row--ledger" key={c.id}><span className="primary-cell"><b>{c.receiptNumber}</b><small>{c.id}</small></span><span><b>{f.name}</b><small>{f.memberNumber}</small></span><span><b>{c.source}</b><small>{c.agentName}</small></span><span><b>{c.fieldLitres} / {c.confirmedLitres??"—"} L</b><small>{c.adjustmentReason??t("No adjustment", "无调整")}</small></span><span><b>{value?kes(value):"—"}</b><small>{c.qualityGrade??t("Pending quality", "待质检")}</small></span><span><ProductBadge tone={c.status==="Confirmed"?"confirmed":c.status==="Disputed"?"assumption":"sample"}>{localizeStatus(c.status,language)}</ProductBadge></span></div>})}</div></div>;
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

export function ReconciliationPage() {
  const{state}=useDemo();const{t,language}=useLanguage();
  return <div className="product-page"><WorkspaceHeading kicker={t("SETTLEMENT CONTROL", "结算控制")} title={t("Financing reconciliation", "融资对账")} description={t("Match cooperative check-off batches to LOOP repayment references and isolate exceptions.", "将合作社代扣批次与 LOOP 还款编号匹配，并隔离异常。")}/><MetricStrip items={[{label:t("Matched today","今日匹配"),value:"KES 540,000",note:t("18 repayments","18 笔还款"),icon:CheckCircle},{label:t("Pending","待处理"),value:"KES 82,000",note:t("3 records","3 条记录"),icon:Clock},{label:t("Difference","差异"),value:"KES 12,500",note:t("1 exception","1 个异常"),icon:WarningCircle},{label:t("Recovery rate","回款率"),value:"96.8%",note:t("Current cycle","当前周期"),icon:TrendUp}]}/><div className="data-table"><div className="data-table__head"><span>{t("Repayment", "还款")}</span><span>{t("Product", "产品")}</span><span>{t("Settlement batch", "结算批次")}</span><span>{t("Amount", "金额")}</span><span>{t("Difference", "差异")}</span></div>{state.repayments.map(r=><div className="data-table__row" key={r.id}><span className="primary-cell"><b>{r.id}</b><small>{r.referenceId}</small></span><span><b>{r.product}</b><small>{r.initiatedAt}</small></span><span><b>{r.settlementBatch}</b><small>{r.cooperativeId}</small></span><span><b>{kes(r.amount)}</b><small>{r.completedAt??t("Pending", "待处理")}</small></span><span><ProductBadge tone={r.status==="Matched"?"confirmed":r.status==="Exception"?"assumption":"sample"}>{localizeStatus(r.status,language)}</ProductBadge><small>{r.difference?kes(r.difference):t("Balanced", "平衡")}</small></span></div>)}</div></div>;
}
