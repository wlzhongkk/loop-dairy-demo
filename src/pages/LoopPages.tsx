import {
  ArrowClockwise,
  ArrowDown,
  ArrowRight,
  Bank,
  Buildings,
  CheckCircle,
  Clock,
  Coins,
  Database,
  Gauge,
  PlugsConnected,
  Sparkle,
  TrendUp,
  WarningCircle,
} from "@phosphor-icons/react";
import { Button, Input, Select } from "@fluentui/react-components";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ProductBadge } from "../components/ProductBadge";
import { localizeStatus, useLanguage } from "../i18n/LanguageContext";
import { useDemo } from "../store/DemoContext";

function kes(value:number){return `KES ${value.toLocaleString("en-KE")}`;}
function Header({kicker,title,description,badge}:{kicker:string;title:string;description:string;badge?:React.ReactNode}){return <header className="workspace-heading"><div><span className="section-kicker">{kicker}</span><h1>{title}</h1><p>{description}</p></div>{badge}</header>}

export function LoopOverviewPage(){const{state}=useDemo();const{t}=useLanguage();const nav=useNavigate();const live=state.cooperatives.filter(c=>c.status==="Live").length;const attention=state.cooperatives.filter(c=>c.status==="Attention").length;const outstanding=state.cooperatives.reduce((s,c)=>s+c.outstandingAdvance,0);return <div className="product-page loop-page"><Header kicker={t("DAIRY PARTNER PORTFOLIO","奶业合作组合")} title={t("Operate the network, not the cooperative's ledger","管理合作网络，而非接管合作社台账")} description={t("A conceptual partner-operations layer for visibility, data readiness, integration health and recovery exceptions. LOOP's existing systems remain authoritative for lending.","用于查看合作方、数据准备度、集成健康度与回款异常的概念运营层；LOOP 现有系统仍是信贷权威来源。")} badge={<ProductBadge tone="proposed">{t("Concept view—not core lending","概念视图，不是核心信贷")}</ProductBadge>}/>
<div className="loop-kpi-grid"><article><Buildings size={22}/><small>{t("Connected cooperatives","已连接合作社")}</small><strong>{live+attention}</strong><span>{live} {t("live","正常")} · {attention} {t("attention","需关注")}</span></article><article><Database size={22}/><small>{t("Operational data ready","运营数据就绪")}</small><strong>91.4%</strong><span>{t("Across connected partners","覆盖已连接合作方")}</span></article><article><Bank size={22}/><small>{t("Outstanding farmer advances","未结清奶农垫款")}</small><strong>{kes(outstanding)}</strong><span>{t("Callback-linked records","已关联回调记录")}</span></article><article><TrendUp size={22}/><small>{t("Recovery performance","回款表现")}</small><strong>96.8%</strong><span>{t("Current settlement cycle","当前结算周期")}</span></article></div>
<div className="dashboard-grid"><section className="data-panel data-panel--wide"><header><div><span className="section-kicker">{t("PARTNER NETWORK","合作方网络")}</span><h2>{t("Cooperative operating health","合作社运营健康度")}</h2></div><Button appearance="subtle" onClick={()=>nav("/loop/partners")}>{t("View all","查看全部")}</Button></header><div className="partner-list">{state.cooperatives.map(c=><button key={c.id} onClick={()=>nav("/loop/partners")}><span className={`partner-status-dot partner-status-dot--${c.status.toLowerCase()}`}/><div><strong>{c.name}</strong><small>{c.region} · {c.integrationMode}</small></div><span><b>{c.dataQuality}%</b><small>{t("data quality","数据质量")}</small></span><span><b>{kes(c.outstandingAdvance)}</b><small>{t("outstanding","未结清")}</small></span><ProductBadge tone={c.status==="Live"?"confirmed":c.status==="Attention"?"assumption":"sample"}>{c.status}</ProductBadge></button>)}</div></section><section className="data-panel action-panel"><header><div><span className="section-kicker">{t("EXCEPTIONS","异常")}</span><h2>{t("Needs partner action","需要合作方处理")}</h2></div></header><button onClick={()=>nav("/loop/integration")}><WarningCircle size={19}/><span><strong>{t("Payable callback failed","应付款事件投递失败")}</strong><small>Ridgeway · PAY-RD-2038</small></span><ArrowRight size={17}/></button><button onClick={()=>nav("/loop/recovery")}><Clock size={19}/><span><strong>{t("Repayment pending match","还款等待匹配")}</strong><small>REP-6303 · KES 82,000</small></span><ArrowRight size={17}/></button><button onClick={()=>nav("/loop/readiness")}><Gauge size={19}/><span><strong>{t("KYC blocks 2 records","KYC 阻塞 2 条记录")}</strong><small>{t("No offer can be shown","不能展示融资方案")}</small></span><ArrowRight size={17}/></button></section></div></div>}

