import {
  ArrowRight,
  ArrowSquareOut,
  Bank,
  Buildings,
  CheckCircle,
  ClipboardText,
  Database,
  DeviceMobile,
  Drop,
  Factory,
  House,
  IdentificationCard,
  Money,
  Path,
  Receipt,
  ShieldCheck,
  Truck,
  User,
  Users,
  WarningCircle,
} from "@phosphor-icons/react";
import { Button } from "@fluentui/react-components";
import { type ComponentType, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ProductBadge, type ProductBadgeTone } from "../components/ProductBadge";
import { useLanguage } from "../i18n/LanguageContext";

type Scenario = "advance" | "facility";
type FlowIcon = ComponentType<{ size?: number }>;
type FlowType = "goods" | "information" | "money";

interface FlowStep {
  id: string;
  icon: FlowIcon;
  actor: string;
  action: string;
  object: string;
  state: string;
  system: string;
  evidence?: string;
  control: string;
  tone?: "default" | "loop" | "money" | "proposed";
}

interface FlowLane {
  title: string;
  owner: string;
  steps: FlowStep[];
}

interface ScenarioModel {
  title: string;
  subtitle: string;
  badge: ProductBadgeTone;
  badgeLabel: string;
  borrower: string;
  financeBasis: string;
  repaymentSource: string;
  goods: FlowLane[];
  information: FlowLane[];
  money: FlowLane[];
  decisions: string[];
}

function getReadableRecordName(value: string, t: (english: string, chinese: string) => string) {
  const names: Record<string, string> = {
    "Farmer milk delivery": t("The farmer is ready for the delivery to be recorded", "奶农已交奶，等待现场登记"),
    "奶农交奶": t("The farmer is ready for the delivery to be recorded", "奶农已交奶，等待现场登记"),
    "Quality test result": t("A quality decision is produced for collection COL-2471", "形成该笔牛奶的质检结论（COL-2471）"),
    "质量检测结果": t("A quality decision is produced for collection COL-2471", "形成该笔牛奶的质检结论（COL-2471）"),
    "COL-2471 · 120 L": t("A draft collection is created: 120 L (COL-2471)", "生成现场收奶草稿：120 L（收奶单 COL-2471）"),
    "COL-2471": t("The cooperative receives the milk linked to collection COL-2471", "合作社收到并匹配该笔牛奶（收奶单 COL-2471）"),
    "COL-2471 · 118 L": t("The cooperative records the reweighed quantity: 118 L (COL-2471)", "记录合作社复称结果：118 L（收奶单 COL-2471）"),
    "RUN-N-0722-AM": t("The daily collection run now carries its linked milk records back to the cooperative (RUN-N-0722-AM)", "每日收奶任务带着关联收奶单返程运输（任务 RUN-N-0722-AM）"),
    "GRN-2471 · 118 L": t("A purchase receipt is posted for 118 L of accepted milk (GRN-2471)", "确认采购入库 118 L（采购入库单 GRN-2471）"),
    "LOT-GDC-0722": t("Accepted purchase receipts are pooled into inventory lot LOT-GDC-0722", "多笔合格采购入库汇入库存批次 LOT-GDC-0722"),
    "DSP-0722-04": t("A sales dispatch is created for the processor (DSP-0722-04)", "生成发往乳企的销售出库单（DSP-0722-04）"),
    "PAY-1042-JUL26 · KES 10,000": t("The farmer earns a confirmed milk payable of KES 10,000 (PAY-1042-JUL26)", "形成奶农已确认奶款：KES 10,000（应付款 PAY-1042-JUL26）"),
    "PAY-1042-JUL26": t("The farmer payable is ready for the next step (PAY-1042-JUL26)", "奶农应付款进入下一业务环节（PAY-1042-JUL26）"),
    "GRN-2471 → LOT-GDC-0722 → DSP-0722-04": t("The purchase receipt is traced through the inventory lot to the sales dispatch", "建立采购入库单、库存批次与销售出库单的追溯关系"),
    "OFR-92014 · up to 50% sample": t("LOOP makes an advance offer available, with a sample limit up to 50% (OFR-92014)", "LOOP 生成可申请的垫款方案，示例上限为奶款的 50%（OFR-92014）"),
    "OFR-92014 · KES 3,000": t("The farmer chooses a KES 3,000 advance and accepts the terms", "奶农选择申请 KES 3,000，并确认融资条款"),
    "ADV-5297 · KES 3,000": t("LOOP creates and disburses a KES 3,000 farmer advance (ADV-5297)", "LOOP 建立并发放 KES 3,000 奶农垫款（ADV-5297）"),
    "ADV-5297 · Gross KES 3,000": t("LOOP books a gross KES 3,000 advance (ADV-5297)", "LOOP 建立名义金额 KES 3,000 的垫款（ADV-5297）"),
    "ADV-5297 ↔ PAY-1042-JUL26": t("The advance is linked to the farmer payable for later check-off", "将垫款关联到奶农应付款，供后续结算代扣"),
    "CHK-5297 · KES 3,000": t("The cooperative reserves a KES 3,000 check-off from the farmer's milk payment", "合作社从奶农奶款中预留 KES 3,000 垫款代扣"),
    "RPY-5297 · ADV-5297": t("The repayment is matched to the original farmer advance", "将合作社还款匹配到原奶农垫款"),
    "KES 2,850 · sample": t("The farmer receives a sample net advance of KES 2,850", "奶农实际收到示例垫款净额 KES 2,850"),
    "KES 7,000 · sample": t("The farmer receives the sample residual milk payment of KES 7,000", "奶农收到示例剩余奶款 KES 7,000"),
  };

  return names[value] ?? value;
}

function getCanonicalSystemName(value: string, t: (english: string, chinese: string) => string) {
  const isOneOf = (...aliases: string[]) => aliases.includes(value);

  if (isOneOf(
    "Field Agent App", "现场人员 App",
    "KiliMax Field App / cooperative operations", "KiliMax 现场收奶 App / 合作社运营系统",
  )) return t("KiliMax Field App", "KiliMax 现场 App");

  if (isOneOf(
    "Batch genealogy ledger", "批次追溯台账", "Cooperative quality record", "合作社质检记录",
    "Cooperative settlement ledger", "合作社结算台账", "Cooperative payment workflow", "合作社付款流程",
    "Cooperative payout batch", "合作社付款批次", "Cooperative payout channel", "合作社支付渠道",
    "Dispatch record", "合作社发运记录", "KiliMax Cooperative Web", "KiliMax 合作社后台",
    "Operational / payable source of truth", "运营与应付款真相源",
    "Operational source of truth", "运营真相源", "Operational system", "合作社运营系统",
    "Settlement ledger", "结算台账",
  )) return t("KiliMax Cooperative Web", "KiliMax 合作社后台");

  if (isOneOf(
    "KiliMax Partner API adapter", "KiliMax 合作伙伴 API 适配层",
    "KiliMax / LOOP partner journey", "KiliMax / LOOP 合作伙伴流程",
  )) return t("KiliMax Integration Service", "KiliMax 集成服务");

  if (isOneOf(
    "LOOP APIs", "LOOP API", "LOOP credit / offer engine", "LOOP 授信与方案引擎",
    "LOOP facility ledger", "LOOP 融资台账", "LOOP fee ledger", "LOOP 费用台账",
    "LOOP financial source of truth", "LOOP 金融真相源", "LOOP loan ledger", "LOOP 贷款台账",
    "LOOP repayment ledger", "LOOP 还款台账",
  )) return t("LOOP Financial Platform", "LOOP 金融系统");

  if (isOneOf(
    "LOOP farmer channel", "LOOP 奶农渠道", "USSD / SMS / cooperative app", "USSD / 短信 / 合作社 App",
    "USSD / SMS confirmation", "USSD / 短信确认", "USSD / SMS notification", "USSD / 短信通知",
  )) return t("Cooperative Farmer Channel", "合作社奶农渠道");

  if (isOneOf(
    "Buyer commercial record", "乳企采购结算记录", "Buyer commercial system", "乳企采购系统",
    "Buyer intake system", "乳企入厂系统", "Buyer system / imported statement", "乳企系统 / 导入对账单",
  )) return t("Processor / Buyer System", "乳企 / 买方系统");

  if (isOneOf(
    "Approved payout channel", "获批支付渠道", "Bank payment reference", "银行支付流水",
    "Buyer / bank reference", "乳企 / 银行流水", "Buyer / banking evidence", "乳企 / 银行证据",
    "Buyer and bank references", "乳企与银行流水", "LOOP payment rail", "LOOP 支付通道",
  )) return t("Bank / Payment Network", "银行 / 支付网络");

  if (isOneOf(
    "Controlled account", "受控账户", "Cooperative bank / ledger", "合作社银行 / 台账",
    "Settlement / repayment ledger", "结算 / 还款台账",
  )) return t("Controlled Settlement Service", "受控结算服务");

  if (isOneOf("Shared reconciliation view", "共享对账视图", "双方共享对账视图")) {
    return t("KiliMax–LOOP Reconciliation", "KiliMax–LOOP 对账服务");
  }

  if (isOneOf("No system event yet", "尚未产生系统事件")) return t("Not recorded yet", "尚未进入系统");

  return value;
}

function getFlowDestination(flowType: FlowType, stepId: string) {
  const destinations: Record<string, string> = {
    "goods:G02": "/field?run=RUN-N-0722-AM&collection=COL-2471",
    "goods:G03": "/field?view=transport&run=RUN-N-0722-AM",
    "goods:G04": "/coop/intake?trip=RUN-N-0722-AM",
    "goods:G05": "/coop/collections/review?collection=COL-2471&stage=reweigh",
    "goods:G06": "/coop/collections/review?collection=COL-2471&stage=quality",
    "goods:G07": "/coop/collections/review?collection=COL-2471&stage=receipt",
    "goods:G08": "/coop/inventory-dispatch?lot=LOT-GDC-0722",
    "goods:G09": "/coop/inventory-dispatch?dispatch=DSP-0722-04",
    "goods:G11": "/coop/receivables?receivable=AR-GDC-0722",
    "information:I01": "/coop/farmers?farmer=farmer-1234",
    "information:I02": "/coop/onboarding?farmer=farmer-1234",
    "information:I03": "/farmer/ussd?flow=onboarding&farmer=farmer-1234",
    "information:I05": "/coop/integration?event=QRY-0182",
    "information:I07": "/coop/routes",
    "information:I08": "/coop/routes",
    "information:I09": "/field?run=RUN-E-0722-PM",
    "information:I10": "/field?run=RUN-E-0722-PM",
    "information:I11": "/field?view=transport&run=RUN-N-0722-AM",
    "information:I12": "/coop/intake?trip=RUN-N-0722-AM",
    "information:I13": "/coop/collections/review?collection=COL-2471&stage=receipt",
    "information:I14": "/coop/payables?payable=PAY-1042-JUL26",
    "information:I15": "/coop/integration?event=PAY-1042-JUL26",
    "information:I18": "/coop/advances?view=offers&offer=OFR-92014",
    "information:I19": "/coop/advances?view=offers&offer=OFR-92014",
    "information:I20": "/farmer/ussd?farmer=farmer-1042",
    "information:I21": "/coop/advances?view=applications&application=APP-5297",
    "information:I23": "/coop/advances?view=advances&advance=ADV-5297",
    "information:I24": "/coop/payables?payable=PAY-1042-JUL26",
    "information:I25": "/coop/reconciliation?repayment=RPY-5297",
    "money:M04": "/farmer/ussd?farmer=farmer-1042",
    "money:M06": "/coop/payables?view=batches&payable=PAY-1042-JUL26",
  };
  return destinations[`${flowType}:${stepId}`];
}

