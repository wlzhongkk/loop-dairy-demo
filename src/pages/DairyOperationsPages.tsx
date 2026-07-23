import {
  ArrowRight,
  Bank,
  CheckCircle,
  ClipboardText,
  Clock,
  Database,
  Factory,
  MapPin,
  MagnifyingGlass,
  Receipt,
  ShieldCheck,
  Truck,
  WarningCircle,
} from "@phosphor-icons/react";
import { Button, Input, Select } from "@fluentui/react-components";
import { useMemo, useState, type ComponentType } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { ProductBadge } from "../components/ProductBadge";
import { localizeRoute, localizeStatus, useLanguage } from "../i18n/LanguageContext";
import { useDemo } from "../store/DemoContext";

const kes = (value: number) => `KES ${value.toLocaleString("en-KE")}`;

const inventoryLots = [
  {
    id: "LOT-GDC-0722",
    tank: "Cooling tank A",
    quantity: 2_840,
    sourceReceipts: 31,
    grade: "Mixed A/B",
    temperature: "3.8°C",
    status: "Ready to dispatch",
    dispatch: "DSP-0722-04",
  },
  {
    id: "LOT-GDC-0721",
    tank: "Cooling tank B",
    quantity: 1_960,
    sourceReceipts: 22,
    grade: "Grade A",
    temperature: "3.6°C",
    status: "Dispatched",
    dispatch: "DSP-0721-03",
  },
] as const;

const dispatches = [
  {
    id: "DSP-0722-04",
    lot: "LOT-GDC-0722",
    buyer: "Primary milk buyer",
    tanker: "KDA 482Q",
    seal: "SEAL-88314",
    quantity: 2_840,
    departedAt: "10:12",
    buyerReceipt: "Pending",
    status: "In transit",
  },
  {
    id: "DSP-0721-03",
    lot: "LOT-GDC-0721",
    buyer: "Primary milk buyer",
    tanker: "KDD 210M",
    seal: "SEAL-88297",
    quantity: 1_960,
    departedAt: "Yesterday, 16:40",
    buyerReceipt: "BRC-44018",
    status: "Buyer accepted",
  },
] as const;

const buyerReceivables = [
  {
    id: "AR-GDC-0722",
    statement: "BST-2026-07-22",
    buyer: "Primary milk buyer",
    dispatch: "DSP-0721-03",
    acceptedLitres: 1_952,
    gross: 97_600,
    deductions: 1_240,
    net: 96_360,
    bankReference: "BNK-884203",
    status: "Matched",
  },
  {
    id: "AR-GDC-0719",
    statement: "BST-2026-07-19",
    buyer: "Primary milk buyer",
    dispatch: "DSP-0719-02",
    acceptedLitres: 2_410,
    gross: 120_500,
    deductions: 2_050,
    net: 118_450,
    bankReference: "Awaiting payment",
    status: "Open",
  },
] as const;

function MetricStrip({
  items,
}: {
  items: Array<{ label: string; value: string; note: string; icon: ComponentType<{ size?: number }> }>;
}) {
  return (
    <div className="ops-metric-strip">
      {items.map(({ label, value, note, icon: Icon }) => (
        <article key={label}>
          <span><Icon size={20} /></span>
          <div><small>{label}</small><strong>{value}</strong><p>{note}</p></div>
        </article>
      ))}
    </div>
  );
}

