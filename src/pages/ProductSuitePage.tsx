import {
  ArrowRight,
  Bank,
  Buildings,
  CheckCircle,
  DeviceMobile,
  FlowArrow,
  Phone,
  PlugsConnected,
  ShieldCheck,
} from "@phosphor-icons/react";
import { Button } from "@fluentui/react-components";
import { useNavigate } from "react-router-dom";
import { MilkRecordPassport } from "../components/MilkRecordPassport";
import { ProductBadge } from "../components/ProductBadge";
import { useLanguage } from "../i18n/LanguageContext";

const workspaces = [
  { path: "/coop", icon: Buildings, en: "Cooperative Operations Web", zh: "合作社运营 Web", descEn: "Members, routes, milk verification, payables, check-off and settlement.", descZh: "奶农、路线、交奶复核、应付款、代扣与结算。", tone: "live" },
  { path: "/field", icon: DeviceMobile, en: "Field Agent App", zh: "现场人员 APP", descEn: "Route work, farmer lookup, draft capture, receipts and offline sync.", descZh: "路线作业、奶农识别、草稿采集、凭证与离线同步。", tone: "field" },
  { path: "/farmer/ussd", icon: Phone, en: "Farmer USSD", zh: "奶农 USSD", descEn: "Feature-phone access to milk balance, advance offers and status.", descZh: "通过功能机查看奶款、垫款方案和状态。", tone: "farmer" },
  { path: "/farmer/app", icon: DeviceMobile, en: "Optional Farmer App", zh: "可选奶农 APP", descEn: "A richer smartphone channel for records, receipts and finance visibility.", descZh: "为智能机用户提供更丰富的记录、凭证与融资查看体验。", tone: "farmer" },
  { path: "/loop", icon: Bank, en: "LOOP Partner Operations", zh: "LOOP 合作运营", descEn: "Cooperative portfolio, data readiness, recoveries and integration exceptions.", descZh: "合作社组合、数据准备度、回款与集成异常。", tone: "loop" },
];