function isExternalSystem(step: FlowStep, systemName: string) {
  const value = `${step.system} ${systemName}`;
  return /LOOP|Processor|Buyer|Bank|Payment|Controlled|bank|payment|乳企|买方|银行|支付|受控/.test(value);
}

function FlowNode({
  step,
  kind = "business",
  flowType,
}: {
  step: FlowStep;
  kind?: "business" | "information";
  flowType: FlowType;
}) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const Icon = step.icon;
  const recordName = getReadableRecordName(step.object, t);
  const systemName = getCanonicalSystemName(step.system, t);
  const destination = getFlowDestination(flowType, step.id);
  const external = !destination && isExternalSystem(step, systemName);
  return (
    <article className={`spec-node spec-node--${step.tone ?? "default"}`}>
      <header>
        <span>{step.id}</span>
      </header>
      <div className="spec-node__actor"><Icon size={18} /><small>{step.actor}</small></div>
      <h3>{step.action}</h3>
      <dl>
        <div><dt>{kind === "information" ? t("Data or message", "本步数据") : t("What this step produces", "这一步形成")}</dt><dd>{recordName}</dd></div>
        <div><dt>{kind === "information" ? t("Data status", "数据状态") : t("State change", "状态变化")}</dt><dd>{step.state}</dd></div>
        <div className="spec-node__system"><dt>{kind === "information" ? t("Responsible system", "负责系统") : t("System used", "使用系统")}</dt><dd>
          {destination ? (
            <button type="button" className="spec-system-link" onClick={() => navigate(destination)}>
              <span>{systemName}</span>
              <small>{t("Open record", "打开对应记录")}</small>
              <ArrowSquareOut size={16} />
            </button>
          ) : (
            <span className={`spec-system-boundary${external ? " spec-system-boundary--external" : ""}`}>
              <span>{systemName}</span>
              {external && <small>{t("External system · boundary only", "外部系统 · 仅展示边界")}</small>}
            </span>
          )}
        </dd></div>
        <div><dt>{kind === "information" ? t("Fields recorded / shared", "记录 / 传输字段") : t("Evidence record", "证据记录")}</dt><dd>{step.evidence ?? t(`${systemName} must retain ${recordName}, the resulting status, operator and timestamp.`, `${systemName}必须留存：${recordName}、状态结果、操作人和时间。`)}</dd></div>
        <div className="spec-node__control"><dt>{kind === "information" ? t("Validation rule", "校验规则") : t("Control point", "控制点")}</dt><dd>{step.control}</dd></div>
      </dl>
    </article>
  );
}