export function LoopPartnersPage(){const{state}=useDemo();const{t}=useLanguage();return <div className="product-page loop-page"><Header kicker={t("PARTNER MANAGEMENT","合作方管理")} title={t("Cooperative portfolio","合作社组合")} description={t("KiliMax provides the complete operating system and embedded LOOP finance journey for participating cooperatives.","KiliMax 为参与合作社提供完整运营系统，并内嵌 LOOP 金融流程。")}/><div className="partner-card-grid">{state.cooperatives.map(c=><article key={c.id}><header><span><Buildings size={22}/></span><div><strong>{c.name}</strong><small>{c.region}</small></div><ProductBadge tone={c.integrationMode==="KiliMax Full Stack"?"confirmed":"sample"}>{c.integrationMode}</ProductBadge></header><div className="partner-card-stats"><span><small>{t("Farmers","奶农")}</small><b>{c.farmersCount.toLocaleString()}</b></span><span><small>{t("Data quality","数据质量")}</small><b>{c.dataQuality}%</b></span><span><small>{t("Current payables","当前应付款")}</small><b>{kes(c.currentPayables)}</b></span></div><div className="partner-connection"><PlugsConnected size={19}/><div><strong>{c.integrationMode==="KiliMax Full Stack"?t("KiliMax cooperative operating system","KiliMax 合作社运营系统"):t("KiliMax onboarding plan","KiliMax 上线计划")}</strong><small>{t("Last sync","最近同步")}: {c.lastSyncAt}</small></div></div><footer><span>{t("Processor label","乳企标识")}: {c.processorLabel}</span><b>{c.status}</b></footer></article>)}</div></div>}

export function LoopReadinessPage(){const{state}=useDemo();const{t,language}=useLanguage();return <div className="product-page loop-page"><Header kicker={t("DATA ACCEPTANCE GATE","数据接收门槛")} title={t("Operational data readiness","运营数据准备度")} description={t("Explain why a record can—or cannot—enter LOOP's financial evaluation. This view never approves credit.","解释一条记录为何能或不能进入 LOOP 金融评估；本页面绝不批准授信。") } badge={<ProductBadge tone="confirmed">{t("Decision boundary protected","决策边界受保护")}</ProductBadge>}/><div className="readiness-funnel"><div><span>2,536</span><small>{t("Active farmers","活跃奶农")}</small></div><ArrowRight/><div><span>2,318</span><small>{t("KYC linked","已关联 KYC")}</small></div><ArrowRight/><div><span>2,104</span><small>{t("Verified payable","已确认应付款")}</small></div><ArrowRight/><div><span>1,956</span><small>{t("Ready for evaluation","可提交评估")}</small></div></div><div className="data-table"><div className="data-table__head"><span>{t("Farmer","奶农")}</span><span>{t("Cooperative","合作社")}</span><span>{t("Readiness","准备度")}</span><span>{t("Evidence","证据")}</span><span>{t("Boundary","边界")}</span></div>{state.readiness.map(r=>{const f=state.farmers.find(x=>x.id===r.farmerId)!;const c=state.cooperatives.find(x=>x.id===r.cooperativeId)!;return <div className="data-table__row" key={r.farmerId}><span className="primary-cell"><b>{f.name}</b><small>{f.memberNumber} · {f.loopCustomerId??t("No LOOP ID","无 LOOP ID")}</small></span><span><b>{c.name}</b><small>{c.integrationMode}</small></span><span><ProductBadge tone={r.status==="Ready"?"confirmed":r.status==="Blocked"?"assumption":"proposed"}>{localizeStatus(r.status,language)}</ProductBadge><small>{r.updatedAt}</small></span><span><b>{r.evidence.filter(e=>e.result==="Positive").length}/{r.evidence.length} {t("positive","通过")}</b><small>{r.reason}</small></span><span><b>{t("Send to LOOP evaluation","提交 LOOP 评估")}</b><small>{t("Not an approval","不是批准")}</small></span></div>})}</div></div>}

