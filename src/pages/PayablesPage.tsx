import {
  ArrowRight,
  Bank,
  CheckCircle,
  ClipboardText,
  DownloadSimple,
  Factory,
  ListChecks,
  MagnifyingGlass,
  Receipt,
  ShieldCheck,
  Sparkle,
} from "@phosphor-icons/react";
import { Button, Input, Select } from "@fluentui/react-components";
import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { ProductBadge } from "../components/ProductBadge";
import { useDemo } from "../store/DemoContext";
import { useLanguage } from "../i18n/LanguageContext";

function formatKes(value: number) {
  return `KES ${value.toLocaleString("en-KE")}`;
}

export function PayablesPage() {
  const { state, getOutstandingAdvance } = useDemo();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedPayable = searchParams.get("payable");
  const requestedView = searchParams.get("view");
  const cooperativeId = state.cooperatives[0]?.id;
  const cooperativeFarmers = state.farmers.filter(
    (farmer) => farmer.cooperativeId === cooperativeId,
  );
  const requestedFarmer = cooperativeFarmers.find((farmer) =>
    requestedPayable?.includes(farmer.memberNumber.replace("MBR-", "")),
  );
  const [selectedFarmerId, setSelectedFarmerId] = useState(
    requestedFarmer?.id ?? cooperativeFarmers[0]?.id ?? "",
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [view, setView] = useState<"ledger" | "batches">(
    requestedView === "batches" ? "batches" : "ledger",
  );
  const [batchApproved, setBatchApproved] = useState(false);

  const payableRows = useMemo(
    () =>
      cooperativeFarmers.map((farmer) => {
        const checkOff = getOutstandingAdvance(farmer.id);
        const netPayable = Math.max(farmer.monthlyPayable - checkOff, 0);
        const status =
          checkOff > 0
            ? "Check-off reserved"
            : farmer.monthlyPayable > 0
              ? "Open"
              : "No balance";
        return {
          farmer,
          payableId: `PAY-${farmer.memberNumber.replace(/\D/g, "")}-JUL26`,
          grossPayable: farmer.monthlyPayable,
          checkOff,
          netPayable,
          status,
        };
      }),
    [cooperativeFarmers, getOutstandingAdvance],
  );

  const visibleRows = payableRows.filter((row) => {
    const matchesSearch = `${row.farmer.name} ${row.farmer.memberNumber} ${row.payableId}`
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "checkoff" && row.checkOff > 0) ||
      (statusFilter === "open" && row.checkOff === 0);
    return matchesSearch && matchesStatus;
  });

  const selected =
    payableRows.find((row) => row.farmer.id === selectedFarmerId) ??
    payableRows[0];
  const selectedAdvance = state.advances.find(
    (advance) =>
      advance.farmerId === selected?.farmer.id &&
      advance.status === "Disbursed",
  );
  const sourceReceipts = state.collections
    .filter(
      (collection) =>
        collection.farmerId === selected?.farmer.id &&
        collection.status === "Confirmed",
    )
    .map((collection) => ({
      collectionId: collection.id,
      receiptId: `GRN-${collection.id.replace("COL-", "")}`,
      date: collection.verifiedAt ?? collection.collectedAt,
      litres: collection.confirmedLitres ?? collection.fieldLitres,
      price: collection.pricePerLitre ?? 0,
      amount:
        (collection.confirmedLitres ?? collection.fieldLitres) *
        (collection.pricePerLitre ?? 0),
    }));
  const loadedReceiptTotal = sourceReceipts.reduce(
    (sum, receiptLine) => sum + receiptLine.amount,
    0,
  );
  const earlierReceiptTotal = Math.max(
    (selected?.grossPayable ?? 0) - loadedReceiptTotal,
    0,
  );
  const totalGross = payableRows.reduce(
    (sum, row) => sum + row.grossPayable,
    0,
  );
  const totalCheckOff = payableRows.reduce(
    (sum, row) => sum + row.checkOff,
    0,
  );
  const totalNet = payableRows.reduce(
    (sum, row) => sum + row.netPayable,
    0,
  );

  if (!selected) return null;

  return (
    <div className="page payable-ledger-page">
      <PageHeader
        title={t("Farmer payables ledger", "奶农应付款台账")}
        description={t(
          "Purchase receipts post automatically into each farmer’s cycle balance. Finance users review check-offs, net payables and settlement status here.",
          "采购入库过账后自动计入奶农周期应付款；财务人员在这里核对代扣、净应付和结算状态。",
        )}
        actions={
          <div className="page-action-group">
            <Button appearance="secondary" icon={<DownloadSimple size={18} />}>
              {t("Export statements", "导出奶农对账单")}
            </Button>
            <Button appearance="primary" icon={<ListChecks size={18} />} onClick={() => setView("batches")}>
              {t("Create settlement batch", "生成结算批次")}
            </Button>
          </div>
        }
      />

      <section className="payable-summary-strip" aria-label={t("Payable summary", "应付款汇总")}>
        <span><small>{t("Cycle", "结算周期")}</small><strong>{t("July 2026", "2026 年 7 月")}</strong><em>{t("Open cycle", "当前周期")}</em></span>
        <span><small>{t("Gross farmer payables", "奶农应付总额")}</small><strong>{formatKes(totalGross)}</strong><em>{payableRows.length} {t("farmer accounts", "个奶农账户")}</em></span>
        <span><small>{t("LOOP check-off reserved", "已预留 LOOP 代扣")}</small><strong>{formatKes(totalCheckOff)}</strong><em>{payableRows.filter((row) => row.checkOff > 0).length} {t("active advances", "笔待还垫款")}</em></span>
        <span><small>{t("Net payable to farmers", "奶农净应付")}</small><strong>{formatKes(totalNet)}</strong><em>{t("Before settlement posting", "结算过账前")}</em></span>
      </section>

      <nav className="payable-view-tabs" aria-label={t("Payables workspace views", "应付款工作台视图")}>
        <button type="button" className={view === "ledger" ? "active" : ""} onClick={() => setView("ledger")}>
          <Receipt size={18} />
          <span><b>{t("Farmer payables", "奶农应付款")}</b><small>{t("Review balances and automatic check-offs", "查看应付余额与自动代扣")}</small></span>
        </button>
        <button type="button" className={view === "batches" ? "active" : ""} onClick={() => setView("batches")}>
          <ListChecks size={18} />
          <span><b>{t("Settlement batches", "结算批次")}</b><small>{t("Approve allocation before controlled payout", "受控付款前审批分配方案")}</small></span>
        </button>
      </nav>

      {view === "ledger" ? (
      <section className="payable-workbench">
        <div className="payable-list-panel">
          <div className="payable-list-toolbar">
            <Input
              contentBefore={<MagnifyingGlass size={18} />}
              value={search}
              onChange={(_, data) => setSearch(data.value)}
              placeholder={t("Search payable, farmer or member number", "搜索应付单、奶农或会员编号")}
            />
            <Select
              aria-label={t("Payable status", "应付状态")}
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="all">{t("All payable statuses", "全部应付状态")}</option>
              <option value="checkoff">{t("With LOOP check-off", "存在 LOOP 代扣")}</option>
              <option value="open">{t("No finance check-off", "无金融代扣")}</option>
            </Select>
          </div>

          <div className="payable-ledger-table" role="table" aria-label={t("Farmer payable ledger", "奶农应付款台账")}>
            <div className="payable-ledger-row payable-ledger-row--head" role="row">
              <span>{t("Payable / farmer", "应付单 / 奶农")}</span>
              <span>{t("Gross payable", "应付总额")}</span>
              <span>{t("LOOP check-off", "LOOP 代扣")}</span>
              <span>{t("Net payable", "净应付")}</span>
              <span>{t("Status", "状态")}</span>
            </div>
            {visibleRows.map((row) => (
              <button
                type="button"
                key={row.payableId}
                className={`payable-ledger-row${row.farmer.id === selected.farmer.id ? " active" : ""}`}
                onClick={() => setSelectedFarmerId(row.farmer.id)}
              >
                <span><b>{row.payableId}</b><small>{row.farmer.name} · {row.farmer.memberNumber}</small></span>
                <span><b>{formatKes(row.grossPayable)}</b><small>{t("Posted purchase receipts", "已过账采购入库")}</small></span>
                <span><b>{formatKes(row.checkOff)}</b><small>{row.checkOff > 0 ? t("Reserved for LOOP", "已为 LOOP 预留") : t("No active deduction", "无待扣金额")}</small></span>
                <span><b>{formatKes(row.netPayable)}</b><small>{row.farmer.paymentChannel}</small></span>
                <span><ProductBadge tone={row.checkOff > 0 ? "sample" : "confirmed"}>{language === "zh" ? (row.checkOff > 0 ? "待清分" : "待结算") : row.checkOff > 0 ? "Check-off pending" : "Open"}</ProductBadge></span>
              </button>
            ))}
          </div>
        </div>

        <aside className="payable-detail-panel">
          <header>
            <div>
              <span className="section-kicker">{t("PAYABLE DETAIL", "应付单详情")}</span>
              <h2>{selected.payableId}</h2>
              <p>{selected.farmer.name} · {selected.farmer.memberNumber} · {t("July 2026", "2026 年 7 月")}</p>
            </div>
            <ProductBadge tone={selected.checkOff > 0 ? "sample" : "confirmed"}>
              {selected.checkOff > 0 ? t("Check-off reserved", "已预留代扣") : t("Open", "待结算")}
            </ProductBadge>
          </header>

          {selected.checkOff > 0 ? (
            <div className="embedded-ai-signal">
              <Sparkle size={18} weight="fill" />
              <div>
                <small>{t("AI settlement check", "AI 结算检查")}</small>
                <strong>{t("An active LOOP check-off is already reserved", "系统已预留一笔有效的 LOOP 代扣")}</strong>
                <p>{t(
                  "Keep the check-off and farmer residual in the same settlement batch. Do not add another manual deduction.",
                  "请将代扣和奶农剩余款放在同一个结算批次中，不要再手工新增一笔扣款。",
                )}</p>
              </div>
            </div>
          ) : null}

          <div className="payable-equation">
            <span><small>{t("Gross payable", "应付总额")}</small><strong>{formatKes(selected.grossPayable)}</strong></span>
            <b>−</b>
            <span><small>{t("LOOP check-off", "LOOP 代扣")}</small><strong>{formatKes(selected.checkOff)}</strong></span>
            <b>=</b>
            <span className="result"><small>{t("Net payable", "净应付")}</small><strong>{formatKes(selected.netPayable)}</strong></span>
          </div>

          <section className="payable-detail-section">
            <div className="payable-detail-section__heading">
              <div><h3>{t("Posted purchase receipts", "来源采购入库单")}</h3><p>{t("Every line was created automatically when a purchase receipt was posted.", "每条明细均由采购入库单过账后自动生成。")}</p></div>
              <span>{sourceReceipts.length + (earlierReceiptTotal > 0 ? 1 : 0)} {t("lines", "条")}</span>
            </div>
            <div className="payable-source-table">
              <div className="payable-source-row payable-source-row--head"><span>{t("Source document", "来源单据")}</span><span>{t("Date", "日期")}</span><span>{t("Quantity", "数量")}</span><span>{t("Price", "单价")}</span><span>{t("Amount", "金额")}</span></div>
              {sourceReceipts.map((line) => (
                <button type="button" className="payable-source-row" key={line.receiptId} onClick={() => navigate(`/coop/collections/review?collection=${line.collectionId}&stage=receipt`)}>
                  <span><ClipboardText size={17} /><b>{line.receiptId}</b><small>{line.collectionId}</small></span>
                  <span>{line.date}</span>
                  <span>{line.litres} L</span>
                  <span>{formatKes(line.price)}</span>
                  <span><b>{formatKes(line.amount)}</b></span>
                </button>
              ))}
              {earlierReceiptTotal > 0 ? (
                <div className="payable-source-row">
                  <span><Receipt size={17} /><b>{t("Earlier posted receipts", "本周期较早入库单")}</b><small>{t("Cycle opening detail", "周期内已累计明细")}</small></span>
                  <span>01–15 Jul</span>
                  <span>—</span>
                  <span>—</span>
                  <span><b>{formatKes(earlierReceiptTotal)}</b></span>
                </div>
              ) : null}
            </div>
          </section>

          <section className="payable-detail-section">
            <div className="payable-detail-section__heading">
              <div><h3>{t("LOOP finance linkage", "LOOP 金融关联")}</h3><p>{t("Financial status is displayed here without replacing LOOP as the loan source of truth.", "此处仅回显金融状态，贷款台账仍以 LOOP 为准。")}</p></div>
            </div>
            {selectedAdvance ? (
              <button type="button" className="finance-link-record" onClick={() => navigate(`/coop/advances?advance=${selectedAdvance.id}`)}>
                <span><Bank size={20} /></span>
                <div><small>{t("Automatically reserved LOOP check-off", "系统自动预留的 LOOP 代扣")}</small><b>{selectedAdvance.id.replace("ADV-", "CHK-")} · {formatKes(selectedAdvance.grossAmount)}</b><p>{selectedAdvance.id} · {selectedAdvance.offerId} · {t("Created from disbursement callback", "由放款成功回调自动生成")}</p></div>
                <ProductBadge tone="sample">{t("Reserved", "已预留")}</ProductBadge>
              </button>
            ) : (
              <div className="finance-link-empty"><CheckCircle size={20} weight="fill" /><span><b>{t("No active LOOP deduction", "没有待执行的 LOOP 代扣")}</b><small>{t("The full net payable remains available for farmer settlement.", "全部净应付可正常支付给奶农。")}</small></span></div>
            )}
          </section>

          <footer className="payable-detail-actions">
            <Button appearance="secondary" icon={<Receipt size={17} />}>{t("View farmer statement", "查看奶农对账单")}</Button>
            <Button appearance="primary" icon={<ListChecks size={17} />} onClick={() => setView("batches")}>{t("Review in settlement batch", "进入结算批次审核")}</Button>
          </footer>
        </aside>
      </section>
      ) : (
        <section className="settlement-batch-workbench">
          <header className="settlement-batch-header">
            <div>
              <span className="section-kicker">{t("AUTO-GENERATED SETTLEMENT BATCH", "系统自动生成的结算批次")}</span>
              <h2>SET-GDC-JUL-03</h2>
              <p>{t(
                "The system has assembled posted farmer payables, reserved LOOP check-offs and farmer residual payouts. No deduction is entered manually.",
                "系统已自动汇总奶农应付款、预留的 LOOP 代扣和奶农剩余付款，无需手工登记扣款。",
              )}</p>
            </div>
            <ProductBadge tone={batchApproved ? "confirmed" : "sample"}>
              {batchApproved ? t("Allocation approved", "分配方案已审批") : t("Ready for approval", "待审批")}
            </ProductBadge>
          </header>

          <div className="settlement-batch-status">
            <span className="complete"><Factory size={19} /><small>{t("Buyer funds matched", "乳企款已匹配")}</small><b>{formatKes(totalGross)}</b></span>
            <ArrowRight size={18} />
            <span className="complete"><Receipt size={19} /><small>{t("Payables assembled", "应付款已汇总")}</small><b>{payableRows.length} {t("farmers", "位奶农")}</b></span>
            <ArrowRight size={18} />
            <span className={batchApproved ? "complete" : "current"}><ShieldCheck size={19} /><small>{t("Allocation approval", "分配方案审批")}</small><b>{batchApproved ? t("Approved", "已审批") : t("Awaiting maker-checker", "等待复核审批")}</b></span>
            <ArrowRight size={18} />
            <span><Bank size={19} /><small>{t("Controlled payout", "受控付款")}</small><b>{t("Executed by payment service", "由支付服务执行")}</b></span>
          </div>

          <div className="settlement-batch-table" role="table" aria-label={t("Settlement batch allocation", "结算批次分配明细")}>
            <div className="settlement-batch-row settlement-batch-row--head" role="row">
              <span>{t("Payable / farmer", "应付单 / 奶农")}</span>
              <span>{t("Gross payable", "应付总额")}</span>
              <span>{t("LOOP repayment", "偿还 LOOP")}</span>
              <span>{t("Farmer payout", "支付奶农")}</span>
              <span>{t("Validation", "校验结果")}</span>
            </div>
            {payableRows.map((row) => (
              <button type="button" className="settlement-batch-row" key={row.payableId} onClick={() => { setSelectedFarmerId(row.farmer.id); setView("ledger"); }}>
                <span><b>{row.payableId}</b><small>{row.farmer.name} · {row.farmer.memberNumber}</small></span>
                <span><b>{formatKes(row.grossPayable)}</b><small>{t("Posted balance", "已过账余额")}</small></span>
                <span><b>{formatKes(row.checkOff)}</b><small>{row.checkOff > 0 ? t("Automatically reserved", "系统自动预留") : t("No LOOP deduction", "无 LOOP 代扣")}</small></span>
                <span><b>{formatKes(row.netPayable)}</b><small>{row.farmer.paymentChannel}</small></span>
                <span><ProductBadge tone="confirmed">{t("Balanced", "分配平衡")}</ProductBadge><small>{formatKes(row.checkOff + row.netPayable)} = {formatKes(row.grossPayable)}</small></span>
              </button>
            ))}
          </div>

          <footer className="settlement-batch-footer">
            <div>
              <ShieldCheck size={20} weight="fill" />
              <p>{t(
                "Approval confirms the allocation only. Funds move through the approved controlled payment service, and payment results return to the reconciliation workbench.",
                "审批仅确认资金分配方案。实际资金由获批的受控支付服务划转，付款结果回传至融资对账工作台。",
              )}</p>
            </div>
            <span>
              <Button appearance="secondary" onClick={() => navigate("/coop/reconciliation")}>{t("Open reconciliation", "查看融资对账")}</Button>
              <Button appearance="primary" disabled={batchApproved} onClick={() => setBatchApproved(true)}>
                {batchApproved ? t("Allocation approved", "分配方案已审批") : t("Approve allocation", "审批分配方案")}
              </Button>
            </span>
          </footer>
        </section>
      )}
    </div>
  );
}