function FlowDiagram({
  lanes,
  kind = "business",
  flowType,
}: {
  lanes: FlowLane[];
  kind?: "business" | "information";
  flowType: FlowType;
}) {
  return (
    <div className="spec-diagram">
      {lanes.map((lane) => (
        <section className="spec-lane" key={lane.title}>
          <header className="spec-lane__label">
            <strong>{lane.title}</strong>
            <span>{lane.owner}</span>
          </header>
          <div className="spec-lane__track">
            {lane.steps.map((step, index) => (
              <div className="spec-node-wrap" key={step.id}>
                <FlowNode step={step} kind={kind} flowType={flowType} />
                {index < lane.steps.length - 1 && (
                  <div className="spec-connector" aria-hidden="true">
                    <span />
                    <ArrowRight size={18} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function RejectionBranch() {
  const { t } = useLanguage();

  return (
    <aside className="rejection-branch" aria-label={t("Quality rejection branches", "质检拒收分支")}>
      <header className="rejection-branch__label">
        <span>{t("Quality exceptions", "质检异常")}</span>
        <strong>{t("Two rejection checkpoints", "两个拒收节点")}</strong>
        <p>{t("Only the key document and responsibility differences are shown here.", "这里只补充关键单据和责任差异。")}</p>
      </header>

      <div className="rejection-branch__diagram">
        <article className="quality-exception-summary quality-exception-summary--cooperative">
          <header>
            <WarningCircle size={17} weight="fill" />
            <span>{t("G06 · Cooperative intake", "G06 · 合作社入站质检")}</span>
          </header>
          <strong>{t("Rejected before purchase receipt", "入库前拒收，可追溯到具体奶农")}</strong>
          <p>{t("REJ-2471 links COL-2471 and RUN-N-0722-AM → return on the same collection run, create a later return task, or quarantine/dispose. No GRN, farmer payable or advance is created.", "REJ-2471 关联 COL-2471 与每日收奶任务 RUN-N-0722-AM → 随原任务退回、另建退奶任务或隔离处置；不生成采购入库、奶农应付款和垫款资格。")}</p>
        </article>

        <article className="quality-exception-summary quality-exception-summary--processor">
          <header>
            <WarningCircle size={17} weight="fill" />
            <span>{t("G10 · Processor intake", "G10 · 乳企入厂质检")}</span>
          </header>
          <strong>{t("Rejected after pooling and sales dispatch", "发运后拒收，实物已是合作社汇总批次")}</strong>
          <p>{t("BREJ-0722-04 links DSP-0722-04 and LOT-GDC-0722 → return/quarantine the lot and hold or adjust the cooperative receivable. Do not return it to one farmer or automatically reverse farmer payables.", "BREJ-0722-04 关联 DSP-0722-04 与 LOT-GDC-0722 → 整批退回/隔离，并暂停或调减合作社对乳企应收；不能直接退给某个奶农，也不能自动冲销奶农应付款。")}</p>
        </article>
      </div>
    </aside>
  );
}

function FlowSection({
  number,
  title,
  description,
  badge,
  tone = "confirmed",
  lanes,
  showRejectionBranch = false,
  kind = "business",
  flowType,
}: {
  number: string;
  title: string;
  description: string;
  badge: string;
  tone?: ProductBadgeTone;
  lanes: FlowLane[];
  showRejectionBranch?: boolean;
  kind?: "business" | "information";
  flowType: FlowType;
}) {
  return (
    <section className="flow-spec">
      <header className="flow-spec__header">
        <span>{number}</span>
        <div><h2>{title}</h2><p>{description}</p></div>
        <ProductBadge tone={tone}>{badge}</ProductBadge>
      </header>
      <FlowDiagram lanes={lanes} kind={kind} flowType={flowType} />
      {showRejectionBranch && <RejectionBranch />}
    </section>
  );
}

export function ThreeFlowsPage() {
  const { t, language, setLanguage } = useLanguage();
  const navigate = useNavigate();
  const scenario: Scenario = "advance";
  const [activeFlow, setActiveFlow] = useState<FlowType>("goods");

  const commonGoods: FlowLane[] = [
    {
      title: t("Farmer-level collection", "奶农级收集"),
      owner: t("Farmer → field team → cooperative", "奶农 → 现场团队 → 合作社"),
      steps: [
        { id: "G01", icon: User, actor: t("Farmer", "奶农"), action: t("Presents fresh milk for collection", "交付当日产出的鲜奶"), object: t("Farmer milk delivery", "奶农交奶"), state: t("Ready for collection", "待收集"), system: t("No system event yet", "尚未产生系统事件"), evidence: t("Farmer number, cooperative membership status, delivery date and collection window.", "奶农编号、合作社成员状态、交奶日期和收奶时段。"), control: t("Only a registered farmer within an open collection window may start a delivery.", "仅已登记奶农可在有效收奶时段发起交奶。") },
        { id: "G02", icon: DeviceMobile, actor: t("Field collection agent", "现场收奶员"), action: t("Measures and records draft quantity under the assigned daily run", "在已接收的每日任务下现场计量并记录草稿数量"), object: "COL-2471 · 120 L", state: t("Run collecting → Milk collected", "任务收奶中 → 该笔已收集"), system: t("Field Agent App", "现场人员 App"), evidence: t("Run ID, collection ID, farmer ID, draft quantity 120 L, agent, time and farmer acknowledgement.", "任务编号、收奶编号、奶农编号、现场草稿数量 120 L、收奶员、时间和奶农确认。"), control: t("The field agent must first accept and start the assigned run. Every collection inherits its run, route, agent and shift; draft data cannot support financing.", "现场人员必须先接收并开始已分配任务；每笔收奶单继承任务、路线、人员和班次，草稿数据不得用于融资。") },
        { id: "G03", icon: Truck, actor: t("Collection and transport staff", "收奶及运输人员"), action: t("Closes collection, loads the linked containers and returns to the cooperative", "完成收奶，将任务下的奶桶装车并返程"), object: "RUN-N-0722-AM", state: t("Collection completed → In transit", "收奶完成 → 返程运输中"), system: t("KiliMax Field App / cooperative operations", "KiliMax 现场收奶 App / 合作社运营系统"), evidence: t("Daily run ID, included collection records, container count, route, operator, departure time and cooperative handover time; when staff differ, both handover parties are recorded.", "每日任务编号、包含的收奶单、奶桶数量、路线、操作人员、返程时间和合作社交接时间；由不同人员运输时，同时记录交出人与接收人。"), control: t("The same daily run continues into transport; no unrelated trip is created by default. The collector may transport directly, or record a digital handover when another person takes over.", "每日收奶任务直接进入运输阶段，默认不另建无关联的运输单；收奶员可直接运输，由其他人员接手时则记录数字交接。") },
        { id: "G04", icon: Buildings, actor: t("Cooperative intake", "合作社收奶中心"), action: t("Confirms the daily run arrival and sends linked collections to verification", "确认每日任务到站，并将关联收奶单送入复称队列"), object: t("Collection run arrived; linked collections await verification", "每日收奶任务已到站；关联收奶单进入待复称队列"), state: t("In transit → Arrived / pending verification", "运输中 → 已到站 / 待复称"), system: t("Operational system", "合作社运营系统"), evidence: t("Run ID, linked collection list, arrived container count, arrival time, handover parties and any missing or damaged-container exception.", "任务编号、关联收奶单清单、实际到站奶桶数、到站时间、交接人员，以及缺失或破损异常。"), control: t("This step confirms physical arrival only: missing or damaged containers are recorded as exceptions; quantity is not changed and financing is not approved here.", "本步骤只确认实物到站：缺失或破损奶桶登记为异常；此处不修改奶量，也不批准融资。") },
      ],
    },
    {
      title: t("Verification and pooling", "复核、质检与汇总"),
      owner: t("Cooperative operational control", "合作社运营控制"),
      steps: [
        { id: "G05", icon: Drop, actor: t("Cooperative verifier", "合作社复核员"), action: t("Reweighs the delivered milk", "对入站牛奶进行复称"), object: "COL-2471 · 118 L", state: t("Received → Quantity verified", "已入站 → 数量已复核"), system: t("KiliMax Cooperative Web", "KiliMax 合作社后台"), evidence: t("Draft quantity 120 L, verified quantity 118 L, variance -2 L, variance reason, verifier and verification time.", "现场数量 120 L、复称数量 118 L、差异 -2 L、差异原因、复核人和复核时间。"), control: t("The original and verified quantities must both be retained; any variance requires a reason before verification is completed.", "现场数量和复称数量必须同时保留；存在差异时填写原因后才能完成数量复核。") },
        { id: "G06", icon: ShieldCheck, actor: t("Quality officer", "质检人员"), action: t("Tests and accepts or rejects milk", "质检并判定接收或拒收"), object: t("Quality test result", "质量检测结果"), state: t("Quantity verified → Quality passed / rejected", "数量已复核 → 质检合格 / 拒收"), system: t("Cooperative quality record", "合作社质检记录"), evidence: t("Test items and results, pass or rejection decision, rejection reason, inspector and test time.", "质检项目与结果、合格或拒收结论、拒收原因、质检人员和检测时间。"), control: t("Passed milk proceeds to purchase receipt. Rejected milk creates a rejection or quarantine record and creates neither inventory nor farmer payable; a purchase return applies only after receipt posting.", "合格牛奶进入采购入库；不合格牛奶生成拒收或隔离处置记录，不入库存、不形成奶农应付款；只有入库后退回才生成采购退货单。") },
        { id: "G07", icon: CheckCircle, actor: t("Cooperative verifier", "合作社复核员"), action: t("Posts the final farmer purchase receipt", "确认奶农采购入库"), object: "GRN-2471 · 118 L", state: t("Accepted → Purchase receipt posted", "已验收 → 采购已入库"), system: t("Operational source of truth", "运营真相源"), evidence: t("Source collection COL-2471, final accepted quantity 118 L, quality result, purchase price, posting user and time.", "源收奶单 COL-2471、最终接收数量 118 L、质检结果、采购单价、入库人和入库时间。"), control: t("Only milk with approved quantity and quality may be posted; the purchase receipt locks the quantity used for farmer payable and financing.", "仅数量和质量审核通过的牛奶可采购入库；入库单锁定奶农应付款和融资使用的最终数量。") },
        { id: "G08", icon: Database, actor: t("Cooperative batch operator", "合作社批次员"), action: t("Pools accepted purchase receipts into an inventory lot", "将多笔合格入库汇入库存批次"), object: "LOT-GDC-0722", state: t("Purchase receipts → Inventory lot", "采购入库 → 库存批次"), system: t("Batch genealogy ledger", "批次追溯台账"), evidence: t("Inventory lot ID, source purchase receipts, tank or storage location, pooled quantity, batch time and operator.", "库存批次编号、来源采购入库单、储奶罐或存放位置、汇总数量、成批时间和操作人。"), control: t("Only posted purchase receipts may enter the lot; the lot quantity must equal its source receipts and remain traceable to each farmer.", "仅已入库牛奶可汇入库存批次；批次数量必须等于来源入库单合计，并可追溯到每位奶农。") },
      ],
    },
    {
      title: t("Processor fulfilment", "乳企履约"),
      owner: t("Cooperative → contracted processor / buyer", "合作社 → 签约乳企 / 买方"),
      steps: [
        { id: "G09", icon: Truck, actor: t("Cooperative dispatch", "合作社发运"), action: t("Creates a sales dispatch and ships milk to the processor", "生成销售出库单并向乳企发货"), object: "DSP-0722-04", state: t("Inventory available → Dispatched", "库存可用 → 销售已出库"), system: t("Dispatch record", "合作社发运记录"), evidence: t("Sales dispatch ID, source inventory lot, tanker, seal, dispatch quantity, buyer, driver and departure time.", "销售出库单、来源库存批次、罐车、封签、出库数量、乳企、运输人员和发车时间。"), control: t("The source lot, tanker, seal and dispatch quantity must match before the sales dispatch can be posted.", "来源库存批次、罐车、封签和出库数量核对一致后，销售出库单才能生效。") },
        { id: "G10", icon: Factory, actor: t("Contracted processor / buyer", "签约乳企 / 买方"), action: t("Receives and tests the dispatched milk", "接收并检测合作社发出的牛奶"), object: t("Buyer receipt for DSP-0722-04 from lot LOT-GDC-0722", "乳企接收销售出库单 DSP-0722-04（来源批次 LOT-GDC-0722）"), state: t("Dispatched → Buyer received", "销售已出库 → 乳企已收货"), system: t("Buyer intake system", "乳企入厂系统"), evidence: t("Sales dispatch ID, buyer receipt quantity, buyer quality result, receiving time and buyer reference.", "销售出库单、乳企实收数量、乳企质检结果、收货时间和乳企收货编号。"), control: t("The buyer must record received quantity and quality against the sales dispatch before accepting the milk.", "乳企必须针对销售出库单记录实收数量和质量结果，才能确认收货。") },
        { id: "G11", icon: Receipt, actor: t("Cooperative finance", "合作社财务"), action: t("Creates the receivable from the processor settlement", "根据乳企验收结果形成应收款"), object: t("Cooperative receivable from processor", "合作社对乳企应收款"), state: t("Buyer received → Receivable open", "乳企已收货 → 应收款已建立"), system: t("Operational system", "合作社运营系统"), evidence: t("Buyer acceptance, settled quantity, contracted price, deductions, receivable amount and settlement date.", "乳企验收结果、结算数量、合同价格、扣款、应收金额和结算日期。"), control: t("Only buyer-accepted milk under the contracted terms may create the cooperative receivable.", "仅乳企按合同验收通过的牛奶，才能形成合作社对乳企应收款。") },
      ],
    },
  ];

  const operationalInformationLane: FlowLane = {
    title: t("1 · Daily work is planned, executed and accepted", "1 · 每日任务计划、执行与验收"),
    owner: t("KiliMax Cooperative Web ↔ KiliMax Field App", "KiliMax 合作社后台 ↔ KiliMax 现场 App"),
    steps: [
      { id: "I01", icon: Path, actor: t("KiliMax Cooperative Web", "KiliMax 合作社后台"), action: t("Generates a daily collection run from route master data", "根据路线基础资料生成每日收奶任务"), object: t("Route EAST → run RUN-E-0722-PM", "东线路线 → 任务 RUN-E-0722-PM"), state: t("Route configured → Run draft", "路线已配置 → 任务草稿"), system: t("Operational system", "合作社运营系统"), evidence: t("Run ID, date, shift, source route, planned farmers, planned litres and generation method.", "任务编号、日期、班次、来源路线、计划奶农、计划奶量和生成方式。"), control: t("A run may be generated automatically from an active schedule or created manually. No milk record exists at this stage.", "任务可按有效计划自动生成，也可由管理员手动创建；此时尚未产生任何收奶单。") },
      { id: "I02", icon: Users, actor: t("Cooperative dispatcher", "合作社调度员"), action: t("Reviews, assigns and publishes the collection run", "确认计划、分配人员并发布任务"), object: t("RUN-E-0722-PM assigned to Samuel Karanja", "任务 RUN-E-0722-PM 分配给 Samuel Karanja"), state: t("Run draft → Assigned", "任务草稿 → 已分配"), system: t("KiliMax Cooperative Web", "KiliMax 合作社后台"), evidence: t("Assigned agent, planned farmer list, shift, planned volume, publisher and publish time.", "指定现场人员、计划奶农清单、班次、计划奶量、发布人和发布时间。"), control: t("Only an authorized cooperative dispatcher may publish. The same agent cannot be assigned to overlapping runs.", "仅授权合作社调度员可发布任务；同一人员不得被分配到时间冲突的任务。") },
      { id: "I03", icon: DeviceMobile, actor: t("KiliMax Field App", "KiliMax 现场 App"), action: t("Receives the assignment and records agent acceptance", "接收任务并记录现场人员确认"), object: t("RUN-E-0722-PM · assigned work", "任务 RUN-E-0722-PM · 待执行工作"), state: t("Assigned → Accepted", "已分配 → 已接收"), system: t("Field Agent App", "现场人员 App"), evidence: t("Run ID, assigned agent, device, acceptance time and sync status.", "任务编号、指定人员、设备、接收时间和同步状态。"), control: t("Only the assigned active agent may accept the run. Rejection or timeout returns it to cooperative dispatch for reassignment.", "仅指定且有效的现场人员可接收任务；拒绝或超时则返回合作社调度重新分配。") },
      { id: "I04", icon: DeviceMobile, actor: t("KiliMax Field App", "KiliMax 现场 App"), action: t("Starts the run and creates linked field collection drafts", "开始任务并逐笔创建关联现场收奶草稿"), object: t("RUN-E-0722-PM → collection COL-2471 · draft 120 L", "任务 RUN-E-0722-PM → 收奶单 COL-2471 · 现场草稿 120 L"), state: t("Accepted → Collecting", "已接收 → 收奶中"), system: t("Field Agent App", "现场人员 App"), evidence: t("Run ID, farmer ID, draft quantity, collector, collection time, location and farmer acknowledgement.", "任务编号、奶农编号、现场数量、收奶员、收奶时间、位置和奶农确认。"), control: t("The run must be accepted and started before a collection can be submitted. Every draft inherits the run, route, agent and shift.", "任务必须已接收并开始后才能提交收奶单；每笔草稿必须继承任务、路线、人员和班次。") },
      { id: "I05", icon: Truck, actor: t("KiliMax Field App", "KiliMax 现场 App"), action: t("Closes field collection and records return transport", "结束现场收奶并记录返程运输"), object: t("RUN-E-0722-PM · records, containers and departure", "任务 RUN-E-0722-PM · 收奶单、奶桶与返程时间"), state: t("Collecting → Collection completed → In transit", "收奶中 → 收奶完成 → 运输中"), system: t("KiliMax Field App / cooperative operations", "KiliMax 现场 App / 合作社运营系统"), evidence: t("Visited and skipped farmers, collection IDs, total litres, container count, departure time and handover parties when applicable.", "已走访与跳过奶农、收奶单、总奶量、奶桶数、返程时间，以及需要时的交接双方。"), control: t("Skipped farmers require a reason. The run cannot depart until field records are synced or explicitly queued for controlled offline sync.", "跳过奶农必须填写原因；现场记录完成同步或明确进入受控离线补传队列后，任务才能返程。") },
      { id: "I06", icon: Buildings, actor: t("Cooperative intake", "合作社收奶中心"), action: t("Confirms run arrival and releases linked records to acceptance", "确认任务到站并将关联收奶单送入验收"), object: t("RUN-E-0722-PM arrived with linked collections", "任务 RUN-E-0722-PM 携关联收奶单到站"), state: t("In transit → Arrived / pending acceptance", "运输中 → 已到站 / 待验收"), system: t("KiliMax Cooperative Web", "KiliMax 合作社后台"), evidence: t("Run ID, linked collection list, actual containers, arrival time, receiver and transport exceptions.", "任务编号、关联收奶单、实际奶桶数、到站时间、接收人和运输异常。"), control: t("Arrival confirms physical handover only. Quantity and quality remain pending until cooperative acceptance.", "到站仅确认实物交接；数量与质量仍需合作社后续验收。") },
      { id: "I07", icon: ShieldCheck, actor: t("KiliMax Cooperative Web", "KiliMax 合作社后台"), action: t("Verifies quantity and quality, then posts purchase receipt", "完成复称与质检，确认采购入库"), object: t("COL-2471 → purchase receipt GRN-2471 · accepted 118 L", "收奶单 COL-2471 → 采购入库单 GRN-2471 · 验收 118 L"), state: t("Field evidence → Purchase receipt posted", "现场证据 → 采购入库已生效"), system: t("Operational system", "合作社运营系统"), evidence: t("Run and collection IDs, original quantity, verified quantity, quality result, accepted quantity, price, verifier and posting time.", "任务与收奶单编号、现场数量、复称数量、质检结果、验收数量、采购单价、复核人和入库时间。"), control: t("Only an authorized verifier may post the receipt. Original, verified and accepted quantities remain linked.", "仅授权复核员可确认入库；现场数量、复称数量和最终验收数量分别保留并保持关联。") },
      { id: "I08", icon: Receipt, actor: t("KiliMax Cooperative Web", "KiliMax 合作社后台"), action: t("Recognizes the farmer payable when purchase receipt is posted", "采购入库生效时确认奶农应付款"), object: t("GRN-2471 → farmer payable PAY-1042 · KES 10,000", "采购入库单 GRN-2471 → 奶农应付款 PAY-1042 · KES 10,000"), state: t("Purchase receipt posted → Farmer payable open", "采购入库已生效 → 奶农应付款已建立"), system: t("Operational / payable source of truth", "运营与应付款真相源"), evidence: t("Farmer ID, run ID, purchase receipt ID, accepted quantity, approved price, deductions, payable amount and due cycle.", "奶农编号、任务编号、采购入库单、验收数量、采购单价、扣款项、应付金额和付款周期。"), control: t("The farmer payable is created at cooperative purchase receipt—not after processor acceptance.", "奶农应付款在合作社采购入库时形成，不等待乳企验收。") },
    ],
  };

  const normalInformation: FlowLane[] = [
    operationalInformationLane,
    {
      title: t("2 · Processor settlement records", "2 · 乳企结算数据形成"),
      owner: t("KiliMax Cooperative Web ↔ Processor / Buyer System", "KiliMax 合作社后台 ↔ 乳企 / 买方系统"),
      steps: [
        { id: "I04", icon: Truck, actor: t("KiliMax Cooperative Web", "KiliMax 合作社后台"), action: t("Links purchase receipts to lot and processor dispatch", "建立入库、批次和乳企发货的追溯关系"), object: "GRN-2471 → LOT-GDC-0722 → DSP-0722-04", state: t("Inventory lot → Dispatched", "库存批次 → 已向乳企发运"), system: t("Operational system", "合作社运营系统"), evidence: t("Purchase receipt IDs, inventory lot, sales dispatch, quantity, processor and dispatch time.", "采购入库单、库存批次、销售出库单、发货数量、乳企和发车时间。"), control: t("Every processor dispatch must trace back to its pooled purchase receipts.", "每笔乳企发货必须能够反查到组成该批次的采购入库单。") },
        { id: "I05", icon: Factory, actor: t("Processor / Buyer System", "乳企 / 买方系统"), action: t("Returns receipt, quality and settlement result", "回传乳企实收、质检与结算结果"), object: t("Processor receipt linked to DSP-0722-04", "乳企收货结果关联销售出库单 DSP-0722-04"), state: t("Dispatched → Buyer accepted / exception", "已发运 → 乳企验收 / 异常"), system: t("Buyer system / imported statement", "乳企系统 / 导入对账单"), evidence: t("Buyer receipt ID, received quantity, quality result, price, deductions and settlement date.", "乳企收货编号、实收数量、质检结果、结算单价、扣款和结算日期。"), control: t("The result must reference the original sales dispatch; unmatched data enters the exception queue.", "乳企结果必须关联原销售出库单；无法匹配的数据进入异常队列。") },
        { id: "I06", icon: Receipt, actor: t("KiliMax Cooperative Web", "KiliMax 合作社后台"), action: t("Creates and reconciles the cooperative receivable", "形成并核销合作社对乳企应收款"), object: t("Processor receivable and buyer payment reference", "合作社对乳企应收款及乳企付款流水"), state: t("Receivable open → Reconciled", "应收款已建立 → 已对账"), system: t("Cooperative settlement ledger", "合作社结算台账"), evidence: t("Processor receivable, settlement statement, bank payment reference, amount and difference result.", "合作社应收款、乳企结算单、银行流水、到账金额和差异结果。"), control: t("The processor receivable and farmer payable are separate ledgers; a processor dispute must not automatically erase an accepted farmer payable.", "合作社对乳企应收款与奶农应付款是两套账；乳企争议不得自动冲销已确认的奶农应付款。") },
      ],
    },
  ];

  const onboardingInvitationLane: FlowLane = {
    title: t("1A · Cooperative prepares the roster and sends the invitation", "1A · 合作社准备名单并发出邀请"),
    owner: t("KiliMax Cooperative Web → farmer mobile", "KiliMax 合作社后台 → 奶农手机"),
    steps: [
      { id: "I01", icon: User, actor: t("KiliMax Cooperative Web", "KiliMax 合作社后台"), action: t("Imports the cooperative's existing farmer roster", "导入合作社现有奶农名单"), object: t("Existing roster → KiliMax farmer FMR-0182 and cooperative membership", "现有奶农名单 → KiliMax 奶农 FMR-0182 与合作社成员关系"), state: t("Existing cooperative record → KiliMax farmer active", "合作社已有记录 → KiliMax 奶农已启用"), system: t("Operational system", "合作社运营系统"), evidence: t("Original farmer number, cooperative ID, name, mobile number, payment details, membership status and import-batch reference.", "合作社原奶农编号、合作社编号、姓名、手机号、收款信息、成员状态和导入批次编号。"), control: t("Initial rollout supports a validated bulk-import template and deduplicates by cooperative plus original farmer number. Only genuinely new farmers are created individually.", "首次上线支持经过校验的批量导入模板，并按合作社和原奶农编号防重；只有真正新增的奶农才逐个建档。") },
      { id: "I02", icon: DeviceMobile, actor: t("KiliMax Cooperative Web", "KiliMax 合作社后台"), action: t("Invites selected farmers to activate the embedded LOOP financial service", "邀请选定奶农开通内嵌的 LOOP 金融服务"), object: t("Invitation INV-0182 · cooperative USSD code / App entry", "邀请 INV-0182 · 合作社 USSD 短码 / App 入口"), state: t("KiliMax farmer active → Invitation sent", "KiliMax 奶农已启用 → 邀请已发送"), system: t("KiliMax Cooperative Web / notification service", "KiliMax 合作社后台 / 通知服务"), evidence: t("KiliMax farmer ID, mobile number, invitation ID, cooperative channel instructions, sent time and delivery status.", "KiliMax 奶农编号、手机号、邀请编号、合作社渠道说明、发送时间和送达状态。"), control: t("Only an active cooperative farmer with a valid mobile number may be invited. The invitation opens the cooperative farmer channel; LOOP terms still require the farmer's own consent.", "仅合作社成员状态有效且手机号完整的奶农可被邀请；邀请进入合作社奶农渠道，LOOP 条款仍须奶农本人授权。") },
    ],
  };

  const onboardingKycLane: FlowLane = {
    title: t("1B · Farmer authorizes data access; LOOP completes KYC", "1B · 奶农本人授权，LOOP 完成 KYC"),
    owner: t("Cooperative Farmer Channel → KiliMax Integration Service ↔ LOOP Financial Platform", "合作社奶农渠道 → KiliMax 集成服务 ↔ LOOP 金融系统"),
    steps: [
      { id: "I03", icon: DeviceMobile, actor: t("Cooperative Farmer Channel", "合作社奶农渠道"), action: t("Farmer activates the embedded LOOP service and authorizes profile sharing", "奶农开通内嵌 LOOP 服务并授权共享资料"), object: t("Consent CST-0182 · cooperative code + farmer number + verified mobile", "授权 CST-0182 · 合作社编码 + 奶农编号 + 验证手机号"), state: t("Invitation sent → Farmer authorized", "邀请已发送 → 奶农已授权"), system: t("KiliMax USSD service / optional cooperative App", "KiliMax USSD 服务 / 可选合作社 App"), evidence: t("Cooperative code, farmer number, verified mobile or OTP, LOOP consent text, channel and consent time.", "合作社编码、奶农编号、已验证手机号或 OTP、LOOP 授权文本、渠道和授权时间。"), control: t("The farmer must personally accept the LOOP authorization. Cooperative staff may assist but cannot accept financial terms for the farmer.", "必须由奶农本人接受 LOOP 授权；合作社人员可以协助，但不能代替奶农接受金融条款。"), tone: "loop" },
      { id: "I04", icon: IdentificationCard, actor: t("LOOP Financial Platform", "LOOP 金融系统"), action: t("Uses the consent to request the farmer profile from KiliMax", "凭奶农授权向 KiliMax 查询奶农资料"), object: t("Profile query QRY-0182 · consent CST-0182", "资料查询 QRY-0182 · 授权 CST-0182"), state: t("Farmer authorized → Profile requested", "奶农已授权 → 已发起资料查询"), system: t("LOOP Financial Platform", "LOOP 金融系统"), evidence: t("Consent ID, cooperative ID, farmer number, verified mobile, requested data fields and request time.", "授权编号、合作社编号、奶农编号、已验证手机号、申请字段和请求时间。"), control: t("LOOP may query KiliMax only with a valid consent ID and may request only the fields covered by that consent.", "LOOP 只能凭有效授权编号调用 KiliMax，且只能查询授权范围内的字段。"), tone: "loop" },
      { id: "I05", icon: Database, actor: t("KiliMax Integration Service", "KiliMax 集成服务"), action: t("Validates consent and returns the authorized farmer profile", "校验授权并返回允许共享的奶农资料"), object: t("Farmer profile FMR-0182 → LOOP", "奶农资料 FMR-0182 → LOOP"), state: t("Profile requested → Profile returned / rejected", "已查询资料 → 已返回 / 已拒绝"), system: t("KiliMax Partner API", "KiliMax 合作伙伴 API"), evidence: t("KiliMax farmer ID, cooperative membership, name, mobile, payment reference, consent ID, source timestamp and response status.", "KiliMax 奶农编号、合作社成员关系、姓名、手机号、收款信息、授权编号、数据时间和返回状态。"), control: t("The consent, cooperative and farmer must match and remain active. KiliMax returns only the approved fields and records the disclosure log.", "授权、合作社和奶农必须匹配且状态有效；KiliMax 仅返回允许共享的字段，并留存数据披露日志。") },
      { id: "I06", icon: IdentificationCard, actor: t("LOOP Financial Platform", "LOOP 金融系统"), action: t("Creates or matches the LOOP customer, completes KYC and returns status", "创建或匹配 LOOP 客户，完成 KYC 并回传结果"), object: t("FMR-0182 ↔ LOOP customer LPC-8841 · KYC result", "奶农 FMR-0182 ↔ LOOP 客户 LPC-8841 · KYC 结果"), state: t("Profile received → Linked / pending / rejected", "已收到资料 → 已关联 / 待补充 / 已拒绝"), system: t("LOOP Financial Platform + KiliMax callback", "LOOP 金融系统 + KiliMax 回调"), evidence: t("LOOP customer ID, KiliMax farmer ID, KYC status, reason or missing-document code, decision time and callback status.", "LOOP 客户编号、KiliMax 奶农编号、KYC 状态、原因或待补资料码、决策时间和回调状态。"), control: t("LOOP owns identity verification and the KYC decision. KiliMax stores the returned mapping and status; missing documents may enter assisted remediation, but cooperative staff cannot approve KYC.", "身份核验和 KYC 结论以 LOOP 为准；KiliMax 保存回传的客户映射和状态。待补资料可进入协助补件流程，但合作社人员不能审批 KYC。"), tone: "loop" },
    ],
  };

  const advanceOperationalInformationLane: FlowLane = {
    ...operationalInformationLane,
    title: t("2 · Daily collection becomes farmer payable", "2 · 日常收奶形成奶农应付款"),
    owner: t("KiliMax Field App → KiliMax Cooperative Web", "KiliMax 现场 App → KiliMax 合作社后台"),
      steps: operationalInformationLane.steps.map((step, index) => ({ ...step, id: `I${String(index + 7).padStart(2, "0")}` })),
  };

  const advanceInformation: FlowLane[] = [
    onboardingInvitationLane,
    onboardingKycLane,
    advanceOperationalInformationLane,
    {
      title: t("3A · LOOP decides and returns the offer summary", "3A · LOOP 完成资格判断并回传 Offer 摘要"),
      owner: t("KiliMax Integration Service → LOOP Financial Platform", "KiliMax 集成服务 → LOOP 金融系统"),
      steps: [
        { id: "I15", icon: Database, actor: t("KiliMax Integration Service", "KiliMax 集成服务"), action: t("Sends the confirmed payable as financing basis", "发送已确认应付款作为融资依据"), object: t("Finance-ready payable PAY-1042 · KES 10,000", "可融资应付款 PAY-1042 · KES 10,000"), state: t("Payable open → Sent to LOOP", "应付款已建立 → 已发送 LOOP"), system: t("KiliMax Partner API adapter", "KiliMax 合作伙伴 API 适配层"), evidence: t("Cooperative ID, KiliMax farmer ID, LOOP customer ID, payable ID, confirmed amount, available amount and confirmation time.", "合作社编号、KiliMax 奶农编号、LOOP 客户编号、应付款编号、确认金额、可用金额和确认时间。"), control: t("Only confirmed, unpaid and not-yet-financed payables linked to a LOOP customer may be sent. The payable ID prevents duplicate financing.", "仅已确认、未支付、未融资且已关联 LOOP 客户的应付款可发送；应付款编号用于防止重复融资。") },
        { id: "I16", icon: IdentificationCard, actor: t("LOOP Financial Platform", "LOOP 金融系统"), action: t("Checks existing KYC, account and financing eligibility", "检查已有 KYC、账户状态与融资资格"), object: t("LOOP customer LPC-8841 + payable PAY-1042", "LOOP 客户 LPC-8841 + 应付款 PAY-1042"), state: t("Payable received → Eligible / blocked", "收到应付款 → 符合资格 / 阻塞"), system: t("LOOP financial source of truth", "LOOP 金融真相源"), evidence: t("LOOP customer ID, current KYC status, account status, eligible payable, existing exposure and decision result.", "LOOP 客户编号、当前 KYC 状态、账户状态、可用应付款、现有未偿和资格结果。"), control: t("This step checks the existing LOOP profile; it does not repeat onboarding for every payable. Expired, pending or blocked KYC routes back to onboarding remediation.", "本步骤检查已有 LOOP 金融档案，不会针对每笔奶款重复开户；KYC 过期、待补充或被阻塞时，返回开户补充流程处理。"), tone: "loop" },
        { id: "I17", icon: Bank, actor: t("LOOP Financial Platform", "LOOP 金融系统"), action: t("Creates the advance offer", "生成可申请的奶农垫款方案"), object: t("Offer OFR-92014 · sample limit up to 50%", "垫款方案 OFR-92014 · 示例上限 50%"), state: t("Eligible → Offer available", "符合资格 → 方案可申请"), system: t("LOOP credit / offer engine", "LOOP 授信与方案引擎"), evidence: t("Offer ID, linked payable ID, available limit, fee terms, validity and product rules.", "方案编号、关联应付款、可用额度、费用条款、有效期和产品规则。"), control: t("The offer must stay within the unused portion of the confirmed payable. The 50% limit remains a demo rule until formally confirmed.", "方案金额不得超过已确认应付款的未占用部分；50% 上限目前仍是待书面确认的演示规则。"), tone: "loop" },
        { id: "I18", icon: Database, actor: t("LOOP → KiliMax callback", "LOOP → KiliMax 回调"), action: t("Returns eligibility and offer summary to the cooperative view", "向合作社后台回传资格与 Offer 摘要"), object: t("Decision DEC-92014 · offer OFR-92014 when eligible", "资格结果 DEC-92014 · 符合时附 Offer OFR-92014"), state: t("Decision completed → Cooperative view updated", "资格判断完成 → 合作社视图已更新"), system: t("KiliMax Integration Service + Cooperative Web", "KiliMax 集成服务 + 合作社后台"), evidence: t("Cooperative ID, farmer ID, payable ID, LOOP customer ID, eligibility status, offer ID when eligible, available limit, fee summary, expiry and safe reason code.", "合作社编号、奶农编号、应付款编号、LOOP 客户编号、资格状态、符合时的 Offer 编号、可用额度、费用摘要、有效期和可展示原因码。"), control: t("The cooperative receives only the operational decision summary. LOOP's internal credit score, model inputs and decision rules remain private, and cooperative users cannot accept the offer for the farmer.", "合作社只查看运营所需的决策摘要；LOOP 内部信用分、模型参数和决策规则不回传，合作社用户也不能代奶农接受 Offer。"), tone: "loop" },
      ],
    },
    {
      title: t("3B · LOOP reaches the farmer and returns application status", "3B · LOOP 触达奶农并回传申请状态"),
      owner: t("KiliMax notification → Cooperative Farmer Channel → LOOP callback", "KiliMax 通知服务 → 合作社奶农渠道 → LOOP 回调"),
      steps: [
        { id: "I19", icon: DeviceMobile, actor: t("KiliMax Notification Service", "KiliMax 通知服务"), action: t("Notifies the farmer that a LOOP advance offer is available", "通知奶农已有可申请的 LOOP 垫款 Offer"), object: t("Message MSG-92014 · links to OFR-92014", "通知 MSG-92014 · 关联 Offer OFR-92014"), state: t("Offer returned by LOOP → Farmer notified", "LOOP 已回传 Offer → 奶农已触达"), system: t("SMS gateway / cooperative App push", "短信网关 / 合作社 App 推送"), evidence: t("Farmer ID, offer ID, notification ID, channel, masked content, send time and delivery result.", "奶农编号、Offer 编号、通知编号、渠道、脱敏内容、发送时间和送达结果。"), control: t("USSD cannot push: SMS tells the farmer which cooperative short code to dial, while the optional App may deep-link to the offer.", "USSD 不能主动推送：短信告知奶农拨打合作社短码，可选 App 则可直达 Offer。"), tone: "loop" },
        { id: "I20", icon: DeviceMobile, actor: t("Cooperative Farmer Channel", "合作社奶农渠道"), action: t("Shows the LOOP offer and submits the farmer's selection and consent", "展示 LOOP Offer，并提交奶农选择金额与本人授权"), object: t("OFR-92014 · farmer selects KES 3,000", "Offer OFR-92014 · 奶农选择 KES 3,000"), state: t("Farmer notified → Application sent to LOOP", "奶农已触达 → 申请已发送 LOOP"), system: t("KiliMax USSD service / optional cooperative App + Integration Service", "KiliMax USSD 服务 / 可选合作社 App + 集成服务"), evidence: t("Farmer ID, offer ID, selected amount, fee and net-receipt disclosure, terms version, PIN or OTP, channel and consent time.", "奶农编号、Offer 编号、申请金额、费用与净到账披露、条款版本、PIN 或 OTP、渠道和授权时间。"), control: t("Only the farmer may submit after viewing LOOP's terms. KiliMax transmits the instruction but does not change the offer or make the credit decision.", "必须由奶农本人查看 LOOP 条款后提交；KiliMax 只传递指令，不修改 Offer，也不作金融决策。"), tone: "loop" },
        { id: "I21", icon: Database, actor: t("LOOP → KiliMax callback", "LOOP → KiliMax 回调"), action: t("Returns application and offer status to the cooperative view", "向合作社后台回传申请与 Offer 状态"), object: t("Application APP-5297 ↔ offer OFR-92014", "申请 APP-5297 ↔ Offer OFR-92014"), state: t("Application submitted → Accepted / pending / rejected", "申请已提交 → 已受理 / 处理中 / 已拒绝"), system: t("KiliMax Integration Service + Cooperative Web", "KiliMax 集成服务 + 合作社后台"), evidence: t("Cooperative ID, farmer ID, payable ID, offer ID, application ID, selected amount, application status, safe reason code and update time.", "合作社编号、奶农编号、应付款编号、Offer 编号、申请编号、申请金额、申请状态、可展示原因码和更新时间。"), control: t("Repeated callbacks update the same application. The cooperative can monitor progress but cannot change the amount, terms or LOOP decision.", "重复回调只能更新同一笔申请；合作社可查看进度，但不能修改金额、条款或 LOOP 决策。"), tone: "loop" },
      ],
    },
    {
      title: t("4 · LOOP returns finance status; KiliMax settles", "4 · LOOP 回传金融结果，KiliMax 完成结算"),
      owner: t("LOOP Financial Platform → KiliMax Integration Service → cooperative settlement", "LOOP 金融系统 → KiliMax 集成服务 → 合作社结算"),
      steps: [
        { id: "I22", icon: Money, actor: t("LOOP Financial Platform", "LOOP 金融系统"), action: t("Disburses and creates the advance account", "完成放款并建立垫款台账"), object: t("Advance ADV-5297 · gross KES 3,000", "垫款 ADV-5297 · 名义金额 KES 3,000"), state: t("Application accepted → Disbursed", "申请已受理 → 已放款"), system: t("LOOP loan ledger", "LOOP 贷款台账"), evidence: t("Advance ID, application ID, offer ID, farmer ID, gross amount, fee, net amount, payment reference and status.", "垫款编号、申请编号、Offer 编号、奶农编号、名义金额、费用、净到账额、支付流水和状态。"), control: t("LOOP is the source of truth for the advance, disbursement amount, fee and outstanding balance.", "垫款、放款金额、费用和未偿余额均以 LOOP 金融系统为准。"), tone: "loop" },
        { id: "I23", icon: Database, actor: t("LOOP → KiliMax callback", "LOOP → KiliMax 回调"), action: t("Returns the successful disbursement result", "回传放款成功结果"), object: t("ADV-5297 linked to APP-5297 and PAY-1042", "垫款 ADV-5297 关联申请 APP-5297 与应付款 PAY-1042"), state: t("Disbursed → Check-off pending", "已放款 → 待合作社代扣"), system: t("KiliMax Partner API adapter", "KiliMax 合作伙伴 API 适配层"), evidence: t("Cooperative ID, farmer ID, payable ID, offer ID, application ID, advance ID, principal, fee, net disbursement, payment reference, date and status.", "合作社编号、奶农编号、应付款编号、Offer 编号、申请编号、垫款编号、本金、费用、净放款额、支付流水、日期和状态。"), control: t("Authenticated retries must update the same advance. A repeated callback cannot create another deduction.", "重复回调必须更新同一笔垫款，不得重复生成代扣。"), tone: "loop" },
        { id: "I24", icon: Receipt, actor: t("KiliMax Integration Service", "KiliMax 集成服务"), action: t("Automatically reserves the LOOP check-off after a successful disbursement callback", "收到放款成功回调后，自动在奶农应付款中预留 LOOP 代扣"), object: t("PAY-1042 → check-off CHK-5297 · KES 3,000", "应付款 PAY-1042 → 代扣 CHK-5297 · KES 3,000"), state: t("Payable open → Check-off automatically reserved", "应付款已建立 → LOOP 代扣已自动预留"), system: t("KiliMax farmer payables ledger", "KiliMax 奶农应付款台账"), evidence: t("Payable ID, offer ID, application ID, advance ID, callback ID, deduction amount, settlement cycle and reservation status.", "应付款编号、Offer 编号、申请编号、垫款编号、回调编号、代扣金额、结算周期和预留状态。"), control: t("The callback is processed idempotently: one advance creates one check-off, without manual entry. The reserved amount cannot be paid to the farmer again.", "放款回调必须幂等处理：一笔垫款自动生成一笔代扣，无需人工登记；已预留给 LOOP 的金额不能再次支付给奶农。") },
        { id: "I25", icon: CheckCircle, actor: t("KiliMax–LOOP Reconciliation", "KiliMax–LOOP 对账"), action: t("Matches cooperative repayment and closes the cycle", "匹配合作社还款并关闭融资周期"), object: t("Repayment RPY-5297 ↔ advance ADV-5297 ↔ check-off CHK-5297", "还款 RPY-5297 ↔ 垫款 ADV-5297 ↔ 代扣 CHK-5297"), state: t("Outstanding → Repaid / exception", "待还款 → 已还款 / 异常"), system: t("Shared reconciliation view", "双方共享对账视图"), evidence: t("Advance ID, repayment ID, check-off ID, bank reference, amount, result and reconciliation time.", "垫款编号、还款编号、代扣编号、银行流水、金额、结果和对账时间。"), control: t("The cycle closes only when LOOP repayment, cooperative check-off and bank payment all match; otherwise it remains an exception.", "LOOP 还款、合作社代扣和银行流水全部匹配后才能关闭；不一致则保留为异常。") },
      ],
    },
  ];

  const facilityInformation: FlowLane[] = [
    {
      title: t("Cooperative facility setup", "合作社融资建立"),
      owner: t("Proposed LOOP product", "建议的 LOOP 金融产品"),
      steps: [
        { id: "I01", icon: Buildings, actor: t("Cooperative", "合作社"), action: t("Submits milk purchasing facility request", "提交牛奶采购融资申请"), object: t("Cooperative facility application", "合作社融资申请"), state: t("Draft → Submitted", "草稿 → 已提交"), system: t("KiliMax / LOOP partner journey", "KiliMax / LOOP 合作伙伴流程"), control: t("The cooperative may submit only after organization documents, buyer contracts and settlement history are complete.", "机构资料、乳企合同和历史结算数据完整后，合作社才能提交融资申请。"), tone: "proposed" },
        { id: "I02", icon: Database, actor: t("KiliMax Cooperative Web", "KiliMax 合作社后台"), action: t("Provides verified operating history", "提供已核验经营历史"), object: t("Deliveries · payables · buyer settlements", "交付 · 应付款 · 乳企结算"), state: t("Submitted → Data complete", "已提交 → 数据完整"), system: t("KiliMax Cooperative Web", "KiliMax 合作社后台"), control: t("Only verified data within the authorized reporting period may be supplied to LOOP.", "仅可向 LOOP 提供授权统计周期内已经核验的经营数据。"), tone: "proposed" },
        { id: "I03", icon: Bank, actor: "LOOP", action: t("Underwrites and approves a facility", "授信并审批合作社额度"), object: t("Facility limit and terms", "融资额度与条款"), state: t("Under review → Approved / rejected", "审核中 → 已批准 / 已拒绝"), system: t("LOOP facility ledger", "LOOP 融资台账"), control: t("LOOP cannot approve the facility until borrower, security, limit and conditions precedent are formally defined.", "借款主体、增信方式、额度和提款前提正式确定前，LOOP 不得批准融资。"), tone: "proposed" },
        { id: "I04", icon: Receipt, actor: t("Cooperative", "合作社"), action: t("Builds an approved farmer payout batch", "生成获批奶农付款批次"), object: t("Farmer payout batch", "奶农付款批次"), state: t("Payables open → Payout approved", "应付款已建立 → 付款已批准"), system: t("Cooperative payment workflow", "合作社付款流程"), control: t("The payout batch may include only confirmed, unpaid and not-yet-financed farmer payables.", "付款批次仅可纳入已确认、未支付且尚未融资的奶农应付款。"), tone: "proposed" },
      ],
    },
    {
      title: t("Drawdown and recovery", "提款与回收"),
      owner: t("LOOP ↔ controlled settlement", "LOOP ↔ 受控结算"),
      steps: [
        { id: "I05", icon: Money, actor: "LOOP", action: t("Approves drawdown and returns payment status", "批准提款并回传付款状态"), object: t("Drawdown + payout references", "提款与付款编号"), state: t("Payout approved → Funded", "付款已批准 → 已融资"), system: t("LOOP APIs", "LOOP API"), control: t("A drawdown may fund only an approved payout batch; the final design must choose direct farmer payout or a controlled account.", "提款只能用于已批准付款批次；正式方案必须确定由 LOOP 直接付奶农或进入受控账户。"), tone: "proposed" },
        { id: "I06", icon: Factory, actor: t("Processor / buyer", "乳企 / 买方"), action: t("Confirms buyer settlement", "确认乳企结算"), object: t("Buyer settlement reference", "乳企结算编号"), state: t("Cooperative receivable → Paid", "合作社应收款 → 已收款"), system: t("Buyer / banking evidence", "乳企 / 银行证据"), control: t("Buyer payment counts as recovery only after it reaches the contractually agreed settlement account.", "乳企货款进入合同约定的结算账户后，才能计入融资回收。"), tone: "proposed" },
        { id: "I07", icon: Bank, actor: t("Controlled settlement", "受控结算"), action: t("Allocates repayment waterfall", "按顺序分配回款"), object: t("Principal · charges · residual", "本金 · 费用 · 剩余款"), state: t("Funds received → Allocated", "资金已到账 → 已分配"), system: t("Settlement / repayment ledger", "结算 / 还款台账"), control: t("Funds must follow the approved repayment priority; any shortfall enters an exception process instead of closing the cycle.", "资金必须按批准的回款优先级分配；出现短款时进入异常流程，不得直接关闭周期。"), tone: "proposed" },
        { id: "I08", icon: CheckCircle, actor: t("KiliMax + LOOP", "KiliMax + LOOP"), action: t("Reconciles facility, buyer and farmer records", "对账融资、乳企与奶农记录"), object: t("Facility cycle reconciliation", "融资周期对账"), state: t("Allocated → Closed / exception", "已分配 → 已关闭 / 异常"), system: t("Shared reconciliation view", "共享对账视图"), control: t("The facility cycle may close only when every farmer payout, buyer payment, drawdown and recovery reference is matched.", "每笔奶农付款、乳企付款、融资提款和回款编号全部匹配后，融资周期才能关闭。"), tone: "proposed" },
      ],
    },
  ];

  const normalMoney: FlowLane[] = [
    {
      title: t("Buyer settlement", "乳企向合作社结算"),
      owner: t("Economic source of milk proceeds", "奶款的经济来源"),
      steps: [
        { id: "M01", icon: Factory, actor: t("Contracted processor / buyer", "签约乳企 / 买方"), action: t("Approves the milk purchase settlement", "确认牛奶采购结算"), object: t("Buyer settlement statement", "乳企结算单"), state: t("Buyer accepted → Cooperative receivable", "乳企已验收 → 合作社应收款"), system: t("Buyer commercial system", "乳企采购系统"), control: t("A cooperative receivable may be created only from accepted quantity, approved quality and the contracted price.", "仅乳企验收数量、质量和合同价格均确认后，才能生成合作社应收款。"), tone: "money" },
        { id: "M02", icon: Bank, actor: t("Buyer bank account", "乳企银行账户"), action: t("Pays the cooperative", "向合作社支付采购款"), object: t("Milk purchase proceeds", "牛奶采购款"), state: t("Cooperative receivable → Paid", "合作社应收款 → 已收款"), system: t("Bank payment reference", "银行支付流水"), control: t("The receivable may be marked paid only when the bank reference and amount match the buyer settlement statement.", "银行流水编号和金额与乳企结算单一致后，合作社应收款才能标记为已收款。"), tone: "money" },
        { id: "M03", icon: Buildings, actor: t("Cooperative settlement account", "合作社结算账户"), action: t("Receives and allocates milk proceeds", "接收并分配奶款"), object: t("Cooperative settlement cycle", "合作社结算周期"), state: t("Funds received → Farmer allocation", "资金已到账 → 奶农分配"), system: t("Cooperative settlement ledger", "合作社结算台账"), control: t("Only cleared buyer funds may be allocated; this scenario must not create a LOOP deduction or fee.", "仅实际到账的乳企资金可用于分配；本场景不得生成 LOOP 代扣或费用。"), tone: "money" },
      ],
    },
    {
      title: t("Farmer payout", "合作社向奶农付款"),
      owner: t("Normal cooperative payment cycle", "合作社正常付款周期"),
      steps: [
        { id: "M04", icon: Receipt, actor: t("Cooperative payable ledger", "合作社应付款台账"), action: t("Calculates final farmer net payable", "计算奶农最终净应付"), object: "PAY-1042-JUL26", state: t("Payable open → Payout ready", "应付款已建立 → 可付款"), system: t("KiliMax Cooperative Web", "KiliMax 合作社后台"), control: t("Only approved cooperative deductions may reduce the payable, and the final farmer amount cannot be negative.", "仅已批准的合作社扣款可减少应付款，奶农最终应付金额不得为负数。"), tone: "money" },
        { id: "M05", icon: Money, actor: t("Cooperative payout", "合作社付款"), action: t("Transfers the full net payable", "支付全部净应付奶款"), object: t("Farmer net milk payment", "奶农净奶款"), state: t("Payout ready → Paid", "可付款 → 已支付"), system: t("Approved payout channel", "获批支付渠道"), control: t("The payout amount and payment reference must match the approved farmer statement before it is marked paid.", "付款金额和支付流水必须匹配已批准奶农结算单，才能标记为已支付。"), tone: "money" },
        { id: "M06", icon: User, actor: t("Farmer", "奶农"), action: t("Receives normal milk settlement", "收到正常周期奶款"), object: t("Full net payable", "全部净应付"), state: t("Payment sent → Received", "已付款 → 已到账"), system: t("USSD / SMS notification", "USSD / 短信通知"), control: t("The system must not charge an advance fee when no LOOP advance exists, and receipt confirmation closes the farmer payout.", "不存在 LOOP 垫款时不得收取垫款费用；确认到账后关闭奶农付款。"), tone: "money" },
      ],
    },
  ];

  const advanceMoney: FlowLane[] = [
    {
      title: t("A. Advance before buyer settlement", "A. 乳企结算前的奶农垫款"),
      owner: t("LOOP funding → farmer", "LOOP 资金 → 奶农"),
      steps: [
        { id: "M01", icon: Bank, actor: "LOOP", action: t("Books the approved advance", "建立获批垫款台账"), object: "ADV-5297 · Gross KES 3,000", state: t("Approved → Ready to disburse", "已批准 → 待放款"), system: t("LOOP loan ledger", "LOOP 贷款台账"), control: t("The advance must link to an open eligible payable before LOOP can mark it ready for disbursement.", "垫款必须关联有效且未结清的可融资应付款，LOOP 才能将其标记为待放款。"), tone: "loop" },
        { id: "M02", icon: Bank, actor: "LOOP", action: t("Calculates and discloses advance deductions", "计算并展示垫款扣费"), object: t("5% fee KES 150 + transaction charge TBC", "5% 服务费 KES 150 + 交易手续费待确认"), state: t("Gross KES 3,000 → Net amount disclosed", "名义 KES 3,000 → 净到账金额已展示"), system: t("LOOP fee ledger", "LOOP 费用台账"), control: t("The meeting confirmed the 5% fee; the transaction charge remains TBC. Both must be shown before farmer consent.", "会议已确认 5% 服务费，交易手续费仍待确认；奶农授权前必须展示两项扣费。"), tone: "proposed" },
        { id: "M03", icon: Money, actor: t("LOOP payment service", "LOOP 支付服务"), action: t("Directly credits the farmer's nominated account", "将垫款净额直接打入奶农指定收款账户"), object: t("KES 3,000 − fee − transaction charge", "KES 3,000 − 服务费 − 交易手续费"), state: t("Ready → Paid directly to farmer", "待放款 → 已直接放款给奶农"), system: t("LOOP payment service + payment network", "LOOP 支付服务 + 支付网络"), control: t("The cooperative is not the recipient. Mark disbursed only after the farmer's payment channel returns a success reference.", "合作社不是收款方；奶农收款渠道返回成功流水后，才能标记已放款。"), tone: "money" },
        { id: "M04", icon: User, actor: t("Farmer", "奶农"), action: t("Receives the net advance before the normal payout date", "在正常付款日前收到垫款净额"), object: t("Farmer receiving account + receipt notice", "奶农收款账户 + 到账通知"), state: t("Disbursed → Received", "已放款 → 已到账"), system: t("Receiving account / wallet + USSD, App or SMS notice", "收款账户 / 钱包 + USSD、App 或短信通知"), control: t("The farmer must have opted in voluntarily; the receipt notice must show the actual net amount paid and the disclosed deductions.", "奶农必须已主动申请；到账通知必须展示实际净到账金额及已披露的扣费。"), tone: "money" },
      ],
    },
    {
      title: t("B. Recommended controlled settlement and payout", "B. 建议的受控结算与余额支付"),
      owner: t("Processor → LOOP-controlled cooperative collection account → LOOP and farmer", "乳企 → LOOP 受控合作社收款账户 → LOOP 与奶农"),
      steps: [
        { id: "M05", icon: Factory, actor: t("Processor bank → LOOP-controlled cooperative collection account", "乳企银行账户 → LOOP 受控合作社收款账户"), action: t("Pays the accepted milk purchase settlement into the controlled account", "将已验收牛奶采购款支付至受控账户"), object: t("Buyer settlement + controlled-account credit", "乳企结算单 + 受控账户入账流水"), state: t("Cooperative receivable → Controlled funds received", "合作社应收款 → 采购款进入受控账户"), system: t("Buyer bank + LOOP payment rail", "乳企银行 + LOOP 支付通道"), evidence: t("Buyer settlement ID, cooperative receivable, LOOP collection-account reference, cleared amount, value date and buyer bank reference.", "乳企结算编号、合作社应收款、LOOP 收款账户流水、实际到账金额、到账日期及乳企银行流水。"), control: t("The processor must pay the designated controlled account. Funds cannot be released from the settlement cycle until the buyer payment is matched and the repayment waterfall is calculated.", "乳企必须支付至指定受控账户；乳企款完成匹配并计算回款顺序前，资金不得离开本次结算周期。"), tone: "money" },
        { id: "M06", icon: Buildings, actor: t("KiliMax Cooperative Settlement", "KiliMax 合作社结算"), action: t("Reconciles farmer payables and sends an approved allocation instruction to LOOP", "匹配奶农应付款，并向 LOOP 发送已审批的资金分配指令"), object: t("KES 10,000 = LOOP repayment KES 3,000 + farmer balance KES 7,000", "KES 10,000 = LOOP 还款 KES 3,000 + 奶农余额 KES 7,000"), state: t("Controlled funds received → Allocation approved", "受控资金已到账 → 分配方案已审批"), system: t("KiliMax Cooperative Web → LOOP Settlement API", "KiliMax 合作社后台 → LOOP 结算 API"), evidence: t("Buyer settlement, farmer payable PAY-1042, advance ADV-5297, check-off CHK-5297, farmer balance, approver and signed allocation batch.", "乳企结算单、奶农应付款 PAY-1042、垫款 ADV-5297、代扣 CHK-5297、奶农余额、审批人及已签名分配批次。"), control: t("The allocation total must equal the matched buyer funds. KiliMax proposes and approves the business allocation; only LOOP's controlled payment service can move the money.", "分配总额必须等于已匹配乳企资金。KiliMax 负责生成并审批业务分配方案，实际资金只能由 LOOP 受控支付服务划转。"), tone: "money" },
        { id: "M07", icon: Bank, actor: t("LOOP-controlled collection account", "LOOP 受控合作社收款账户"), action: t("Automatically repays LOOP first under the settlement waterfall", "按照结算顺序自动优先偿还 LOOP"), object: "CHK-5297 · KES 3,000", state: t("Advance outstanding → LOOP repaid", "垫款待还 → LOOP 已收回垫款"), system: t("LOOP payment rail + repayment ledger", "LOOP 支付通道 + 还款台账"), evidence: t("Controlled-account debit, advance ID, check-off ID, repayment reference, amount, value time and repayment callback.", "受控账户扣款、垫款编号、代扣编号、还款流水、金额、入账时间及还款回调。"), control: t("The KES 3,000 is swept before any residual payout instruction can execute. The cooperative cannot redirect or withdraw the reserved amount.", "KES 3,000 必须在任何余额付款前自动划扣；合作社不能改付或提取已预留给 LOOP 的金额。"), tone: "loop" },
        { id: "M08", icon: User, actor: t("LOOP-controlled payout service → farmer", "LOOP 受控付款服务 → 奶农"), action: t("Releases the residual milk balance to the farmer's nominated account", "将剩余奶款释放至奶农指定收款账户"), object: t("KES 7,000 → farmer bank account or mobile-money wallet", "KES 7,000 → 奶农银行账户或移动钱包"), state: t("LOOP repaid → Farmer balance paid", "LOOP 已还款 → 奶农余额已支付"), system: t("LOOP payment rail → bank / mobile-money network", "LOOP 支付通道 → 银行 / 移动支付网络"), evidence: t("Farmer ID, payable, deductions, net balance, destination account, payout reference, payment result and KiliMax callback.", "奶农编号、应付款、扣款、净余额、收款账户、支付流水、支付结果及 KiliMax 回调。"), control: t("The residual can be released only after the LOOP repayment succeeds. The farmer does not need a LOOP account; an approved bank account or mobile wallet may receive the balance.", "仅在 LOOP 还款成功后才能释放余额；奶农不必持有 LOOP 账户，可使用获批银行账户或移动钱包收款。"), tone: "money" },
      ],
    },
  ];

  const facilityMoney: FlowLane[] = [
    {
      title: t("A. Cooperative drawdown and farmer payout", "A. 合作社提款并提前支付奶农"),
      owner: t("Proposed borrower: cooperative", "建议借款主体：合作社"),
      steps: [
        { id: "M01", icon: Bank, actor: "LOOP", action: t("Disburses an approved facility drawdown", "发放获批合作社融资提款"), object: t("Facility drawdown", "合作社融资提款"), state: t("Approved → Disbursed", "已批准 → 已放款"), system: t("LOOP facility ledger", "LOOP 融资台账"), control: t("A drawdown may be disbursed only within the approved limit after borrower and conditions precedent are satisfied.", "借款主体和提款前提均满足且金额不超过获批额度时，LOOP 才能发放提款。"), tone: "proposed" },
        { id: "M02", icon: Buildings, actor: t("Controlled cooperative account", "合作社受控账户"), action: t("Receives restricted purchase funding", "接收限定用途的采购资金"), object: t("Milk purchase funding", "牛奶采购资金"), state: t("Funds received → Payout ready", "资金已到账 → 可付款"), system: t("Controlled account", "受控账户"), control: t("Facility funds may pay only the approved farmer batch; the final design must prohibit unrestricted cooperative use.", "融资资金只能支付获批奶农批次；正式方案必须禁止合作社自由挪用。"), tone: "proposed" },
        { id: "M03", icon: Users, actor: t("Approved farmer batch", "获批奶农批次"), action: t("Receives milk payment earlier", "提前收到奶款"), object: t("Confirmed farmer payables", "已确认奶农应付款"), state: t("Payout ready → Farmers paid", "可付款 → 奶农已支付"), system: t("Cooperative payout batch", "合作社付款批次"), control: t("Each confirmed payable may be funded and paid only once; failed payouts remain pending for controlled retry.", "每笔已确认应付款只能融资并支付一次；失败付款保持待处理并受控重试。"), tone: "proposed" },
      ],
    },
    {
      title: t("B. Buyer settlement and facility recovery", "B. 乳企结算并回收合作社融资"),
      owner: t("Controlled repayment waterfall", "受控回款顺序"),
      steps: [
        { id: "M04", icon: Factory, actor: t("Contracted processor / buyer", "签约乳企 / 买方"), action: t("Pays the cooperative milk settlement", "支付合作社牛奶采购结算款"), object: t("Cooperative receivable from processor", "合作社对乳企应收款"), state: t("Cooperative receivable → Paid", "合作社应收款 → 已收款"), system: t("Buyer / bank reference", "乳企 / 银行流水"), control: t("The buyer must route settlement to the agreed controlled account for it to qualify as facility repayment proceeds.", "乳企必须将货款支付至约定受控账户，该资金才能作为融资回款。"), tone: "proposed" },
        { id: "M05", icon: Bank, actor: t("Controlled settlement account", "受控结算账户"), action: t("Allocates principal and agreed charges", "分配融资本金与约定费用"), object: t("Repayment waterfall", "融资回款顺序"), state: t("Funds received → Repayment allocated", "资金已到账 → 还款已分配"), system: t("Settlement ledger", "结算台账"), control: t("The account must allocate funds by the approved priority; any shortfall is held as an exception and cannot be hidden by residual release.", "账户必须按批准顺序分配资金；出现短款时保留为异常，不得通过释放余额掩盖。"), tone: "proposed" },
        { id: "M06", icon: Bank, actor: t("Controlled account → LOOP", "受控账户 → LOOP"), action: t("Repays the facility", "偿还合作社融资"), object: t("Principal + agreed charges", "本金 + 约定费用"), state: t("Facility outstanding → Repaid", "融资待还 → 已还款"), system: t("LOOP repayment ledger", "LOOP 还款台账"), control: t("LOOP may close repayment only when the transfer matches the correct facility, drawdown, principal and agreed charges.", "转账正确匹配融资额度、提款、本金和约定费用后，LOOP 才能关闭还款。"), tone: "loop" },
        { id: "M07", icon: Buildings, actor: t("Controlled account → cooperative", "受控账户 → 合作社"), action: t("Releases the residual balance", "释放剩余结算余额"), object: t("Residual processor proceeds", "乳企结算剩余款"), state: t("Repayment allocated → Cycle closed", "还款已分配 → 周期已关闭"), system: t("Cooperative bank / ledger", "合作社银行 / 台账"), control: t("Residual funds may be released only after repayment and all priority obligations are fully allocated and reconciled.", "还款及全部优先义务完成分配并对账后，剩余资金才能释放给合作社。"), tone: "proposed" },
      ],
    },
  ];

  const models: Record<Scenario, ScenarioModel> = {
    advance: {
      title: t("Post-delivery Farmer Advance", "交付后奶农垫款"),
      subtitle: t("After the cooperative accepts the milk and confirms the farmer payable, the farmer may voluntarily request a LOOP advance. The advance is recovered from the farmer's later milk settlement.", "合作社验收牛奶并确认奶农应付款后，奶农可自愿申请 LOOP 垫款；后续再从该奶农的奶款结算中完成回收。"),
      badge: "confirmed",
      badgeLabel: t("Core product model", "核心产品模型"),
      borrower: t("Farmer · legal wording to confirm", "奶农 · 法律文本待确认"),
      financeBasis: t("Confirmed farmer payable", "已确认奶农应付款"),
      repaymentSource: t("Cooperative milk settlement check-off", "合作社奶款结算代扣"),
      goods: commonGoods,
      information: advanceInformation,
      money: advanceMoney,
      decisions: [
        t("Settlement authority — Confirm whether LOOP can provide the recommended controlled cooperative collection account or an equivalent irrevocable payment mandate, and issue the processor remittance instruction.", "结算控制权——确认 LOOP 能否提供方案中建议的受控合作社收款账户，或具备同等效力的不可撤销支付授权，并向乳企出具付款指令。"),
        t("Legal responsibility — Confirm that the farmer is the legal borrower and define whether the cooperative guarantees, covers any credit shortfall, or carries only check-off responsibility.", "法律责任——确认奶农是否为法律借款人，并明确合作社是提供担保、承担信用短款，还是仅承担代扣代缴责任。"),
        t("Pricing — Issue the written rule for the confirmed 5% facility fee, the exact transaction charge, deduction timing and net-disbursement formula.", "定价规则——提供已确认 5% 服务费的书面计费口径，以及交易手续费、扣费时点和净到账公式。"),
        t("Loan lifecycle — Confirm whether the 50% limit is a formal cap, how the mentioned 20-day term aligns with month-end settlement, and the rules for multiple advances, shortfalls and later payable adjustments.", "贷款生命周期——确认 50% 是否为正式上限、会议提及的 20 天期限如何与月底结算衔接，以及多笔垫款、短款和应付款后续调整规则。"),
        t("Integration authority — Provide the official Onboarding/KYC, offer, disbursement, callback and repayment API contracts, including AOC meaning, identifiers, states and idempotency rules.", "接口权威——提供正式的开户/KYC、方案、放款、回调及还款 API 契约，包括 AOC 含义、唯一标识、状态和幂等规则。"),
      ],
    },
    facility: {
      title: t("Cooperative Milk Purchase Facility", "合作社牛奶采购融资"),
      subtitle: t("A proposed second product: LOOP finances the cooperative or a controlled payout account so verified farmers can be paid earlier.", "建议的第二类产品：LOOP 为合作社或受控付款账户融资，使已核验奶农更早收到奶款。"),
      badge: "proposed",
      badgeLabel: t("Proposed extension", "建议扩展方案"),
      borrower: t("Cooperative · proposed", "合作社 · 建议方案"),
      financeBasis: t("Verified purchase payables + buyer settlement history", "已核验采购应付款 + 乳企结算历史"),
      repaymentSource: t("Processor proceeds through controlled settlement", "乳企采购款经受控结算回收"),
      goods: commonGoods,
      information: facilityInformation,
      money: facilityMoney,
      decisions: [t("Choose controlled-account funding or direct farmer payout.", "选择受控账户融资或 LOOP 直接支付奶农。"), t("Confirm borrower, security, guarantee and shortfall responsibility.", "确认借款主体、增信、担保及短款责任。"), t("Define facility limit, drawdown and repayment waterfall.", "定义融资额度、提款与回款顺序。")],
    },
  };

  const model = models[scenario];

  return (
    <div className="flows-page flows-page--spec">
      <header className="flows-header">
        <div>
          <button onClick={() => navigate("/")}>KiliMax × LOOP</button>
          <ProductBadge tone="sample">{t("Farmer Advance · sample data", "奶农垫款 · 示例数据")}</ProductBadge>
        </div>
        <div>
          <Button appearance="subtle" onClick={() => setLanguage(language === "en" ? "zh" : "en")}>{language === "en" ? "中文" : "EN"}</Button>
          <Button appearance="secondary" icon={<House size={18} />} onClick={() => navigate("/")}>{t("Demo home", "Demo 首页")}</Button>
          <Button appearance="secondary" onClick={() => navigate("/coop")}>{t("Open system", "进入系统")}</Button>
        </div>
      </header>

      <main>
        <header className="spec-hero spec-hero--compact">
          <div>
            <span className="section-kicker">{t("LOOP × KILIMAX DAIRY FARMER ADVANCE", "LOOP × KiliMax 奶业奶农垫款")}</span>
            <h1>{t("Farmer Advance solution flows", "奶农垫款方案流程")}</h1>
            <p>{t("Understand the operating business first, then review its system records and money movement.", "先理解实际业务，再查看系统如何承载，以及资金如何流转。")}</p>
          </div>
          <ProductBadge tone={model.badge}>{model.badgeLabel}</ProductBadge>
        </header>

        <section className="flow-context-strip" aria-label={t("Product context", "产品口径")}>
          <div><small>{t("Product", "产品模式")}</small><strong>{model.title}</strong></div>
          <div><small>{t("Finance basis", "融资依据")}</small><strong>{model.financeBasis}</strong></div>
          <div><small>{t("Repayment source", "还款来源")}</small><strong>{model.repaymentSource}</strong></div>
        </section>

        <nav className="flow-view-tabs" role="tablist" aria-label={t("Solution flow views", "方案流程视图")}>
          <button type="button" role="tab" aria-selected={activeFlow === "goods"} className={activeFlow === "goods" ? "active" : ""} onClick={() => setActiveFlow("goods")}>
            <span><Drop size={20} /></span><div><strong>{t("Business flow", "业务流")}</strong><small>{t("Milk, acceptance and custody", "牛奶、验收与责任转移")}</small></div><b>11</b>
          </button>
          <button type="button" role="tab" aria-selected={activeFlow === "information"} className={activeFlow === "information" ? "active" : ""} onClick={() => setActiveFlow("information")}>
            <span><Database size={20} /></span><div><strong>{t("Information flow", "信息流")}</strong><small>{t("Systems, records and interfaces", "系统、单据与接口")}</small></div><b>25</b>
          </button>
          <button type="button" role="tab" aria-selected={activeFlow === "money"} className={activeFlow === "money" ? "active" : ""} onClick={() => setActiveFlow("money")}>
            <span><Money size={20} /></span><div><strong>{t("Money flow", "资金流")}</strong><small>{t("Advance, settlement and recovery", "垫款、结算与回款")}</small></div><b>8</b>
          </button>
        </nav>

        <div className="flow-tab-panel" role="tabpanel">
          {activeFlow === "goods" && <FlowSection number="01" flowType="goods" title={t("Business flow · physical milk and responsibility", "业务流 · 牛奶实物与责任转移")} description={t("Follow the milk from farmer collection to cooperative purchase receipt, inventory lot, processor delivery and buyer acceptance.", "从奶农交奶开始，追踪合作社采购入库、库存批次、乳企发运与最终验收。") } badge={t("Farmer delivery → processor acceptance", "奶农交付 → 乳企验收")} lanes={model.goods} showRejectionBranch />}
          {activeFlow === "information" && <FlowSection number="02" flowType="information" title={t("Information flow · system records and data exchange", "信息流 · 系统记录与数据交换")} description={t("See what KiliMax records, what financing evidence is sent to LOOP, what LOOP decides, and which results return for settlement and reconciliation.", "明确 KiliMax 记录什么、向 LOOP 提供哪些融资依据、LOOP 完成哪些金融处理，以及哪些结果回传用于结算与对账。") } badge={t("KiliMax ↔ LOOP system boundary", "KiliMax ↔ LOOP 系统边界")} tone="confirmed" lanes={model.information} kind="information" />}
          {activeFlow === "money" && <FlowSection number="03" flowType="money" title={t("Money flow · accounts, timing and repayment control", "资金流 · 账户、时点与回款控制")} description={t("Trace LOOP's direct farmer disbursement, processor settlement, repayment priority and release of the farmer's remaining milk payment.", "追踪 LOOP 向奶农直接放款、乳企结算、优先回收垫款，以及剩余奶款支付。") } badge={t("Current product + recommended control", "当前产品 + 建议控制")} tone={model.badge} lanes={model.money} />}
        </div>

        {activeFlow === "money" && <section className="spec-decisions">
          <header><ClipboardText size={22} /><div><h2>{t("Implementation decisions to confirm with LOOP", "正式实施前需与 LOOP 确认的事项")}</h2><p>{t("The operating design is complete enough for solution review. These remaining decisions require LOOP's contractual, financial-policy or API authority before implementation is frozen.", "当前业务方案已可用于评估；以下事项涉及 LOOP 的合同、金融政策或接口权威，需要在正式实施前定案。")}</p></div></header>
          <div>{model.decisions.map((decision, index) => <span key={decision}><b>D{index + 1}</b>{decision}</span>)}</div>
        </section>}
      </main>
    </div>
  );
}
