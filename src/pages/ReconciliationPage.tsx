import {
  ArrowRight,
  ArrowsClockwise,
  Bank,
  CheckCircle,
  Clock,
  MagnifyingGlass,
  Receipt,
  ShieldCheck,
  Sparkle,
  WarningCircle,
} from "@phosphor-icons/react";
import { Button, Input, Select } from "@fluentui/react-components";
import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { ProductBadge } from "../components/ProductBadge";
import { localizeStatus, useLanguage } from "../i18n/LanguageContext";
import { useDemo } from "../store/DemoContext";

function formatKes(value: number) {
  return `KES ${value.toLocaleString("en-KE")}`;
}

export function ReconciliationPage() {
  const { state } = useDemo();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedRepayment = searchParams.get("repayment");
  const cooperativeId = state.cooperatives[0]?.id;
  const records = useMemo(
    () => state.repayments.filter((item) => item.cooperativeId === cooperativeId),
    [cooperativeId, state.repayments],
  );
  const [selectedId, setSelectedId] = useState(
    records.some((item) => item.id === requestedRepayment)
      ? requestedRepayment!
      : records[0]?.id ?? "",
  );
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const visibleRecords = records.filter((item) => {
    const matchesQuery = `${item.id} ${item.referenceId} ${item.payableReference ?? ""} ${item.checkOffReference ?? ""} ${item.settlementBatch}`
      .toLowerCase()
      .includes(query.toLowerCase());
    return matchesQuery && (statusFilter === "all" || item.status === statusFilter);
  });
  const selected = records.find((item) => item.id === selectedId) ?? records[0];
  const selectedAdvance = state.advances.find((item) => item.id === selected?.referenceId);
  const selectedFarmer = state.farmers.find((item) => item.id === selectedAdvance?.farmerId);
  const matchedAmount = records
    .filter((item) => item.status === "Matched")
    .reduce((sum, item) => sum + item.amount, 0);
  const pendingCount = records.filter((item) => item.status === "Pending").length;
  const exceptionCount = records.filter((item) => item.status === "Exception").length;
  const matchedCount = records.filter((item) => item.status === "Matched").length;
  const expectedAmount = selected?.expectedAmount ?? Math.max(0, (selected?.amount ?? 0) - (selected?.difference ?? 0));

  if (!selected) return null;

  return (
    <div className="page reconciliation-workspace-page">
      <PageHeader
        title={t("LOOP repayment reconciliation", "LOOP 还款对账")}
        description={t(
          "Repayment callbacks are matched automatically to the settlement batch, farmer payable, check-off and LOOP advance. Finance users work only on pending or mismatched records.",
          "系统自动将还款回调与结算批次、奶农应付款、代扣和 LOOP 垫款匹配；财务人员只处理待回传或金额不一致的记录。",
        )}
        actions={<ProductBadge tone="confirmed">{t("Automatic matching · exceptions only", "自动匹配 · 仅处理异常")}</ProductBadge>}
      />

      <section className="reconciliation-summary" aria-label={t("Reconciliation summary", "对账汇总")}>
        <span><CheckCircle size={20} /><small>{t("Automatically matched", "自动匹配成功")}</small><strong>{formatKes(matchedAmount)}</strong><em>{matchedCount} {t("records", "笔")}</em></span>
        <span><Clock size={20} /><small>{t("Awaiting LOOP result", "等待 LOOP 回传")}</small><strong>{pendingCount}</strong><em>{t("No manual action yet", "暂不需要人工处理")}</em></span>
        <span><WarningCircle size={20} /><small>{t("Exceptions", "对账异常")}</small><strong>{exceptionCount}</strong><em>{t("Finance review required", "需要财务复核")}</em></span>
      </section>

      <div className="reconciliation-toolbar">
        <Input
          contentBefore={<MagnifyingGlass size={18} />}
          value={query}
          onChange={(_, data) => setQuery(data.value)}
          placeholder={t("Search repayment, advance, payable or batch", "搜索还款、垫款、应付单或批次")}
        />
        <Select aria-label={t("Reconciliation status", "对账状态")} value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="all">{t("All statuses", "全部状态")}</option>
          <option value="Matched">{t("Matched", "已匹配")}</option>
          <option value="Pending">{t("Pending", "待回传")}</option>
          <option value="Exception">{t("Exception", "异常")}</option>
        </Select>
      </div>

      <section className="reconciliation-workbench">
        <div className="reconciliation-list" role="table" aria-label={t("Repayment reconciliation records", "还款对账记录")}>
          <div className="reconciliation-list-row reconciliation-list-row--head" role="row">
            <span>{t("Repayment / advance", "还款 / 垫款")}</span>
            <span>{t("Settlement batch", "结算批次")}</span>
            <span>{t("Expected / received", "应还 / 实收")}</span>
            <span>{t("Status", "状态")}</span>
          </div>
          {visibleRecords.map((item) => (
            <button type="button" className={`reconciliation-list-row${item.id === selected.id ? " active" : ""}`} key={item.id} onClick={() => setSelectedId(item.id)}>
              <span><b>{item.id}</b><small>{item.referenceId} · {item.checkOffReference ?? "—"}</small></span>
              <span><b>{item.settlementBatch}</b><small>{item.payableReference ?? t("No payable reference", "无应付单编号")}</small></span>
              <span><b>{formatKes(item.expectedAmount ?? item.amount)} / {formatKes(item.amount)}</b><small>{item.difference === 0 ? t("No difference", "金额一致") : `${item.difference > 0 ? "+" : ""}${formatKes(item.difference)}`}</small></span>
              <span><ProductBadge tone={item.status === "Matched" ? "confirmed" : item.status === "Exception" ? "assumption" : "sample"}>{localizeStatus(item.status, language)}</ProductBadge><small>{item.completedAt ?? item.initiatedAt}</small></span>
            </button>
          ))}
        </div>

        <aside className="reconciliation-detail">
          <header>
            <div>
              <span className="section-kicker">{t("MATCH DETAIL", "匹配详情")}</span>
              <h2>{selected.id}</h2>
              <p>{selectedFarmer ? `${selectedFarmer.name} · ${selectedFarmer.memberNumber}` : selected.product}</p>
            </div>
            <ProductBadge tone={selected.status === "Matched" ? "confirmed" : selected.status === "Exception" ? "assumption" : "sample"}>{localizeStatus(selected.status, language)}</ProductBadge>
          </header>

          <div className="reconciliation-chain">
            <span className="complete"><Receipt size={19} /><small>{t("KiliMax check-off", "KiliMax 代扣")}</small><b>{selected.checkOffReference ?? "—"}</b><em>{formatKes(expectedAmount)}</em></span>
            <ArrowRight size={17} />
            <span className={selected.bankReference ? "complete" : "current"}><Bank size={19} /><small>{t("Bank payment", "银行付款")}</small><b>{selected.bankReference ?? t("Awaiting bank reference", "等待银行流水")}</b><em>{formatKes(selected.amount)}</em></span>
            <ArrowRight size={17} />
            <span className={selected.status === "Matched" ? "complete" : selected.status === "Exception" ? "exception" : "current"}><ShieldCheck size={19} /><small>{t("LOOP repayment result", "LOOP 还款结果")}</small><b>{selected.id}</b><em>{localizeStatus(selected.status, language)}</em></span>
          </div>

          <section className="reconciliation-result-card">
            <div><small>{t("Expected repayment", "应还金额")}</small><strong>{formatKes(expectedAmount)}</strong></div>
            <div><small>{t("LOOP received", "LOOP 实收")}</small><strong>{formatKes(selected.amount)}</strong></div>
            <div className={selected.difference === 0 ? "balanced" : "difference"}><small>{t("Difference", "差额")}</small><strong>{selected.difference > 0 ? "+" : ""}{formatKes(selected.difference)}</strong></div>
          </section>

          {selected.status === "Exception" ? (
            <div className="embedded-ai-signal embedded-ai-signal--warning">
              <Sparkle size={18} weight="fill" />
              <div>
                <small>{t("AI match suggestion", "AI 匹配建议")}</small>
                <strong>{t("The received amount does not match the reserved check-off", "LOOP 实收金额与预留代扣不一致")}</strong>
                <p>{t(
                  "Compare the bank reference, settlement allocation and LOOP callback before deciding the cause. This suggestion does not write off the difference.",
                  "请对比银行流水、结算分配和 LOOP 回调后再判断原因；该建议不会自动核销差额。",
                )}</p>
              </div>
            </div>
          ) : null}

          <dl className="reconciliation-reference-list">
            <div><dt>{t("Settlement batch", "结算批次")}</dt><dd>{selected.settlementBatch}</dd></div>
            <div><dt>{t("Farmer payable", "奶农应付单")}</dt><dd>{selected.payableReference ?? "—"}</dd></div>
            <div><dt>{t("LOOP advance", "LOOP 垫款")}</dt><dd>{selected.referenceId}</dd></div>
            <div><dt>{t("Check-off", "代扣记录")}</dt><dd>{selected.checkOffReference ?? "—"}</dd></div>
          </dl>

          {selected.status === "Matched" ? (
            <div className="reconciliation-outcome reconciliation-outcome--success"><CheckCircle size={20} weight="fill" /><p>{t("All references and amounts match. The financing cycle is closed automatically.", "单据编号与金额全部一致，融资周期已自动关闭。")}</p></div>
          ) : selected.status === "Pending" ? (
            <div className="reconciliation-outcome"><Clock size={20} weight="fill" /><p>{t("The payment instruction exists, but LOOP has not returned the final repayment result. Keep this record pending.", "付款指令已生成，但 LOOP 尚未回传最终还款结果；记录保持待回传状态。")}</p></div>
          ) : (
            <div className="reconciliation-outcome reconciliation-outcome--exception"><WarningCircle size={20} weight="fill" /><p>{t(`LOOP received ${formatKes(Math.abs(selected.difference))} less than expected. The cycle remains open until the shortfall is resolved.`, `LOOP 实收比应还少 ${formatKes(Math.abs(selected.difference))}，补足差额前融资周期不会关闭。`)}</p></div>
          )}

          <footer>
            {selected.payableReference ? <Button appearance="secondary" onClick={() => navigate(`/coop/payables?payable=${selected.payableReference}`)}>{t("Open farmer payable", "查看奶农应付单")}</Button> : null}
            {selected.status !== "Matched" ? <Button appearance="primary" icon={<ArrowsClockwise size={17} />}>{t("Refresh LOOP result", "刷新 LOOP 结果")}</Button> : null}
          </footer>
        </aside>
      </section>
    </div>
  );
}
