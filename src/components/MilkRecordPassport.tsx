import { ArrowRight, CheckCircle, LinkSimple, WarningCircle } from "@phosphor-icons/react";
import { useLanguage } from "../i18n/LanguageContext";
import { ProductBadge } from "./ProductBadge";

export function MilkRecordPassport({ compact = false }: { compact?: boolean }) {
  const { t } = useLanguage();
  const nodes = [
    { label: t("Field receipt", "现场收奶单"), value: "COL-2471", meta: t("118 L · captured", "118 升 · 已采集"), ok: true },
    { label: t("Confirmed payable", "确认应付款"), value: "PAY-1042-JUL26", meta: "KES 10,000", ok: true },
    { label: t("Credit readiness", "信用准备度"), value: t("Ready", "就绪"), meta: t("Operational evidence only", "仅运营证据"), ok: true },
    { label: t("LOOP advance", "LOOP 垫款"), value: "ADV-5297", meta: t("KES 3,000 · disbursed", "KES 3,000 · 已放款"), ok: true },
    { label: t("Repayment", "还款"), value: "REP-6301", meta: t("Awaiting check-off", "等待代扣"), ok: false },
  ];
  return (
    <section className={`record-passport${compact ? " record-passport--compact" : ""}`}>
      <header>
        <div><span className="section-kicker"><LinkSimple size={15} /> {t("Milk record passport", "牛奶记录通行证")}</span><h2>{t("One transaction, visible across every product", "一笔交易，贯穿所有产品端")}</h2></div>
        <ProductBadge tone="sample">{t("Sample transaction", "示例交易")}</ProductBadge>
      </header>
      <div className="record-passport__track">
        {nodes.map((node, index) => (
          <div className="passport-node-wrap" key={node.label}>
            <div className={`passport-node${node.ok ? " passport-node--ok" : ""}`}>
              {node.ok ? <CheckCircle size={20} weight="fill" /> : <WarningCircle size={20} weight="fill" />}
              <span>{node.label}</span><strong>{node.value}</strong><small>{node.meta}</small>
            </div>
            {index < nodes.length - 1 ? <ArrowRight className="passport-arrow" size={18} /> : null}
          </div>
        ))}
      </div>
    </section>
  );
}