export function ProductSuitePage() {
  const { t, language, setLanguage } = useLanguage();
  const navigate = useNavigate();
  return (
    <div className="suite-page">
      <header className="suite-nav">
        <div className="suite-logo"><span>KM</span><div><strong>KiliMax × LOOP</strong><small>{t("Dairy product suite", "奶业产品套件")}</small></div></div>
        <div><ProductBadge tone="sample">{t("Interactive sample data", "交互式示例数据")}</ProductBadge><Button appearance="subtle" onClick={() => setLanguage(language === "en" ? "zh" : "en")}>{language === "en" ? "中文" : "EN"}</Button></div>
      </header>

      <main>
        <section className="suite-hero">
          <div className="suite-hero__copy">
            <span className="section-kicker">{t("DAIRY VALUE-CHAIN OPERATING SYSTEM", "奶业价值链运营系统")}</span>
            <h1>{t("Turn cooperative milk records into trusted, finance-ready operations.", "把合作社的收奶记录，变成可信、可融资的运营数据。")}</h1>
            <p>{t("A procurement-ready product concept for cooperatives, field teams, farmers and LOOP—connected by shared records without replacing LOOP's core lending systems.", "一套面向合作社、现场团队、奶农和 LOOP 的可采购产品概念：以共享记录连接各方，但不替代 LOOP 的核心信贷系统。")}</p>
            <div className="suite-hero__actions"><Button appearance="primary" size="large" icon={<ArrowRight size={18} />} iconPosition="after" onClick={() => navigate("/coop")}>{t("Open product suite", "进入产品套件")}</Button><Button appearance="secondary" size="large" onClick={() => navigate("/flows")}>{t("View goods, data and money flows", "查看物流、信息流与资金流")}</Button></div>
          </div>
          <div className="suite-hero__model">
            <div className="model-title"><span>{t("Two adoption paths", "两种接入路径")}</span><strong>{t("One trusted data standard", "同一套可信数据标准")}</strong></div>
            <div className="adoption-lane"><span><Buildings size={22} /></span><div><ProductBadge tone="confirmed">{t("Full stack", "全栈方案")}</ProductBadge><strong>{t("KiliMax digitises a paper-based cooperative", "KiliMax 为纸质化合作社提供完整数字化")}</strong><small>{t("Web + Field App + settlement + LOOP adapter", "Web + 现场 APP + 结算 + LOOP 适配层")}</small></div></div>
            <div className="adoption-lane"><span><PlugsConnected size={22} /></span><div><ProductBadge tone="confirmed">{t("Connected ERP", "连接现有 ERP")}</ProductBadge><strong>{t("An existing system keeps operating", "合作社继续使用现有系统")}</strong><small>{t("KiliMax standardises verified data and integration events", "KiliMax 标准化已确认数据与集成事件")}</small></div></div>
            <div className="model-footer"><ShieldCheck size={20} weight="fill" /><span>{t("Cooperative owns operational truth. LOOP owns credit, disbursement and repayment truth.", "合作社拥有运营事实；LOOP 拥有授信、放款和还款事实。")}</span></div>
          </div>
        </section>

        <section className="suite-section">
          <div className="suite-section__heading"><div><span className="section-kicker">{t("REAL PRODUCT SURFACES", "真实产品端")}</span><h2>{t("Open the system as each user sees it", "从每类用户的视角进入系统")}</h2></div><p>{t("Each workspace has its own navigation, responsibilities and decisions.", "每个工作台都有独立导航、职责和决策。")}</p></div>
          <div className="workspace-card-grid">
            {workspaces.map(({ path, icon: Icon, en, zh, descEn, descZh, tone }, index) => (
              <button key={path} type="button" className={`workspace-card workspace-card--${tone}`} onClick={() => navigate(path)}>
                <span className="workspace-card__number">0{index + 1}</span><Icon size={25} /><div><strong>{t(en, zh)}</strong><p>{t(descEn, descZh)}</p></div><ArrowRight size={19} />
              </button>
            ))}
          </div>
        </section>

        <section className="suite-section suite-section--scenarios">
          <div className="suite-section__heading"><div><span className="section-kicker">{t("COMMERCIAL PRODUCT LOGIC", "商业产品逻辑")}</span><h2>{t("Three decisions, kept deliberately separate", "三类决策，明确分开")}</h2></div></div>
          <div className="scenario-grid">
            <article><span>A</span><ProductBadge tone="confirmed">{t("Current understanding", "当前理解")}</ProductBadge><h3>{t("Farmer Advance", "奶农垫款")}</h3><p>{t("Confirmed milk payable supports a farmer opt-in offer. LOOP disburses; the cooperative later checks off the repayment.", "已确认奶款支持奶农主动申请垫款；LOOP 放款，合作社后续代扣还款。")}</p></article>
            <article><span>B</span><ProductBadge tone="assumption">{t("Operational value", "运营价值")}</ProductBadge><h3>{t("No advance requested", "奶农未申请垫款")}</h3><p>{t("The verified record still creates an explainable Ready, Review or Blocked readiness status—without fabricating a credit score.", "已确认记录仍形成可解释的就绪、复核或阻塞状态，但不虚构信用评分。")}</p></article>
            <article><span>C</span><ProductBadge tone="proposed">{t("Proposed extension", "建议扩展")}</ProductBadge><h3>{t("Cooperative Milk Purchase Facility", "合作社牛奶采购融资")}</h3><p>{t("The cooperative may borrow working capital to pay farmers earlier, using a controlled account or direct farmer payout.", "合作社可借入营运资金提前支付奶农，并选择受控账户或直接付给奶农。")}</p></article>
          </div>
        </section>

        <MilkRecordPassport />

        <section className="suite-responsibility">
          <div><FlowArrow size={24} /><strong>{t("KiliMax / Cooperative", "KiliMax / 合作社")}</strong><span>{t("Collection · verification · quality · payable · check-off", "收奶 · 复核 · 质量 · 应付款 · 代扣")}</span></div>
          <ArrowRight size={22} />
          <div><Bank size={24} /><strong>LOOP</strong><span>{t("KYC · eligibility · offer · disbursement · repayment", "KYC · 资格 · 方案 · 放款 · 还款")}</span></div>
          <ArrowRight size={22} />
          <div><CheckCircle size={24} /><strong>{t("Shared reconciliation", "共同对账")}</strong><span>{t("Identifiers · callbacks · exceptions · audit trail", "标识 · 回调 · 异常 · 审计轨迹")}</span></div>
        </section>
      </main>
    </div>
  );
}