export function LoopFinancePage(){const{state}=useDemo();const{t}=useLanguage();return <div className="product-page loop-page"><Header kicker={t("FINANCE PRODUCTS","金融产品")} title={t("Two products, two borrowers, two money flows","两个产品、两个借款人、两套资金流")} description={t("Farmer Advance reflects the current business understanding. Cooperative Milk Purchase Facility is shown as a separate proposed extension.","奶农垫款反映当前业务理解；合作社牛奶采购融资作为独立建议扩展展示。")}/><div className="finance-product-grid"><article><ProductBadge tone="confirmed">{t("Current understanding","当前理解")}</ProductBadge><Bank size={28}/><h2>{t("Farmer Advance","奶农垫款")}</h2><p>{t("Borrower/user: farmer. Basis: confirmed milk payable. LOOP disburses directly after farmer opt-in.","借款/使用方：奶农；依据：已确认奶款；奶农主动申请后 LOOP 直接放款。")}</p><div><span><small>{t("Active advances","活跃垫款")}</small><b>{state.advances.filter(a=>a.status==="Disbursed").length}</b></span><span><small>{t("Gross amount","名义金额")}</small><b>{kes(state.advances.reduce((s,a)=>s+(a.status==="Disbursed"?a.grossAmount:0),0))}</b></span></div></article><article><ProductBadge tone="proposed">{t("Proposed extension","建议扩展")}</ProductBadge><Coins size={28}/><h2>{t("Cooperative Milk Purchase Facility","合作社牛奶采购融资")}</h2><p>{t("Borrower: cooperative. Purpose: pay farmers earlier. Funds use a controlled account or direct farmer payout.","借款人：合作社；用途：提前支付奶农；资金进入受控账户或直接付给奶农。")}</p><div><span><small>{t("Facilities","融资额度")}</small><b>{state.facilities.length}</b></span><span><small>{t("Total drawn","累计提款")}</small><b>{kes(state.facilities.reduce((s,f)=>s+f.drawnAmount,0))}</b></span></div></article></div><section className="data-panel"><header><div><span className="section-kicker">{t("RECENT FINANCE EVENTS","近期金融事件")}</span><h2>{t("References returned to the operating layer","返回运营层的金融编号")}</h2></div></header><div className="finance-events">{state.advances.map(a=><div key={a.id}><span><Bank size={18}/></span><div><strong>{a.id} · {kes(a.grossAmount)}</strong><small>{a.offerId} · {a.payableReference}</small></div><ProductBadge tone={a.status==="Repaid"?"confirmed":"sample"}>{a.status}</ProductBadge></div>)}{state.facilities.map(f=><div key={f.id}><span><Coins size={18}/></span><div><strong>{f.id} · {kes(f.drawnAmount)}</strong><small>{f.payoutMode} · {f.settlementReference}</small></div><ProductBadge tone="proposed">{f.status}</ProductBadge></div>)}</div></section></div>}

