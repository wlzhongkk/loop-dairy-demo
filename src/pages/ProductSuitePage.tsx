import {
  ArrowRight,
  Bank,
  Buildings,
  ClipboardText,
  DeviceMobile,
  FlowArrow,
  Phone,
} from "@phosphor-icons/react";
import { Button } from "@fluentui/react-components";
import { useNavigate } from "react-router-dom";
import { ProductBadge } from "../components/ProductBadge";
import { useLanguage } from "../i18n/LanguageContext";

const demoEntries = [
  { path: "/flows", icon: FlowArrow, en: "Solution flows", zh: "方案流程图", roleEn: "Recommended starting point", roleZh: "建议首先查看", descEn: "Business flow, information flow and money flow with system-level links.", descZh: "查看业务流、信息流、资金流，并可跳转到对应系统页面。", tone: "flow" },
  { path: "/coop", icon: Buildings, en: "Cooperative Operations Web", zh: "合作社运营后台", roleEn: "Cooperative manager", roleZh: "合作社经理", descEn: "Farmers, daily collection runs, intake, verification, inventory, payables and settlement.", descZh: "管理奶农、每日收奶任务、入站复核、库存、应付款与结算。", tone: "live" },
  { path: "/field", icon: DeviceMobile, en: "Field Agent App", zh: "现场人员 App", roleEn: "Collection staff", roleZh: "收奶现场人员", descEn: "Accept assigned work, record each milk collection and return the run to the cooperative.", descZh: "接收收奶任务、逐笔记录交奶，并完成返程运输交接。", tone: "field" },
  { path: "/farmer/ussd", icon: Phone, en: "Farmer USSD", zh: "奶农 USSD", roleEn: "Feature-phone farmer", roleZh: "功能机奶农", descEn: "Activate LOOP service, view confirmed milk value and request an available advance.", descZh: "开通 LOOP 服务、查看已确认奶款并自主申请可用垫款。", tone: "farmer" },
  { path: "/farmer/app", icon: DeviceMobile, en: "Optional Farmer App", zh: "可选奶农 App", roleEn: "Smartphone farmer", roleZh: "智能机奶农", descEn: "The same farmer service journey in a cooperative-branded smartphone channel.", descZh: "以合作社品牌智能机入口承载相同的奶农服务流程。", tone: "farmer" },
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
        <section className="suite-command-hero">
          <div>
            <span className="section-kicker">{t("INTERACTIVE PRODUCT DEMO", "可交互产品 Demo")}</span>
            <h1>{t("LOOP Dairy Farmer Advance", "LOOP 奶业奶农垫款")}</h1>
            <p>{t("A complete demo of the cooperative operating system, field collection app, farmer channels and the integration flow with LOOP.", "完整展示合作社运营后台、现场收奶 App、奶农渠道，以及与 LOOP 的金融集成闭环。")}</p>
          </div>
          <div className="suite-command-hero__actions">
            <Button appearance="primary" size="large" icon={<FlowArrow size={19} />} onClick={() => navigate("/flows")}>{t("Start with solution flows", "先看方案流程")}</Button>
            <Button appearance="secondary" size="large" icon={<Buildings size={19} />} onClick={() => navigate("/coop")}>{t("Open cooperative system", "进入合作社系统")}</Button>
          </div>
        </section>

        <section className="suite-package-strip" aria-label={t("Included product components", "产品包含内容")}>
          <div><small>{t("Cooperative", "合作社端")}</small><strong>{t("Operations Web", "运营后台")}</strong><span>{t("11 operational modules", "11 个运营模块")}</span></div>
          <div><small>{t("Field team", "现场端")}</small><strong>{t("Collection App", "收奶 App")}</strong><span>{t("Task to intake", "任务到入站")}</span></div>
          <div><small>{t("Farmer", "奶农端")}</small><strong>{t("USSD + optional App", "USSD + 可选 App")}</strong><span>{t("Onboarding and advance", "开户与垫款")}</span></div>
          <div><small>{t("Integration", "系统集成")}</small><strong>{t("LOOP API connection", "LOOP API 对接")}</strong><span>{t("KYC, offer and finance callbacks", "KYC、Offer 与金融回调")}</span></div>
        </section>

        <section className="suite-entry-section">
          <header>
            <div><span className="section-kicker">{t("DEMO ENTRY POINTS", "Demo 入口")}</span><h2>{t("Choose a role or workflow", "选择角色或流程进入")}</h2></div>
            <p>{t("Every entry opens a functioning product surface with connected sample records.", "每个入口均为可操作系统页面，并使用同一组关联示例数据。")}</p>
          </header>
          <div className="demo-entry-grid">
            {demoEntries.map(({ path, icon: Icon, en, zh, roleEn, roleZh, descEn, descZh, tone }) => (
              <button key={path} type="button" className={`demo-entry-card demo-entry-card--${tone}`} onClick={() => navigate(path)}>
                <span className="demo-entry-card__icon"><Icon size={23} /></span>
                <span className="demo-entry-card__role">{t(roleEn, roleZh)}</span>
                <div><strong>{t(en, zh)}</strong><p>{t(descEn, descZh)}</p></div>
                <ArrowRight size={18} />
              </button>
            ))}
          </div>
        </section>

        <section className="suite-operating-chain">
          <header><div><span className="section-kicker">{t("CORE OPERATING CHAIN", "核心业务链")}</span><h2>{t("What the demo runs end to end", "Demo 端到端覆盖什么")}</h2></div><Button appearance="subtle" onClick={() => navigate("/flows")}>{t("Open detailed flows", "打开详细流程图")}<ArrowRight size={16} /></Button></header>
          <div>
            {[
              [t("Plan", "派工"), t("Publish daily collection run", "发布每日收奶任务")],
              [t("Collect", "收奶"), t("Field App records each farmer", "现场 App 逐户记录")],
              [t("Accept", "验收"), t("Reweigh, quality and receipt", "复称、质检与入库")],
              [t("Payable", "应付款"), t("Create confirmed farmer payable", "形成奶农确认应付款")],
              [t("Advance", "垫款"), t("LOOP offer and farmer opt-in", "LOOP Offer 与奶农申请")],
              [t("Settle", "结算"), t("Check-off, payout and reconciliation", "代扣、付款与对账")],
            ].map(([label, detail], index) => <article key={label}><span>{String(index + 1).padStart(2, "0")}</span><div><strong>{label}</strong><p>{detail}</p></div>{index < 5 && <ArrowRight size={16} />}</article>)}
          </div>
        </section>

        <section className="suite-boundary-summary">
          <div><span><ClipboardText size={20} /></span><small>{t("KiliMax responsibility", "KiliMax 负责")}</small><strong>{t("Cooperative operations, farmer channels, integration and reconciliation visibility", "合作社运营、奶农渠道、系统集成与对账可视化")}</strong></div>
          <div><span><Bank size={20} /></span><small>{t("LOOP responsibility", "LOOP 负责")}</small><strong>{t("KYC, eligibility, offer, lending ledger, disbursement and repayment truth", "KYC、资格、Offer、贷款台账、放款与还款事实")}</strong></div>
        </section>
      </main>
    </div>
  );
}
