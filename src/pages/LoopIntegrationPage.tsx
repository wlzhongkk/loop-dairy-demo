import {
  ArrowRight,
  ArrowsLeftRight,
  CheckCircle,
  Clock,
  Database,
  WarningCircle,
} from "@phosphor-icons/react";
import { Button } from "@fluentui/react-components";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { StatusBadge } from "../components/StatusBadge";
import { useDemo } from "../store/DemoContext";
import { useLanguage } from "../i18n/LanguageContext";

export function LoopIntegrationPage() {
  const { state } = useDemo();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const latestAdvance = state.advances[0];
  const farmer = state.farmers.find(
    (item) => item.id === latestAdvance?.farmerId,
  );

  const callbackPayload = latestAdvance
    ? {
        event: "loan.disbursed",
        cooperativeId: "COOP-GDC-01",
        farmerId: latestAdvance.farmerId,
        payableReference: latestAdvance.payableReference,
        loanId: latestAdvance.id,
        grossAdvance: latestAdvance.grossAmount,
        facilityFee: latestAdvance.facilityFee,
        netDisbursed: latestAdvance.netDisbursed,
        status: latestAdvance.status,
      }
    : null;

  return (
    <div className="page">
      <PageHeader
        title={t("Connect verified operations to LOOP through APIs", "通过 API 将已复核业务连接到 LOOP")}
        description={t("Each system keeps the objects it owns. Shared identifiers and callbacks maintain one auditable financing chain.", "各系统管理自己负责的对象，通过共享标识和回调维持一条可审计的融资链。")}
        actions={
          <Button
            appearance="primary"
            icon={<ArrowRight size={17} />}
            iconPosition="after"
            onClick={() => navigate("/coop/payables?view=batches")}
            disabled={!latestAdvance}
          >
            {t("Review settlement batch", "查看结算批次")}
          </Button>
        }
      />

      <section className="integration-map" aria-label={t("Integration ownership map", "集成责任边界图")}>
        <div className="integration-system integration-system--kilimax">
          <div className="integration-system__icon">
            <Database size={22} />
          </div>
          <span>{t("KiliMax / cooperative", "KiliMax / 合作社")}</span>
          <h2>{t("Operational truth", "运营数据真相源")}</h2>
          <ul>
            <li>{t("Farmer and cooperative relationship", "奶农与合作社关系")}</li>
            <li>{t("Draft and confirmed delivery", "交奶草稿与确认记录")}</li>
            <li>{t("Quality, price, and payable", "质量、价格和应付款")}</li>
            <li>{t("Settlement deduction record", "结算扣款记录")}</li>
          </ul>
        </div>
        <div className="integration-bridge">
          <ArrowsLeftRight size={28} />
          <strong>{t("LOOP exposed APIs", "LOOP 开放 API")}</strong>
          <span>{t("Shared IDs, callbacks, retry", "共享标识、回调、重试")}</span>
        </div>
        <div className="integration-system integration-system--loop">
          <div className="integration-system__icon">
            <CheckCircle size={22} />
          </div>
          <span>LOOP</span>
          <h2>{t("Financial truth", "金融数据真相源")}</h2>
          <ul>
            <li>{t("Farmer onboarding and KYC", "奶农准入与 KYC")}</li>
            <li>{t("Eligibility and offer", "资格与垫款方案")}</li>
            <li>{t("Opt-in and loan account", "主动申请与贷款账户")}</li>
            <li>{t("Disbursement and repayment status", "放款与还款状态")}</li>
          </ul>
        </div>
      </section>

      <div className="integration-detail-grid">
        <section className="surface event-stream">
          <div className="section-heading">
            <div>
              <h2>{t("Event stream", "事件流")}</h2>
              <p>{t("Business events in the current demo state.", "当前演示状态下的业务事件。")}</p>
            </div>
          </div>
          <div className="event-list">
            <div className="event-item">
              <span className="event-item__icon event-item__icon--success">
                <CheckCircle size={18} weight="fill" />
              </span>
              <div>
                <strong>payable.confirmed</strong>
                <p>{t("Cooperative verified delivery and payable data.", "合作社已复核交奶及应付款数据。")}</p>
              </div>
              <StatusBadge status="Received" />
            </div>
            <div className="event-item">
              <span className="event-item__icon event-item__icon--success">
                <CheckCircle size={18} weight="fill" />
              </span>
              <div>
                <strong>offer.available</strong>
                <p>{t("LOOP evaluated the confirmed payable for the farmer.", "LOOP 已评估该奶农的确认应付款。")}</p>
              </div>
              <StatusBadge status="Received" />
            </div>
            <div className="event-item">
              <span
                className={`event-item__icon${latestAdvance ? " event-item__icon--success" : ""}`}
              >
                {latestAdvance ? (
                  <CheckCircle size={18} weight="fill" />
                ) : (
                  <Clock size={18} />
                )}
              </span>
              <div>
                <strong>loan.disbursed</strong>
                <p>
                  {latestAdvance
                    ? t(`${latestAdvance.id} callback linked to ${farmer?.name}.`, `${latestAdvance.id} 回调已关联至 ${farmer?.name}。`)
                    : t("Waiting for a farmer to opt in through USSD.", "等待奶农通过 USSD 主动申请。")}
                </p>
              </div>
              <StatusBadge status={latestAdvance ? "Received" : "Pending"} />
            </div>
            <div className="event-item">
              <span className="event-item__icon">
                <Clock size={18} />
              </span>
              <div>
                <strong>repayment.completed</strong>
                <p>{t("Sent after the cooperative check-off is reconciled.", "合作社完成代扣对账后发送。")}</p>
              </div>
              <StatusBadge
                status={latestAdvance?.status === "Repaid" ? "Received" : "Pending"}
              />
            </div>
          </div>
        </section>

        <section className="surface payload-panel">
          <div className="section-heading">
            <div>
              <h2>{t("Latest callback", "最新回调")}</h2>
              <p>{t("The real contract remains subject to LOOP API documentation.", "真实接口契约仍以 LOOP API 文档为准。")}</p>
            </div>
          </div>
          {callbackPayload ? (
            <pre aria-label={t("Sample callback payload", "回调载荷示例")}>
              {JSON.stringify(callbackPayload, null, 2)}
            </pre>
          ) : (
            <div className="payload-empty">
              <WarningCircle size={34} />
              <strong>{t("No callback received", "尚未收到回调")}</strong>
              <p>{t("Complete a USSD request to populate this panel.", "完成一次 USSD 申请后，此面板将显示回调数据。")}</p>
              <Button appearance="secondary" onClick={() => navigate("/ussd")}>
                {t("Open USSD", "打开 USSD")}
              </Button>
            </div>
          )}
        </section>
      </div>

      <div className="contract-note">
        <WarningCircle size={20} weight="fill" />
        <p>
          {t("AOC meaning, endpoint direction, field names, status values, idempotency, and retry behavior must be confirmed from LOOP's formal API documentation.", "AOC 的含义、接口方向、字段名、状态值、幂等和重试机制，均需以 LOOP 正式 API 文档确认。")}
        </p>
      </div>
    </div>
  );
}
