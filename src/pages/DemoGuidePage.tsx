import {
  ArrowRight,
  Bank,
  CheckSquare,
  DeviceMobile,
  Info,
  ListChecks,
  Phone,
  Sparkle,
} from "@phosphor-icons/react";
import { Button } from "@fluentui/react-components";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { useLanguage } from "../i18n/LanguageContext";

const walkthrough = [
  {
    title: "Lead with the AI concept",
    titleZh: "先展示 AI 概念",
    description:
      "Turn a sample paper ledger into reviewable drafts, then show an explainable morning operations brief.",
    descriptionZh: "将纸质收奶台账转成可复核草稿，再展示可解释的早间运营简报。",
    path: "/ai-workbench",
    action: "Open AI workbench",
    actionZh: "打开 AI 工作台",
    icon: Sparkle,
  },
  {
    title: "Capture a field draft",
    titleZh: "采集现场草稿",
    description:
      "Use the mobile experience to record the original quantity at the farmer location.",
    descriptionZh: "通过移动端在奶农现场记录原始数量。",
    path: "/collections",
    action: "Open field app",
    actionZh: "打开现场应用",
    icon: DeviceMobile,
  },
  {
    title: "Verify at the cooperative",
    titleZh: "在合作社复核",
    description:
      "Review quantity, quality, price, and preserve the reason for any adjustment.",
    descriptionZh: "复核数量、质量和价格，并保留所有调整原因。",
    path: "/verification",
    action: "Open verification",
    actionZh: "打开复核",
    icon: CheckSquare,
  },
  {
    title: "Let the farmer opt in",
    titleZh: "让奶农主动申请",
    description:
      "Show the confirmed payable and let the farmer request an amount through USSD.",
    descriptionZh: "展示确认应付款，并让奶农通过 USSD 申请金额。",
    path: "/ussd",
    action: "Open USSD",
    actionZh: "打开 USSD",
    icon: Phone,
  },
  {
    title: "Inspect the LOOP callback",
    titleZh: "查看 LOOP 回调",
    description:
      "See how the loan is linked back to the farmer payable without duplicating the bank ledger.",
    descriptionZh: "查看贷款如何关联回奶农应付款，同时不重复建设银行台账。",
    path: "/loop-integration",
    action: "Open integration",
    actionZh: "打开集成",
    icon: Bank,
  },
  {
    title: "Run settlement check-off",
    titleZh: "执行结算代扣",
    description:
      "Reconcile the principal, pay the farmer balance, and close the demo cycle.",
    descriptionZh: "核对本金、支付奶农余额，并关闭演示周期。",
    path: "/settlement",
    action: "Open settlement",
    actionZh: "打开结算",
    icon: ListChecks,
  },
];

export function DemoGuidePage() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div className="page">
      <PageHeader
        title={t("Present one complete farmer story", "讲述一个完整的奶农故事")}
        description={t("The strongest demo follows one milk delivery from field evidence to a settled advance. Avoid jumping between disconnected features.", "最有说服力的演示，是跟随一笔交奶记录，从现场证据一直走到垫款结算；不要在互不相连的功能间跳转。")}
      />

      <section className="walkthrough">
        {walkthrough.map((item) => {
          const Icon = item.icon;
          return (
            <article className="walkthrough-item" key={item.path}>
              <div className="walkthrough-item__icon">
                <Icon size={22} />
              </div>
              <div>
                <h2>{t(item.title, item.titleZh)}</h2>
                <p>{t(item.description, item.descriptionZh)}</p>
              </div>
              <Button
                appearance="subtle"
                icon={<ArrowRight size={17} />}
                iconPosition="after"
                onClick={() => navigate(item.path)}
              >
                {t(item.action, item.actionZh)}
              </Button>
            </article>
          );
        })}
      </section>

      <section className="guide-grid">
        <div className="surface guide-card">
          <h2>{t("Confirmed in the current understanding", "当前理解中已确认")}</h2>
          <ul>
            <li>{t("Field data needs cooperative verification.", "现场数据需要合作社复核。")}</li>
            <li>{t("The advance is based on an already delivered product.", "垫款基于已经交付的牛奶。")}</li>
            <li>{t("The farmer actively opts in through an existing channel.", "奶农通过现有渠道主动申请。")}</li>
            <li>{t("LOOP owns the loan and disbursement.", "LOOP 负责贷款和放款。")}</li>
            <li>{t("The cooperative performs check-off during settlement.", "合作社在结算时执行代扣。")}</li>
          </ul>
        </div>
        <div className="surface guide-card guide-card--assumptions">
          <h2>{t("Modeled as demo assumptions", "演示中的建模假设")}</h2>
          <ul>
            <li>{t("Maximum advance is 50% of confirmed payable.", "最高垫款为确认应付款的 50%。")}</li>
            <li>{t("Facility fee is 5% and withheld before disbursement.", "5% 服务费在放款前扣除。")}</li>
            <li>{t("No fixed 20-day term is modeled.", "未建模固定的 20 天期限。")}</li>
            <li>{t("No guarantee or credit-shortfall rule is modeled.", "未建模担保或信用差额规则。")}</li>
            <li>{t("Callback fields are illustrative, not an API contract.", "回调字段仅作示意，并非 API 契约。")}</li>
          </ul>
        </div>
      </section>

      <div className="guide-callout">
        <Info size={22} weight="fill" />
        <div>
          <strong>{t("Recommended presentation line", "推荐讲解口径")}</strong>
          <p>
            {t("KiliMax turns cooperative milk operations into verified, finance-ready payables. LOOP uses those payables to offer an optional farmer advance and returns the loan result for settlement check-off.", "KiliMax 将合作社收奶运营转化为已复核、可融资的应付款。LOOP 基于这些应付款向奶农提供可选垫款，并将贷款结果返回合作社用于结算代扣。")}
          </p>
        </div>
      </div>
    </div>
  );
}