export function IntakeOperationsPage() {
  const { state, setCollectionRunStatus } = useDemo();
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedRun = searchParams.get("trip");
  const runs = state.collectionRuns.filter(
    (run) => run.cooperativeId === state.cooperatives[0]?.id &&
      ["In transit", "Arrived", "Handed over"].includes(run.status),
  );
  const [selectedId, setSelectedId] = useState(
    runs.some((run) => run.id === requestedRun) ? requestedRun! : runs[0].id,
  );
  const selected = runs.find((run) => run.id === selectedId) ?? runs[0];
  const collections = state.collections.filter((item) =>
    selected.collectionIds.some((collectionId) => collectionId === item.id),
  );
  const nextPendingCollection = collections.find(
    (collection) => collection.status === "Pending verification",
  );
  const pendingCount = state.collections.filter((item) => item.status === "Pending verification").length;

  return (
    <div className="product-page">
      <PageHeader
        title={t("Milk intake and transport handover", "收奶入站与运输交接")}
        description={t(
          "Confirm each daily collection run on arrival, reconcile containers and release its linked milk records into cooperative verification.",
          "确认每日收奶任务到站，核对奶桶与关联收奶单，并将记录送入合作社复称队列。",
        )}
      />

      <MetricStrip items={[
        { label: t("Runs due today", "今日到站任务"), value: String(runs.length), note: t(`${runs.filter((run) => ["Arrived", "Handed over"].includes(run.status)).length} arrived · ${runs.filter((run) => run.status === "In transit").length} in transit`, `${runs.filter((run) => ["Arrived", "Handed over"].includes(run.status)).length} 个已到站 · ${runs.filter((run) => run.status === "In transit").length} 个运输中`), icon: Truck },
        { label: t("Containers recorded", "已登记奶桶"), value: String(runs.filter((run) => ["Arrived", "Handed over"].includes(run.status)).reduce((sum, run) => sum + run.containers, 0)), note: t("Across arrived collection runs", "来自已到站收奶任务"), icon: Database },
        { label: t("Waiting for verification", "等待复称"), value: String(pendingCount), note: t("Collection records released", "已进入复称队列"), icon: Clock },
      ]} />

      <div className="operations-master-detail">
        <section className="data-panel operations-queue">
          <header><div><span className="section-kicker">{t("ARRIVAL QUEUE", "到站队列")}</span><h2>{t("Daily collection runs", "每日收奶任务")}</h2></div></header>
          <div className="operations-record-list">
            {runs.map((run) => (
              <button
                className={selected.id === run.id ? "active" : ""}
                key={run.id}
                type="button"
                onClick={() => setSelectedId(run.id)}
              >
                <span className="operations-record-icon"><Truck size={20} /></span>
                <div><strong>{run.id}</strong><small>{localizeRoute(run.routeName, language)} · {run.agentName}</small></div>
                <span><ProductBadge tone={["Arrived", "Handed over"].includes(run.status) ? "confirmed" : "sample"}>{localizeStatus(run.status, language)}</ProductBadge><small>{run.arrivedAt}</small></span>
              </button>
            ))}
          </div>
        </section>

        <section className="data-panel operations-detail">
          <header>
            <div><span className="section-kicker">{t("SELECTED RUN", "当前收奶任务")}</span><h2>{selected.id}</h2><p>{localizeRoute(selected.routeName, language)} · {selected.agentName}</p></div>
            <ProductBadge tone={["Arrived", "Handed over"].includes(selected.status) ? "confirmed" : "sample"}>{localizeStatus(selected.status, language)}</ProductBadge>
          </header>

          <div className="handover-timeline">
            <div className="complete"><span><Truck size={18} /></span><strong>{t("Loaded", "已装车")}</strong><small>{selected.departedAt}</small></div>
            <i />
            <div className={["Arrived", "Handed over"].includes(selected.status) ? "complete" : "current"}><span><MapPin size={18} /></span><strong>{t("Cooperative arrival", "合作社到站")}</strong><small>{selected.arrivedAt}</small></div>
            <i />
            <div className={selected.status === "Handed over" ? "complete" : selected.status === "Arrived" ? "current" : ""}><span><ShieldCheck size={18} /></span><strong>{t("Release to verification", "进入复称队列")}</strong><small>{selected.status === "Handed over" ? t("Released", "已送入") : selected.status === "Arrived" ? t("Ready", "可处理") : t("Waiting", "等待到站")}</small></div>
          </div>

          <div className="record-facts">
            <span><small>{t("Containers", "奶桶数")}</small><b>{selected.containers}</b></span>
            <span><small>{t("Run litres", "任务奶量")}</small><b>{selected.collectedLitres.toLocaleString()} L</b></span>
            <span><small>{t("Collection records", "随车收奶单")}</small><b>{selected.collectionIds.length}</b></span>
            <span><small>{t("Handover exception", "交接异常")}</small><b>{t("None", "无")}</b></span>
          </div>

          <div className="linked-record-table">
            <div className="linked-record-table__head"><span>{t("Collection", "收奶单")}</span><span>{t("Farmer", "奶农")}</span><span>{t("Field litres", "现场数量")}</span><span>{t("Next status", "下一状态")}</span></div>
            {collections.map((collection) => {
              const farmer = state.farmers.find((item) => item.id === collection.farmerId);
              return <div key={collection.id}><span><b>{collection.id}</b><small>{collection.receiptNumber}</small></span><span><b>{farmer?.name}</b><small>{farmer?.memberNumber}</small></span><span><b>{collection.fieldLitres} L</b><small>{collection.agentName}</small></span><span><ProductBadge tone={collection.status === "Confirmed" ? "confirmed" : "sample"}>{language === "zh" ? (collection.status === "Confirmed" ? "已复核" : "待复称") : collection.status}</ProductBadge></span></div>;
            })}
          </div>

          <div className="operations-actions">
            <p><CheckCircle size={18} weight="fill" />{t("Arrival confirmation does not change milk quantity or approve finance.", "到站确认不会修改奶量，也不会批准融资。")}</p>
            {selected.status === "In transit" ? <Button
              appearance="primary"
              onClick={() => setCollectionRunStatus(selected.id, "Arrived")}
            >{t("Confirm cooperative arrival", "确认到站交接")}</Button> : <Button
              appearance="primary"
              disabled={!nextPendingCollection}
              onClick={() => {
                if (!nextPendingCollection) return;
                setCollectionRunStatus(selected.id, "Handed over");
                navigate(`/coop/collections/review?collection=${nextPendingCollection.id}&stage=reweigh`);
              }}
            >
              {selected.status === "Handed over" ? t("Open verification queue", "打开复称队列") : t("Release records to verification", "送入复称队列")}
            </Button>}
          </div>
        </section>
      </div>
    </div>
  );
}

