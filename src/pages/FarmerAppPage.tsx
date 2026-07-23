import {
  ArrowRight,
  Bank,
  Bell,
  CheckCircle,
  Drop,
  House,
  IdentificationCard,
  Receipt,
  ShieldCheck,
  User,
} from "@phosphor-icons/react";
import { Button } from "@fluentui/react-components";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PhoneFrame } from "../components/PhoneFrame";
import { ProductBadge } from "../components/ProductBadge";
import { useLanguage } from "../i18n/LanguageContext";
import { useDemo } from "../store/DemoContext";

function kes(value: number) {
  return `KES ${value.toLocaleString("en-KE")}`;
}

type AppTab = "home" | "deliveries" | "finance";
type OnboardingStep = "intro" | "consent" | "result";

export function FarmerAppPage() {
  const { state, getEligibleAdvance } = useDemo();
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const onboardingMode = searchParams.get("flow") === "onboarding";
  const requestedFarmer = searchParams.get("farmer");
  const farmer =
    state.farmers.find((item) => item.id === requestedFarmer) ??
    (onboardingMode
      ? state.farmers.find((item) => item.kycStatus === "Pending")
      : state.farmers[0])!;
  const [tab, setTab] = useState<AppTab>("home");
  const [onboardingStep, setOnboardingStep] = useState<OnboardingStep>("intro");
  const eligible = getEligibleAdvance(farmer.id);

  return (
    <div className="product-page farmer-experience">
      <header className="workspace-heading">
        <div>
          <span className="section-kicker">{t("OPTIONAL COOPERATIVE SMARTPHONE CHANNEL", "可选合作社智能机渠道")}</span>
          <h1>
            {onboardingMode
              ? t("Activate LOOP services in the cooperative App", "在合作社 App 中开通 LOOP 服务")
              : t("A cooperative farmer app powered by KiliMax", "由 KiliMax 提供的合作社奶农 App")}
          </h1>
          <p>
            {onboardingMode
              ? t("The App presents the same farmer-owned consent and LOOP KYC journey as USSD, with richer explanations.", "App 与 USSD 遵循同一套本人授权与 LOOP KYC 流程，并提供更完整的说明。")
              : t("This optional white-label App combines cooperative milk records with embedded LOOP finance for smartphone users.", "此可选白标 App 将合作社交奶记录与内嵌 LOOP 金融服务提供给智能机用户。")}
          </p>
        </div>
        <ProductBadge tone="proposed">{t("Optional KiliMax module", "KiliMax 可选模块")}</ProductBadge>
      </header>

      <div className="farmer-app-layout">
        <PhoneFrame label={t("Cooperative farmer App", "合作社奶农 App")}>
          <div className="farmer-mobile">
            <header>
              <div><small>{t("Githunguri Dairy member", "Githunguri Dairy 会员")}</small><strong>{farmer.name}</strong></div>
              <span>{farmer.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span>
            </header>

            {onboardingMode ? (
              <main className="farmer-app-onboarding">
                {onboardingStep === "intro" ? (
                  <>
                    <div className="farmer-app-onboarding__icon"><Bank size={28} /></div>
                    <small>LOOP Financial Services</small>
                    <h2>{t("Activate financial services", "开通金融服务")}</h2>
                    <p>{t("Your cooperative has invited you to connect your verified milk records to LOOP. This step does not create a loan.", "合作社邀请您将已确认奶款记录连接至 LOOP，本步骤不会直接产生贷款。")}</p>
                    <div className="farmer-app-onboarding__benefits">
                      <span><CheckCircle size={17} weight="fill" />{t("View available finance after activation", "开通后查看可用融资方案")}</span>
                      <span><CheckCircle size={17} weight="fill" />{t("Choose whether to apply", "由本人决定是否申请")}</span>
                    </div>
                    <Button appearance="primary" onClick={() => setOnboardingStep("consent")}>{t("Review authorization", "查看授权内容")}</Button>
                    <button type="button" className="mobile-text-action">{t("Not now", "暂不开通")}</button>
                  </>
                ) : onboardingStep === "consent" ? (
                  <>
                    <button type="button" className="mobile-back" onClick={() => setOnboardingStep("intro")}>← {t("Back", "返回")}</button>
                    <div className="farmer-app-onboarding__icon"><ShieldCheck size={28} /></div>
                    <small>{t("YOUR AUTHORIZATION", "本人授权")}</small>
                    <h2>{t("Data shared with LOOP", "向 LOOP 提供的数据")}</h2>
                    <div className="farmer-app-consent-list">
                      <span><b>{t("Identity", "身份资料")}</b><small>{t("Name, member number and verified mobile", "姓名、会员编号和验证手机号")}</small></span>
                      <span><b>{t("Payment details", "收款资料")}</b><small>{t("Nominated payment reference", "本人指定收款信息")}</small></span>
                      <span><b>{t("Milk records", "奶款记录")}</b><small>{t("Confirmed payable and eligible balance", "已确认应付款和可融资余额")}</small></span>
                    </div>
                    <p className="farmer-app-consent-copy">{t("LOOP will use this information for customer matching, KYC and finance evaluation. You will still review every financial offer before applying.", "LOOP 将用于客户匹配、KYC 和融资评估；每次申请前仍需由您本人查看并接受金融方案。")}</p>
                    <Button appearance="primary" onClick={() => setOnboardingStep("result")}>{t("I agree and verify mobile", "本人同意并验证手机")}</Button>
                  </>
                ) : (
                  <>
                    <div className="farmer-app-onboarding__icon farmer-app-onboarding__icon--success"><IdentificationCard size={28} /></div>
                    <small>{t("REFERENCE CST-0182", "授权编号 CST-0182")}</small>
                    <h2>{t("KYC submitted to LOOP", "KYC 已提交 LOOP")}</h2>
                    <p>{t("Your mobile was verified. LOOP is reviewing your details and will return the result to this cooperative App.", "本人手机号已验证，LOOP 正在审核资料，结果将回传至合作社 App。")}</p>
                    <div className="farmer-app-status-card">
                      <span><i className="pulse-dot" /><b>{t("KYC in review", "KYC 审核中")}</b></span>
                      <small>{t("Last updated just now", "刚刚更新")}</small>
                    </div>
                    <Button appearance="secondary" onClick={() => setOnboardingStep("intro")}>{t("Done", "完成")}</Button>
                  </>
                )}
              </main>
            ) : tab === "home" ? (
              <main>
                <section className="farmer-balance">
                  <small>{t("Confirmed milk payable", "已确认奶款")}</small>
                  <strong>{kes(farmer.monthlyPayable)}</strong>
                  <span><CheckCircle size={16} weight="fill" />{t("Verified by cooperative", "合作社已确认")}</span>
                </section>
                <div className="farmer-quick">
                  <button onClick={() => setTab("deliveries")}><Receipt size={21} /><span>{t("Milk records", "交奶记录")}</span></button>
                  <button onClick={() => setTab("finance")}><Bank size={21} /><span>{t("Advance", "垫款")}</span></button>
                </div>
                <section className="farmer-card">
                  <header><strong>{t("Latest delivery", "最近交奶")}</strong><span>COL-2471</span></header>
                  <div><Drop size={24} /><strong>118 L</strong><small>{t("Confirmed · 16 Jul", "已确认 · 7 月 16 日")}</small></div>
                </section>
                <section className="farmer-offer">
                  <small>LOOP Farmer Advance</small>
                  <strong>{kes(eligible)} {t("available", "可用")}</strong>
                  <p>{t("Choose whether to wait for full settlement or request part earlier.", "选择等待全额结算，或提前申请部分奶款。")}</p>
                  <Button appearance="primary" onClick={() => setTab("finance")}>{t("View offer", "查看方案")}</Button>
                </section>
              </main>
            ) : tab === "deliveries" ? (
              <main>
                <button className="mobile-back" onClick={() => setTab("home")}>← {t("Back", "返回")}</button>
                <h2>{t("Milk records", "交奶记录")}</h2>
                {state.collections.filter((collection) => collection.farmerId === farmer.id).map((collection) => (
                  <div className="mobile-record" key={collection.id}>
                    <span><Drop size={19} /></span>
                    <div><strong>{collection.confirmedLitres ?? collection.fieldLitres} L</strong><small>{collection.collectedAt} · {collection.receiptNumber}</small></div>
                    <b>{collection.status}</b>
                  </div>
                ))}
              </main>
            ) : (
              <main>
                <button className="mobile-back" onClick={() => setTab("home")}>← {t("Back", "返回")}</button>
                <h2>{t("Advance offer", "垫款方案")}</h2>
                <section className="mobile-finance">
                  <small>{t("Maximum available", "最高可用")}</small>
                  <strong>{kes(eligible)}</strong>
                  <p>{t("KiliMax displays the offer; LOOP owns the financial decision and terms.", "KiliMax 展示 Offer；金融决策与条款由 LOOP 负责。")}</p>
                  <div><span>{t("Example request", "示例申请")}</span><b>KES 3,000</b></div>
                  <div><span>{t("Facility fee stated in meeting", "会议提及服务费")}</span><b>5% · KES 150</b></div>
                  <div><span>{t("Transaction charge", "交易手续费")}</span><b>{t("TBC by LOOP", "待 LOOP 确认")}</b></div>
                  <Button appearance="primary">{t("Continue to LOOP terms", "继续查看 LOOP 条款")}</Button>
                </section>
              </main>
            )}

            {!onboardingMode && (
              <nav>
                <button className={tab === "home" ? "active" : ""} onClick={() => setTab("home")}><House size={19} /><small>{t("Home", "首页")}</small></button>
                <button className={tab === "deliveries" ? "active" : ""} onClick={() => setTab("deliveries")}><Receipt size={19} /><small>{t("Records", "记录")}</small></button>
                <button className={tab === "finance" ? "active" : ""} onClick={() => setTab("finance")}><Bank size={19} /><small>{t("Finance", "融资")}</small></button>
                <button><User size={19} /><small>{t("Profile", "我的")}</small></button>
              </nav>
            )}
          </div>
        </PhoneFrame>

        <aside className="farmer-app-notes">
          <div><Bell size={22} /><strong>{t("What KiliMax provides", "KiliMax 提供什么")}</strong><p>{t("The cooperative-branded App, consent capture, milk records, payable visibility and secure LOOP integration.", "合作社品牌 App、本人授权、交奶记录、应付款展示和 LOOP 安全集成。")}</p></div>
          <div><ArrowRight size={22} /><strong>{t("What remains with LOOP", "什么仍由 LOOP 负责")}</strong><p>{t("Identity checks, KYC decisions, offers, lending terms, disbursement and loan balances remain inside LOOP-controlled services.", "身份核验、KYC 决策、Offer、金融条款、放款和贷款余额仍由 LOOP 控制。")}</p></div>
          <div className="boundary-note"><CheckCircle size={20} /><p>{t("USSD and the optional App use the same consent and KYC state model; only the presentation differs.", "USSD 与可选 App 使用同一套授权和 KYC 状态模型，只有交互展示方式不同。")}</p></div>
        </aside>
      </div>
    </div>
  );
}