export function LoopRecoveryPage(){const{state}=useDemo();const{t}=useLanguage();return <div className="product-page loop-page"><Header kicker={t("RECOVERY OPERATIONS","回款运营")} title={t("Repayment and partner exceptions","还款与合作方异常")} description={t("LOOP remains source of truth for repayment status; KiliMax supplies settlement references and displays returned results.","LOOP 仍是还款状态的权威来源；KiliMax 提供结算编号并展示返回结果。")}/><div className="recovery-summary"><article><CheckCircle size={23}/><strong>{kes(540000)}</strong><span>{t("Matched in current cycle","本周期已匹配")}</span></article><article><Clock size={23}/><strong>{kes(82000)}</strong><span>{t("Pending partner remittance","等待合作方汇款")}</span></article><article><WarningCircle size={23}/><strong>{kes(12500)}</strong><span>{t("Unresolved difference","未解决差异")}</span></article></div><div className="data-table"><div className="data-table__head"><span>{t("Reference","编号")}</span><span>{t("Cooperative","合作社")}</span><span>{t("Product","产品")}</span><span>{t("Amount","金额")}</span><span>{t("Status","状态")}</span></div>{state.repayments.map(r=>{const c=state.cooperatives.find(x=>x.id===r.cooperativeId)!;return <div className="data-table__row" key={r.id}><span className="primary-cell"><b>{r.id}</b><small>{r.settlementBatch}</small></span><span><b>{c.name}</b><small>{c.region}</small></span><span><b>{r.product}</b><small>{r.referenceId}</small></span><span><b>{kes(r.amount)}</b><small>{r.difference?`${t("Difference","差异")} ${kes(r.difference)}`:t("Balanced","平衡")}</small></span><span><ProductBadge tone={r.status==="Matched"?"confirmed":r.status==="Exception"?"assumption":"sample"}>{r.status}</ProductBadge></span></div>})}</div></div>}

