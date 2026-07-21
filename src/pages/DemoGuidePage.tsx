import {
  ArrowRight,
  Bank,
  ChatCircleText,
  CheckSquare,
  DeviceMobile,
  DownloadSimple,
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
    title: "Capture a field draft",
    titleZh: "采集现场草稿",
    description:
      "Use the mobile experience to record the original quantity at the farmer location.",
    descriptionZh: "通过移动端在奶农现场记录原始数量。",
    path: "/collections",
    action: "Open field app",
    actionZh: "打开现场应用",
    script:
      "This is the field collection step. The cooperative agent identifies the farmer and records the milk quantity at the collection point. We deliberately keep this as a draft because field data alone is not finance-ready. It records what happened in the field, while the cooperative office remains responsible for the final confirmation.",
    scriptZh:
      "这里是现场收奶环节。合作社现场人员先识别奶农，再记录收奶点的牛奶数量。我们刻意把它保留为草稿，因为只有现场数据还不能用于融资。它负责记录现场发生了什么，而最终确认责任仍然属于合作社办公室。",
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
    script:
      "When the milk reaches the cooperative, office staff perform the second check. They confirm quantity, quality, and the price per litre. If the confirmed quantity differs from the field record, the system keeps both values and requires a reason. Only after this step can the delivery create a confirmed farmer payable. This is the key control point that makes the operating data usable for finance.",
    scriptZh:
      "牛奶运回合作社后，办公室人员会进行第二次复核，确认数量、质量和每升价格。如果最终数量和现场记录不同，系统会同时保留原始值与确认值，并要求填写调整原因。只有完成这一步，交奶记录才能形成已确认的奶农应付款。这是运营数据能够用于融资的关键控制点。",
    icon: CheckSquare,
  },
  {
    title: "Confirm the farmer payable",
    titleZh: "确认奶农应付款",
    description:
      "Show how a verified delivery becomes a payable and how KYC can still block financing.",
    descriptionZh: "展示已复核交奶如何形成应付款，以及 KYC 如何继续控制融资资格。",
    path: "/payables",
    action: "Open payables",
    actionZh: "打开应付款",
    script:
      "Here the verified milk value becomes the farmer payable. This is what the cooperative owes the farmer; it is not yet a loan. KiliMax can expose the confirmed payable to LOOP for eligibility assessment. In this concept, the maximum advance is shown as 50 percent of the confirmed payable. We also show that a farmer with pending KYC cannot receive an offer, even when milk value has already been recorded.",
    scriptZh:
      "这里，已经复核的牛奶价值会形成奶农应付款，也就是合作社应该支付给奶农的钱；它此时还不是贷款。KiliMax 可以把已确认应付款提供给 LOOP 做资格判断。当前概念中，我们用确认应付款的 50% 作为最高垫款额度。同时，即使已经有交奶价值，如果奶农 KYC 仍未完成，也不能获得垫款方案。",
    icon: Bank,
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
    script:
      "The farmer now decides whether to take an advance. USSD works on a basic phone and does not require mobile internet. The farmer can wait for the normal settlement and pay no LOOP fee, or actively opt in and choose an amount within the available limit. In this demo, a KES 3,000 gross advance has a 5 percent facility fee of KES 150 withheld before disbursement, so the farmer receives KES 2,850. This calculation is a demo assumption and remains configurable pending LOOP's written product rules.",
    scriptZh:
      "接下来由奶农自己决定要不要提前拿钱。USSD 可以在普通功能机上使用，不需要移动互联网。奶农可以继续等待正常结算，这样不承担 LOOP 费用；也可以主动申请，并在可用额度内选择金额。当前演示中，如果申请的垫款名义金额是 3,000 肯尼亚先令，5% 服务费为 150，放款前先扣除，因此奶农实际收到 2,850。这个计算方式属于演示假设，最终仍以 LOOP 的书面产品规则为准。",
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
    script:
      "KiliMax does not rebuild LOOP's banking ledger. LOOP remains responsible for KYC, credit decisions, disbursement, and the loan account. After disbursement, LOOP sends a callback containing the farmer reference, loan ID, gross amount, fee, net amount, and status. KiliMax links that result back to the farmer payable so the cooperative knows exactly what to deduct during settlement.",
    scriptZh:
      "KiliMax 不会重新建设 LOOP 的银行贷款台账。KYC、授信决策、放款和贷款账户仍由 LOOP 负责。放款后，LOOP 通过回调返回奶农标识、贷款编号、名义金额、服务费、实收金额和贷款状态。KiliMax 再把这笔贷款关联回奶农应付款，让合作社在结算时知道应该代扣哪一笔、扣多少。",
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
    script:
      "At the normal milk settlement, the buyer pays the cooperative. The cooperative checks off the KES 3,000 advance amount and remits it to LOOP, then pays the farmer the remaining milk balance. The system reconciles the cooperative deduction with the LOOP loan record and closes the cycle. This page brings the business flow, money flow, and data flow together.",
    scriptZh:
      "到了正常奶款结算时，乳企先向合作社支付奶款。合作社从奶农应付款中代扣 3,000 的垫款金额并转给 LOOP，再把剩余奶款支付给奶农。系统会把合作社扣款和 LOOP 贷款记录进行对账，并关闭本次业务周期。这一页把业务流、资金流和数据流真正闭合起来。",
    icon: ListChecks,
  },
  {
    title: "Show the AI operations copilot",
    titleZh: "展示 AI 运营助手",
    description:
      "Turn cooperative data into explainable priorities, then show paper import as an optional tool.",
    descriptionZh: "把合作社数据转化为可解释的行动优先级，再将纸质导入作为可选工具展示。",
    path: "/ai-workbench",
    action: "Open AI copilot",
    actionZh: "打开 AI 运营助手",
    script:
      "This page shows how AI can help a cooperative manager decide what needs attention first. It reads the current operating state and highlights three explainable signals: deliveries that still need verification before financing, a farmer blocked by pending KYC, and quantity adjustments that may need monitoring by route or agent. Every recommendation shows its source evidence and links back to the normal workflow. AI does not confirm deliveries or make LOOP credit decisions. Paper recognition remains an optional lower-page tool for migration, historical backfill, or recovery when a cooperative still has paper records; teams already using the field app do not enter the same delivery twice.",
    scriptZh:
      "这一页展示 AI 如何帮助合作社经理判断今天应该先处理什么。系统读取当前运营状态，给出三类可解释信号：融资前仍需复核的交奶记录、因为 KYC 未完成而被阻塞的奶农，以及需要按路线或现场人员继续观察的数量调整。每条建议都会展示数据依据，并能跳回正常业务流程。AI 不会确认交奶，也不会替 LOOP 作出信用决策。页面下方的纸质识别只是迁移、历史补录和应急恢复工具；已经使用现场 APP 的团队不需要对同一笔交奶重复录入。",
    icon: Sparkle,
  },
];