export function InventoryDispatchPage() {
  const { t, language } = useLanguage();
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.has("dispatch") ? "dispatches" : "lots";
  const [mode, setMode] = useState<"lots" | "dispatches">(initialMode);
  const requestedLot = searchParams.get("lot");
  const requestedDispatch = searchParams.get("dispatch");
  const [selectedLotId, setSelectedLotId] = useState(
    inventoryLots.some((lot) => lot.id === requestedLot)
      ? requestedLot!
      : inventoryLots[0].id,
  );
  const [selectedDispatchId, setSelectedDispatchId] = useState(
    dispatches.some((dispatch) => dispatch.id === requestedDispatch)
      ? requestedDispatch!
      : dispatches[0].id,
  );
  const [query, setQuery] = useState("");
  const selectedLot =
    inventoryLots.find((lot) => lot.id === selectedLotId) ?? inventoryLots[0];
  const selectedDispatch =
    dispatches.find((dispatch) => dispatch.id === selectedDispatchId) ??
    dispatches[0];
  const filteredLots = inventoryLots.filter((lot) =>
    `${lot.id} ${lot.tank} ${lot.status}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const filteredDispatches = dispatches.filter((dispatch) =>
    `${dispatch.id} ${dispatch.lot} ${dispatch.buyer} ${dispatch.tanker}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

  return (
    <div className="product-page">
      <PageHeader
        title={t("Inventory lots and processor dispatch", "库存批次与乳企发运")}
        description={t(
          "Keep farmer-level purchase receipts traceable after milk is pooled, dispatched and accepted by the processor.",
          "牛奶汇总成批后，继续保留采购入库单、库存批次、销售出库和乳企验收之间的追溯关系。",
        )}
      />

      <div className="workspace-tabs" role="tablist" aria-label={t("Inventory and dispatch views", "库存与发运视图")}>
        <button type="button" className={mode === "lots" ? "active" : ""} onClick={() => { setMode("lots"); setQuery(""); }}><Database size={18} />{t("Inventory lots", "库存批次")}</button>
        <button type="button" className={mode === "dispatches" ? "active" : ""} onClick={() => { setMode("dispatches"); setQuery(""); }}><Truck size={18} />{t("Processor dispatches", "乳企发运")}</button>
      </div>

      <section className="operations-ledger-shell">
        <div className="operations-ledger-toolbar">
          <Input
            className="operations-ledger-search"
            contentBefore={<MagnifyingGlass size={18} />}
            value={query}
            onChange={(_, data) => setQuery(data.value)}
            placeholder={mode === "lots" ? t("Search lot or tank", "搜索批次或冷却罐") : t("Search dispatch, lot or vehicle", "搜索发运单、批次或车辆")}
          />
          <Select aria-label={t("Status filter", "状态筛选")}>
            <option>{t("All statuses", "全部状态")}</option>
            <option>{mode === "lots" ? t("Ready to dispatch", "可发运") : t("In transit", "运输中")}</option>
            <option>{mode === "lots" ? t("Dispatched", "已发运") : t("Buyer accepted", "乳企已验收")}</option>
          </Select>
          <Button appearance="primary" icon={mode === "lots" ? <Truck size={18} /> : <Receipt size={18} />}>
            {mode === "lots" ? t("Create dispatch", "新建销售出库") : t("Record buyer acceptance", "登记乳企验收")}
          </Button>
        </div>

        {mode === "lots" ? (
          <div className="operations-ledger-layout">
            <div className="operations-ledger-table" role="table" aria-label={t("Inventory lot ledger", "库存批次台账")}>
              <div className="operations-ledger-row operations-ledger-row--head" role="row">
                <span>{t("Lot / tank", "批次 / 冷却罐")}</span>
                <span>{t("Available", "可用数量")}</span>
                <span>{t("Grade / temp.", "等级 / 温度")}</span>
                <span>{t("Source GRNs", "来源入库单")}</span>
                <span>{t("Status", "状态")}</span>
              </div>
              {filteredLots.map((lot) => (
                <button
                  key={lot.id}
                  type="button"
                  className={`operations-ledger-row${selectedLot.id === lot.id ? " active" : ""}`}
                  onClick={() => setSelectedLotId(lot.id)}
                >
                  <span><b>{lot.id}</b><small>{lot.tank}</small></span>
                  <span><b>{lot.quantity.toLocaleString()} L</b><small>{lot.status === "Dispatched" ? t("0 L on hand", "当前库存 0 L") : t("Available stock", "可用库存")}</small></span>
                  <span><b>{lot.grade}</b><small>{lot.temperature}</small></span>
                  <span><b>{lot.sourceReceipts}</b><small>{t("Purchase receipts", "张采购入库单")}</small></span>
                  <span><ProductBadge tone={lot.status === "Ready to dispatch" ? "confirmed" : "sample"}>{language === "zh" ? (lot.status === "Ready to dispatch" ? "可发运" : "已发运") : lot.status}</ProductBadge></span>
                </button>
              ))}
            </div>

            <aside className="operations-ledger-detail">
              <header><div><span className="section-kicker">{t("LOT DETAIL", "库存批次详情")}</span><h2>{selectedLot.id}</h2><p>{selectedLot.tank}</p></div><ProductBadge tone={selectedLot.status === "Ready to dispatch" ? "confirmed" : "sample"}>{language === "zh" ? (selectedLot.status === "Ready to dispatch" ? "可发运" : "已发运") : selectedLot.status}</ProductBadge></header>
              <div className="ledger-balance"><span><small>{t("Current quantity", "当前批次数量")}</small><strong>{selectedLot.quantity.toLocaleString()} L</strong></span><span><small>{t("Temperature", "当前温度")}</small><strong>{selectedLot.temperature}</strong></span></div>
              <section className="ledger-detail-section"><h3>{t("Source document genealogy", "来源单据追溯")}</h3><div className="document-genealogy"><span><ClipboardText size={18} /><b>GRN-2471</b><small>118 L · Mary Wanjiku</small></span><span><ClipboardText size={18} /><b>GRN-2468</b><small>135 L · John Mwangi</small></span><span><b>+{selectedLot.sourceReceipts - 2}</b><small>{t("additional posted receipts", "张其他已过账入库单")}</small></span></div></section>
              <section className="ledger-detail-section"><h3>{t("Stock movements", "库存变动")}</h3><div className="movement-ledger"><span><small>09:04</small><b>{t("Purchase receipt posted", "采购入库过账")}</b><em>+118 L</em></span><span><small>09:18</small><b>{t("Receipt aggregation", "入库单汇入批次")}</b><em>+135 L</em></span><span><small>10:02</small><b>{t("Reserved for dispatch", "销售出库预留")}</b><em>-2,840 L</em></span></div></section>
              <div className="operations-actions"><p><CheckCircle size={18} weight="fill" />{t("Every litre remains traceable to a posted farmer purchase receipt.", "每一升库存都能追溯到已过账的奶农采购入库单。")}</p><Button appearance="primary" disabled={selectedLot.status !== "Ready to dispatch"}>{t("Create dispatch from lot", "从本批次新建销售出库")}</Button></div>
            </aside>
          </div>
        ) : (
          <div className="operations-ledger-layout">
            <div className="operations-ledger-table operations-ledger-table--dispatch" role="table" aria-label={t("Processor dispatch ledger", "乳企发运台账")}>
              <div className="operations-ledger-row operations-ledger-row--head" role="row">
                <span>{t("Dispatch / buyer", "发运单 / 乳企")}</span>
                <span>{t("Source lot", "来源批次")}</span>
                <span>{t("Quantity", "发运数量")}</span>
                <span>{t("Vehicle / seal", "车辆 / 封签")}</span>
                <span>{t("Status", "状态")}</span>
              </div>
              {filteredDispatches.map((dispatch) => (
                <button
                  key={dispatch.id}
                  type="button"
                  className={`operations-ledger-row${selectedDispatch.id === dispatch.id ? " active" : ""}`}
                  onClick={() => setSelectedDispatchId(dispatch.id)}
                >
                  <span><b>{dispatch.id}</b><small>{dispatch.buyer}</small></span>
                  <span><b>{dispatch.lot}</b><small>{t("Inventory allocation", "库存批次分配")}</small></span>
                  <span><b>{dispatch.quantity.toLocaleString()} L</b><small>{dispatch.departedAt}</small></span>
                  <span><b>{dispatch.tanker}</b><small>{dispatch.seal}</small></span>
                  <span><ProductBadge tone={dispatch.status === "Buyer accepted" ? "confirmed" : "sample"}>{language === "zh" ? (dispatch.status === "Buyer accepted" ? "乳企已验收" : "运输中") : dispatch.status}</ProductBadge></span>
                </button>
              ))}
            </div>

            <aside className="operations-ledger-detail">
              <header><div><span className="section-kicker">{t("DISPATCH DETAIL", "销售出库详情")}</span><h2>{selectedDispatch.id}</h2><p>{selectedDispatch.buyer}</p></div><ProductBadge tone={selectedDispatch.status === "Buyer accepted" ? "confirmed" : "sample"}>{language === "zh" ? (selectedDispatch.status === "Buyer accepted" ? "乳企已验收" : "运输中") : selectedDispatch.status}</ProductBadge></header>
              <div className="dispatch-document-chain"><span><Database size={20} /><small>{t("Source lot", "来源库存批次")}</small><b>{selectedDispatch.lot}</b></span><ArrowRight size={18} /><span><Truck size={20} /><small>{t("Sales dispatch", "销售出库单")}</small><b>{selectedDispatch.id}</b></span><ArrowRight size={18} /><span><Factory size={20} /><small>{t("Buyer receipt", "乳企验收单")}</small><b>{selectedDispatch.buyerReceipt}</b></span></div>
              <div className="record-facts"><span><small>{t("Dispatched quantity", "发运数量")}</small><b>{selectedDispatch.quantity.toLocaleString()} L</b></span><span><small>{t("Vehicle", "运输车辆")}</small><b>{selectedDispatch.tanker}</b></span><span><small>{t("Seal", "封签编号")}</small><b>{selectedDispatch.seal}</b></span><span><small>{t("Departure", "发车时间")}</small><b>{selectedDispatch.departedAt}</b></span></div>
              <section className="ledger-detail-section"><h3>{t("Buyer acceptance", "乳企到货验收")}</h3>{selectedDispatch.status === "Buyer accepted" ? <div className="buyer-acceptance-result"><CheckCircle size={24} weight="fill" /><span><b>{selectedDispatch.buyerReceipt}</b><small>{t("Accepted 1,952 L · variance -8 L", "验收 1,952 L · 差异 -8 L")}</small></span></div> : <div className="buyer-acceptance-result buyer-acceptance-result--pending"><Clock size={24} /><span><b>{t("Awaiting processor receipt", "等待乳企到货验收")}</b><small>{t("The cooperative inventory remains dispatched in transit.", "合作社库存当前处于已出库运输中。")}</small></span></div>}</section>
              <div className="operations-actions"><p><ShieldCheck size={18} weight="fill" />{t("Buyer variance changes the cooperative receivable, not an already-posted farmer payable.", "乳企验收差异调整合作社对乳企应收，不自动冲销已确认的奶农应付款。")}</p><Button appearance="primary" disabled={selectedDispatch.status === "Buyer accepted"}>{t("Record buyer acceptance", "登记乳企验收")}</Button></div>
            </aside>
          </div>
        )}
      </section>
    </div>
  );
}

export function ProcessorReceivablesPage() {
  const { t, language } = useLanguage();
  const [searchParams] = useSearchParams();
  const selectedRef = searchParams.get("receivable") ?? buyerReceivables[0].id;
  const [selectedId, setSelectedId] = useState(selectedRef);
  const selected = buyerReceivables.find((item) => item.id === selectedId) ?? buyerReceivables[0];

  const totals = useMemo(() => ({
    open: buyerReceivables.filter((item) => item.status === "Open").reduce((sum, item) => sum + item.net, 0),
    matched: buyerReceivables.filter((item) => item.status === "Matched").reduce((sum, item) => sum + item.net, 0),
  }), []);

  return (
    <div className="product-page">
      <PageHeader
        title={t("Processor receivables and payment matching", "乳企应收与到账匹配")}
        description={t(
          "Keep the processor receivable separate from farmer payables, then match buyer statements and cleared bank references.",
          "将合作社对乳企应收与奶农应付款分账管理，并匹配乳企结算单和实际到账流水。",
        )}
      />

      <MetricStrip items={[
        { label: t("Open receivables", "未收乳企应收"), value: kes(totals.open), note: t("Awaiting buyer payment", "等待乳企付款"), icon: Receipt },
        { label: t("Matched this cycle", "本周期已匹配"), value: kes(totals.matched), note: t("Statement and bank reference agree", "结算单与银行流水一致"), icon: CheckCircle },
        { label: t("Unmatched statements", "待匹配结算单"), value: "1", note: t("Requires finance review", "需要财务复核"), icon: WarningCircle },
      ]} />

      <div className="operations-master-detail operations-master-detail--receivable">
        <section className="data-panel operations-queue">
          <header><div><span className="section-kicker">{t("BUYER RECEIVABLES", "乳企应收")}</span><h2>{t("Settlement statements", "乳企结算单")}</h2></div></header>
          <div className="operations-record-list">
            {buyerReceivables.map((item) => (
              <button
                className={selected.id === item.id ? "active" : ""}
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
              >
                <span className="operations-record-icon"><Factory size={20} /></span>
                <div><strong>{item.id}</strong><small>{item.statement} · {item.dispatch}</small></div>
                <span><b>{kes(item.net)}</b><ProductBadge tone={item.status === "Matched" ? "confirmed" : "sample"}>{language === "zh" ? (item.status === "Matched" ? "已匹配" : "未收款") : item.status}</ProductBadge></span>
              </button>
            ))}
          </div>
        </section>

        <section className="data-panel operations-detail receivable-detail">
          <header><div><span className="section-kicker">{t("RECEIVABLE DETAIL", "应收详情")}</span><h2>{selected.id}</h2><p>{selected.buyer} · {selected.statement}</p></div><ProductBadge tone={selected.status === "Matched" ? "confirmed" : "sample"}>{language === "zh" ? (selected.status === "Matched" ? "已核销" : "未收款") : selected.status}</ProductBadge></header>

          <div className="receivable-equation">
            <span><small>{t("Accepted milk", "乳企验收")}</small><strong>{selected.acceptedLitres.toLocaleString()} L</strong></span>
            <b>×</b>
            <span><small>{t("Contract value", "合同货值")}</small><strong>{kes(selected.gross)}</strong></span>
            <b>−</b>
            <span><small>{t("Buyer deductions", "乳企扣款")}</small><strong>{kes(selected.deductions)}</strong></span>
            <b>=</b>
            <span className="result"><small>{t("Net receivable", "净应收")}</small><strong>{kes(selected.net)}</strong></span>
          </div>

          <div className="settlement-match">
            <div><span><Receipt size={20} /></span><div><small>{t("Buyer statement", "乳企结算单")}</small><strong>{selected.statement}</strong><p>{selected.dispatch}</p></div><CheckCircle size={20} weight="fill" /></div>
            <ArrowRight size={20} />
            <div><span><Bank size={20} /></span><div><small>{t("Bank reference", "到账流水")}</small><strong>{selected.bankReference}</strong><p>{selected.status === "Matched" ? kes(selected.net) : t("No cleared funds yet", "尚未实际到账")}</p></div>{selected.status === "Matched" ? <CheckCircle size={20} weight="fill" /> : <Clock size={20} />}</div>
          </div>

          <div className="boundary-note">
            <ShieldCheck size={21} weight="fill" />
            <div><strong>{t("Separate ledgers", "两套账必须分开")}</strong><p>{t("A processor dispute may adjust this cooperative receivable, but it must not automatically erase an already accepted farmer payable.", "乳企争议可以调整合作社对乳企应收，但不能自动冲销已经确认的奶农应付款。")}</p></div>
          </div>
        </section>
      </div>
    </div>
  );
}