export function LoopIntegrationPageV2(){
  const{state}=useDemo();
  const{t,language}=useLanguage();
  const[searchParams,setSearchParams]=useSearchParams();
  const[query,setQuery]=useState("");
  const[statusFilter,setStatusFilter]=useState("all");
  const[directionFilter,setDirectionFilter]=useState("all");
  const[detailTab,setDetailTab]=useState<"request"|"response"|"timeline">("request");
  const[retryQueued,setRetryQueued]=useState<string[]>([]);
  const requested=searchParams.get("event");
  const connectionEvents=state.integrationEvents.filter(event=>event.type!=="delivery.draft.created");
  const selected=connectionEvents.find(event=>event.id===requested||event.referenceId===requested)??connectionEvents[0]!;
  const payloads:Record<string,string[]>={
    "profile.requested":[t("Consent ID","授权编号"),t("Cooperative and farmer number","合作社与奶农编号"),t("Verified mobile","已验证手机号"),t("Requested profile fields","申请资料字段")],
    "profile.returned":[t("KiliMax farmer ID","KiliMax 奶农编号"),t("Membership status","成员状态"),t("Authorized profile fields","授权资料字段"),t("Disclosure log","披露日志")],
    "kyc.completed":[t("LOOP customer ID","LOOP 客户编号"),t("KYC status","KYC 状态"),t("Safe reason code","可展示原因码"),t("Decision time","决策时间")],
    "payable.confirmed":[t("Cooperative and farmer IDs","合作社与奶农编号"),t("LOOP customer ID","LOOP 客户编号"),t("Payable ID and amount","应付款编号与金额"),t("Unused financeable balance","未占用可融资余额")],
    "offer.available":[t("Decision and offer IDs","资格与 Offer 编号"),t("Available limit","可用额度"),t("Fee summary","费用摘要"),t("Expiry and safe status","有效期与可展示状态")],
    "application.received":[t("Offer and application IDs","Offer 与申请编号"),t("Selected amount","申请金额"),t("Farmer channel","奶农渠道"),t("Consent timestamp","授权时间")],
    "advance.disbursed":[t("Offer, application and advance IDs","Offer、申请与垫款编号"),t("Gross, fee and net amount","名义金额、费用与净到账"),t("Payment reference","支付流水"),t("Advance status","垫款状态")],
    "repayment.completed":[t("Advance and repayment IDs","垫款与还款编号"),t("Settlement batch","结算批次"),t("Paid amount","还款金额"),t("Matching result","匹配结果")],
  };
  const selectedPayload=payloads[selected.type]??[t("Reference ID","业务编号"),t("Cooperative ID","合作社编号"),t("Event status","事件状态"),t("Event timestamp","事件时间")];
  const endpointByType:Record<string,string>={
    "profile.requested":"/partner/v1/farmers/profile",
    "profile.returned":"/loop/v1/farmers/profile-result",
    "kyc.completed":"/webhooks/loop/kyc",
    "payable.confirmed":"/loop/v1/payables",
    "offer.available":"/webhooks/loop/offers",
    "application.received":"/webhooks/loop/applications",
    "advance.disbursed":"/webhooks/loop/disbursements",
    "repayment.completed":"/webhooks/loop/repayments",
    "readiness.updated":"/webhooks/loop/readiness",
    "delivery.draft.created":"/internal/v1/collections/events",
  };
  const eventMeta=(event:typeof selected)=>{
    const inbound=event.direction==="LOOP → KiliMax";
    const transport=event.type==="profile.requested"?"inbound-api":event.type==="profile.returned"?"api-response":inbound?"webhook":"outbound-api";
    const endpoint=endpointByType[event.type]??(inbound?"/webhooks/loop/events":"/loop/v1/events");
    const queued=retryQueued.includes(event.id);
    const displayStatus=queued?"Pending":event.status;
    const httpCode=event.status==="Delivered"?(inbound?200:202):event.status==="Failed"?503:null;
    const latency=event.status==="Delivered"?`${118+(event.id.charCodeAt(event.id.length-1)%7)*37} ms`:event.status==="Failed"?"10,004 ms":"—";
    return{
      inbound,
      transport,
      endpoint,
      displayStatus,
      httpCode,
      latency,
      method:"POST",
      correlationId:`corr-${event.id.toLowerCase()}`,
      idempotencyKey:`${event.type}:${event.referenceId}`,
    };
  };
  const transportLabel=(transport:string)=>transport==="webhook"
    ?t("Inbound webhook","入站 Webhook")
    :transport==="inbound-api"
      ?t("Inbound API request","入站 API 请求")
      :transport==="api-response"
        ?t("API response","API 响应")
        :t("Outbound API","出站 API");
  const selectedMeta=eventMeta(selected);
  const visibleEvents=connectionEvents.filter(event=>{
    const haystack=`${event.type} ${event.referenceId} ${event.id}`.toLowerCase();
    return(!query||haystack.includes(query.toLowerCase()))
      &&(statusFilter==="all"||eventMeta(event).displayStatus===statusFilter)
      &&(directionFilter==="all"||event.direction===directionFilter);
  });
  const deliveredCount=connectionEvents.filter(event=>eventMeta(event).displayStatus==="Delivered").length;
  const failedCount=connectionEvents.filter(event=>eventMeta(event).displayStatus==="Failed").length;
  const pendingCount=connectionEvents.filter(event=>eventMeta(event).displayStatus==="Pending").length;
  const statusLabel=(status:string)=>language==="zh"
    ?(status==="Delivered"?"成功":status==="Failed"?"失败":status==="Retried"?"已重试":"待处理")
    :status;
  const statusTone=(status:string)=>status==="Delivered"?"confirmed":status==="Failed"?"assumption":"sample";
  const requestBody=JSON.stringify({
    event_id:selected.id,
    event_type:selected.type,
    cooperative_id:selected.cooperativeId,
    business_reference:selected.referenceId,
    occurred_at:selected.occurredAt,
    data_fields:selectedPayload,
  },null,2);
  const responseBody=JSON.stringify(selectedMeta.displayStatus==="Failed"?{
    accepted:false,
    error_code:"UPSTREAM_UNAVAILABLE",
    message:"Target service did not acknowledge the event within the delivery window.",
    retryable:true,
  }:{
    accepted:selectedMeta.displayStatus==="Delivered",
    status:selectedMeta.displayStatus.toLowerCase(),
    reference:selected.referenceId,
    correlation_id:selectedMeta.correlationId,
  },null,2);

  return <div className="product-page loop-page">
    <Header
      kicker={t("API & WEBHOOK OPERATIONS","API 与 Webhook 运维")}
      title={t("LOOP connection monitor","LOOP 连接监控")}
      description={t("Monitor API requests and LOOP callbacks, investigate failed deliveries and safely queue retries.","监控 API 请求与 LOOP 回调，定位投递失败，并将异常消息安全加入重试队列。")}
      badge={<ProductBadge tone="sample">{t("KiliMax technical operations","KiliMax 技术运维")}</ProductBadge>}
    />

    <section className="integration-health-strip" aria-label={t("Connection health","连接健康度")}>
      <article><span className="integration-health-dot integration-health-dot--live"/><div><small>{t("Connection","连接状态")}</small><strong>{t("Operational","运行正常")}</strong></div><b>99.2%</b></article>
      <article><CheckCircle size={20}/><div><small>{t("Delivered","成功投递")}</small><strong>{deliveredCount}</strong></div><b>{t("Last 24 hours","最近 24 小时")}</b></article>
      <article className={failedCount?"is-alert":""}><WarningCircle size={20}/><div><small>{t("Failed","投递失败")}</small><strong>{failedCount}</strong></div><b>{t("Needs review","需要处理")}</b></article>
      <article><Clock size={20}/><div><small>{t("Retry queue","重试队列")}</small><strong>{pendingCount}</strong></div><b>p95 · 340 ms</b></article>
    </section>

    <section className="integration-monitor-toolbar" aria-label={t("Event filters","事件筛选")}>
      <Input
        value={query}
        onChange={(_,data)=>setQuery(data.value)}
        placeholder={t("Search event, reference or ID","搜索事件、业务编号或事件 ID")}
        aria-label={t("Search integration events","搜索集成事件")}
      />
      <Select value={statusFilter} onChange={event=>setStatusFilter(event.target.value)} aria-label={t("Filter by status","按状态筛选")}>
        <option value="all">{t("All statuses","全部状态")}</option>
        <option value="Delivered">{t("Delivered","成功")}</option>
        <option value="Failed">{t("Failed","失败")}</option>
        <option value="Pending">{t("Pending","待处理")}</option>
      </Select>
      <Select value={directionFilter} onChange={event=>setDirectionFilter(event.target.value)} aria-label={t("Filter by direction","按方向筛选")}>
        <option value="all">{t("All directions","全部方向")}</option>
        <option value="KiliMax → LOOP">{t("Outbound API","KiliMax → LOOP")}</option>
        <option value="LOOP → KiliMax">{t("Inbound webhook","LOOP → KiliMax")}</option>
      </Select>
      <span>{visibleEvents.length} {t("events","条事件")}</span>
    </section>

    <div className="integration-monitor-layout">
      <section className="data-panel integration-monitor-list">
        <header><div><span className="section-kicker">{t("DELIVERY LOG","投递日志")}</span><h2>{t("API requests and callbacks","API 请求与回调")}</h2></div></header>
        <div className="integration-monitor-table" role="table" aria-label={t("Integration delivery log","集成投递日志")}>
          <div className="integration-monitor-table__head" role="row">
            <span>{t("Event","事件")}</span><span>{t("Direction / endpoint","方向 / Endpoint")}</span><span>{t("Response","响应")}</span><span>{t("Status","状态")}</span>
          </div>
          {visibleEvents.map(event=>{
            const meta=eventMeta(event);
            return <button type="button" role="row" className={event.id===selected.id?"active":""} key={event.id} onClick={()=>{setSearchParams({event:event.referenceId});setDetailTab("request");}}>
              <span><strong>{event.type}</strong><small>{event.occurredAt} · {event.referenceId}</small></span>
              <span><strong>{transportLabel(meta.transport)}</strong><small>{meta.method} {meta.endpoint}</small></span>
              <span><strong>{meta.httpCode??"—"} · {meta.latency}</strong><small>{t("Attempt","第")} {event.attempts||1} {t("of 3","次 / 最多 3 次")}</small></span>
              <span><ProductBadge tone={statusTone(meta.displayStatus)}>{statusLabel(meta.displayStatus)}</ProductBadge></span>
            </button>;
          })}
          {!visibleEvents.length&&<div className="integration-monitor-empty"><Database size={24}/><strong>{t("No matching events","没有符合条件的事件")}</strong><span>{t("Clear a filter or search another reference.","清除筛选条件或搜索其他业务编号。")}</span></div>}
        </div>
      </section>

      <section className="data-panel integration-monitor-detail">
        <header>
          <div><span className="section-kicker">{t("EVENT DETAIL","事件详情")}</span><h2>{selected.type}</h2><p>{selected.id} · {selected.occurredAt}</p></div>
          <div>
            <ProductBadge tone={statusTone(selectedMeta.displayStatus)}>{statusLabel(selectedMeta.displayStatus)}</ProductBadge>
            {selectedMeta.displayStatus==="Failed"&&<Button appearance="primary" icon={<ArrowClockwise size={17}/>} onClick={()=>setRetryQueued(ids=>ids.includes(selected.id)?ids:[...ids,selected.id])}>{t("Queue retry","加入重试")}</Button>}
          </div>
        </header>

        <div className="integration-event-facts">
          <span><small>{t("Direction","方向")}</small><b>{transportLabel(selectedMeta.transport)}</b></span>
          <span><small>Endpoint</small><b>{selectedMeta.method} {selectedMeta.endpoint}</b></span>
          <span><small>HTTP</small><b>{selectedMeta.httpCode??"—"} · {selectedMeta.latency}</b></span>
          <span><small>{t("Attempts","投递次数")}</small><b>{selected.attempts||1} / 3</b></span>
          <span><small>Correlation ID</small><b>{selectedMeta.correlationId}</b></span>
          <span><small>{t("Idempotency key","幂等键")}</small><b>{selectedMeta.idempotencyKey}</b></span>
        </div>

        {selectedMeta.displayStatus==="Failed"&&<div className="embedded-ai-signal embedded-ai-signal--warning">
          <Sparkle size={18} weight="fill"/>
          <div>
            <small>{t("AI failure summary","AI 失败原因摘要")}</small>
            <strong>{t("The payload passed local validation; the target service returned no successful acknowledgement.","数据已通过本地校验，但目标服务没有返回成功确认。")}</strong>
            <p>{t("Check upstream availability, then retry with the same idempotency key to avoid duplicate processing.","先检查上游服务可用性，再沿用同一幂等键重试，避免重复处理。")}</p>
          </div>
        </div>}

        <div className="integration-detail-tabs" role="tablist" aria-label={t("Event detail views","事件详情视图")}>
          {(["request","response","timeline"] as const).map(tab=><button type="button" role="tab" aria-selected={detailTab===tab} className={detailTab===tab?"active":""} key={tab} onClick={()=>setDetailTab(tab)}>{tab==="request"?t("Request","请求"):tab==="response"?t("Response","响应"):t("Timeline","处理记录")}</button>)}
        </div>

        {detailTab==="request"&&<div className="integration-code-panel"><header><span>{selectedMeta.method} {selectedMeta.endpoint}</span><b>application/json</b></header><pre>{requestBody}</pre><footer>{t("Sensitive personal fields are masked in the operations view.","技术运维页面中的敏感个人信息均已脱敏。")}</footer></div>}
        {detailTab==="response"&&<div className={`integration-code-panel${selectedMeta.displayStatus==="Failed"?" is-error":""}`}><header><span>HTTP {selectedMeta.httpCode??t("No response","无响应")}</span><b>{selectedMeta.latency}</b></header><pre>{responseBody}</pre></div>}
        {detailTab==="timeline"&&<div className="integration-delivery-timeline">
          <div className="complete"><span/><div><strong>{t("Event accepted by integration service","集成服务接收事件")}</strong><small>{selected.occurredAt} · {selectedMeta.correlationId}</small></div></div>
          <div className="complete"><span/><div><strong>{t("Schema and idempotency validated","Schema 与幂等校验通过")}</strong><small>{t("Payload mapped to partner contract","数据已映射至合作方接口契约")}</small></div></div>
          <div className={selectedMeta.displayStatus==="Delivered"?"complete":"failed"}><span/><div><strong>{selectedMeta.displayStatus==="Delivered"?t("Target acknowledged delivery","目标系统确认接收"):t("Target did not acknowledge delivery","目标系统未确认接收")}</strong><small>{selectedMeta.httpCode?`HTTP ${selectedMeta.httpCode} · ${selectedMeta.latency}`:t("Waiting for next attempt","等待下一次投递")}</small></div></div>
          {retryQueued.includes(selected.id)&&<div className="pending"><span/><div><strong>{t("Manual retry queued","已加入人工重试队列")}</strong><small>{t("The same idempotency key will be reused.","将继续使用同一个幂等键。")}</small></div></div>}
        </div>}
      </section>
    </div>
  </div>
}