const openingScript = {
  en: "Today I will show one complete farmer story. KiliMax digitizes cooperative milk operations, while LOOP provides the optional financial service. We begin with the evidence behind the milk delivery, not with a loan application.",
  zh: "今天我用一个完整的奶农故事来介绍方案。KiliMax 负责把合作社收奶运营数字化，LOOP 负责提供可选的金融服务。我们不是从贷款申请开始，而是先从牛奶交付背后的业务证据开始。",
};

const closingScript = {
  en: "The value of the solution is not simply putting a paper form on a screen. KiliMax turns cooperative operations into verified, traceable, finance-ready payables. Farmers gain optional access to earlier cash, cooperatives reduce paper errors and settlement disputes, and LOOP can offer finance using stronger operating evidence. The product rules and API details remain configurable until LOOP confirms the final specification.",
  zh: "这个方案的价值，不只是把纸质表单搬到电脑里。KiliMax 把合作社运营转化为已复核、可追溯、可融资的应付款数据；奶农可以自愿选择提前获得现金，合作社能够减少纸质错误和结算争议，LOOP 也可以基于更可靠的运营证据提供金融服务。具体费用、额度和 API 规则，在 LOOP 最终确认前都保持可配置。",
};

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

      <section className="sales-script-section" aria-labelledby="sales-script-title">
        <div className="sales-script-heading">
          <div>
            <span className="sales-script-heading__eyebrow">
              <ChatCircleText size={17} weight="fill" /> {t("Self-service sales enablement", "销售自助学习")}
            </span>
            <h2 id="sales-script-title">{t("Word-for-word customer demo script", "客户演示逐字稿")}</h2>
            <p>{t("Switch the interface language, read this script in order, and open each page from the matching card.", "切换界面语言后，按顺序照着讲，并从对应卡片直接打开演示页面。")}</p>
          </div>
          <div className="sales-script-downloads">
            <a href={`${import.meta.env.BASE_URL}sales-demo-script-en.md`} target="_blank" rel="noreferrer">
              <DownloadSimple size={16} /> English
            </a>
            <a href={`${import.meta.env.BASE_URL}sales-demo-script-zh.md`} target="_blank" rel="noreferrer">
              <DownloadSimple size={16} /> 中文
            </a>
          </div>
        </div>

        <div className="sales-script-opening">
          <span>{t("Opening", "开场")}</span>
          <blockquote>{t(openingScript.en, openingScript.zh)}</blockquote>
        </div>

        <div className="sales-script-list">
          {walkthrough.map((item, index) => (
            <article className="sales-script-card" key={`script-${item.path}`}>
              <span className="sales-script-card__number">{String(index + 1).padStart(2, "0")}</span>
              <div className="sales-script-card__body">
                <span className="sales-script-card__page">{t("Open page", "打开页面")} · {t(item.title, item.titleZh)}</span>
                <blockquote>{t(item.script, item.scriptZh)}</blockquote>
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
          ))}
        </div>

        <div className="sales-script-opening sales-script-opening--closing">
          <span>{t("Closing", "收尾")}</span>
          <blockquote>{t(closingScript.en, closingScript.zh)}</blockquote>
        </div>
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
