import {
  ArrowRight,
  Bank,
  CheckCircle,
  Clock,
  Drop,
  Receipt,
  Sparkle,
  WarningCircle,
} from "@phosphor-icons/react";
import { Button } from "@fluentui/react-components";
import { useNavigate } from "react-router-dom";
import { Metric } from "../components/Metric";
import { PageHeader } from "../components/PageHeader";
import { StatusBadge } from "../components/StatusBadge";
import { useDemo } from "../store/DemoContext";
import {
  localizeActivityDetail,
  localizeActivityTitle,
  localizeRoute,
  useLanguage,
} from "../i18n/LanguageContext";

function formatKes(value: number) {
  return `KES ${value.toLocaleString("en-KE")}`;
}

export function OverviewPage() {
  const { state } = useDemo();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const pending = state.collections.filter(
    (item) => item.status === "Pending verification",
  );
  const confirmedToday = state.collections.filter(
    (item) => item.status === "Confirmed",
  );
  const grossPayable = state.farmers.reduce(
    (sum, farmer) => sum + farmer.monthlyPayable,
    0,
  );
  const outstanding = state.advances
    .filter((item) => item.status === "Disbursed")
    .reduce((sum, item) => sum + item.grossAmount, 0);

  return (
    <div className="page">
      <PageHeader
        title={t("Morning operations at a glance", "早间运营一目了然")}
        description={t(
          "Follow each milk delivery from field capture to a verified payable and a recoverable farmer advance.",
          "从现场收奶开始，跟踪每笔交付，直至形成已确认应付款和可回收的奶农垫款。",
        )}
        actions={
          <Button
            appearance="primary"
            icon={<ArrowRight size={17} />}
            iconPosition="after"
            onClick={() => navigate("/collections")}
          >
            {t("Start demo flow", "开始演示流程")}
          </Button>
        }
      />

      <section className="ai-overview-strip">
        <div className="ai-overview-strip__icon">
          <Sparkle size={20} weight="fill" />
        </div>
        <div>
          <strong>{t("Smart exception center: turn live data into priorities", "智能异常中心：把实时数据转化为行动优先级")}</strong>
          <span>{t("Surface verification backlogs, KYC blockers, and quantity patterns with evidence—not automated credit decisions.", "基于证据提示复核积压、KYC 阻塞和数量差异，但不替代金融决策。")}</span>
        </div>
        <Button
          appearance="subtle"
          icon={<ArrowRight size={16} />}
          iconPosition="after"
          onClick={() => navigate("/ai-workbench")}
        >
          {t("Open exception center", "打开智能异常中心")}
        </Button>
      </section>

      <section className="metrics-grid" aria-label={t("Key metrics", "核心指标")}>
        <Metric
          label={t("Collected today", "今日收奶")}
          value={`${state.collections.reduce((sum, item) => sum + item.fieldLitres, 0)} L`}
          detail={t(`${state.collections.length} field records`, `${state.collections.length} 条现场记录`)}
          icon={<Drop size={21} weight="fill" />}
        />
        <Metric
          label={t("Awaiting verification", "等待复核")}
          value={String(pending.length)}
          detail={t("Office review required", "需要办公室审核")}
          icon={<Clock size={21} />}
        />
        <Metric
          label={t("Farmer payables", "奶农应付款")}
          value={formatKes(grossPayable)}
          detail={t("Current sample cycle", "当前示例周期")}
          icon={<Receipt size={21} />}
        />
        <Metric
          label={t("Outstanding advances", "未结清垫款")}
          value={formatKes(outstanding)}
          detail={t(
            `${state.advances.filter((item) => item.status === "Disbursed").length} active loans`,
            `${state.advances.filter((item) => item.status === "Disbursed").length} 笔在贷垫款`,
          )}
          icon={<Bank size={21} />}
        />
      </section>

      <div className="overview-grid">
        <section className="surface process-surface">
          <div className="section-heading">
            <div>
              <h2>{t("Today's milk flow", "今日收奶流程")}</h2>
              <p>{t("The normal path is visible as one continuous operating chain.", "正常路径以一条连续的运营链呈现。")}</p>
            </div>
            <span className="section-count">{t(`${state.collections.length} records`, `${state.collections.length} 条记录`)}</span>
          </div>

          <div className="process-rail">
            <div className="process-step process-step--complete">
              <span className="process-step__number">1</span>
              <div>
                <strong>{t("Field capture", "现场采集")}</strong>
                <span>{t(`${state.collections.length} records submitted`, `已提交 ${state.collections.length} 条记录`)}</span>
              </div>
            </div>
            <div className="process-step process-step--active">
              <span className="process-step__number">2</span>
              <div>
                <strong>{t("Cooperative verification", "合作社复核")}</strong>
                <span>{t(`${pending.length} need quantity and quality review`, `${pending.length} 条待数量和质量复核`)}</span>
              </div>
            </div>
            <div className="process-step">
              <span className="process-step__number">3</span>
              <div>
                <strong>{t("Payable confirmed", "应付款确认")}</strong>
                <span>{t(`${confirmedToday.length} records are finance-ready`, `${confirmedToday.length} 条记录可用于融资`)}</span>
              </div>
            </div>
            <div className="process-step">
              <span className="process-step__number">4</span>
              <div>
                <strong>{t("Farmer opt-in", "奶农主动申请")}</strong>
                <span>{t(`${state.advances.length} USSD requests completed`, `已完成 ${state.advances.length} 次 USSD 申请`)}</span>
              </div>
            </div>
            <div className="process-step">
              <span className="process-step__number">5</span>
              <div>
                <strong>{t("Check-off and reconcile", "代扣并对账")}</strong>
                <span>{t(`${state.settledFarmerIds.length} farmer cycles cleared`, `已结清 ${state.settledFarmerIds.length} 个奶农周期`)}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="surface action-surface">
          <div className="section-heading">
            <div>
              <h2>{t("Action queue", "待办队列")}</h2>
              <p>{t("Only items that need a cooperative decision.", "这里只显示需要合作社作出决定的事项。")}</p>
            </div>
          </div>

          <div className="action-list">
            {pending.length > 0 ? (
              pending.slice(0, 3).map((collection) => {
                const farmer = state.farmers.find(
                  (item) => item.id === collection.farmerId,
                );
                return (
                  <button
                    className="action-row"
                    type="button"
                    key={collection.id}
                    onClick={() => navigate(`/coop/collections/review?collection=${collection.id}&stage=reweigh`)}
                  >
                    <span className="action-row__icon action-row__icon--warning">
                      <WarningCircle size={19} />
                    </span>
                    <span>
                      <strong>{farmer?.name}</strong>
                      <small>
                        {t(
                          `${collection.fieldLitres} L from ${collection.route}`,
                          `${localizeRoute(collection.route, language)} · ${collection.fieldLitres} 升`,
                        )}
                      </small>
                    </span>
                    <ArrowRight size={17} />
                  </button>
                );
              })
            ) : (
              <div className="compact-empty">
                <CheckCircle size={24} weight="fill" />
                <strong>{t("Verification queue is clear", "复核队列已清空")}</strong>
                <span>{t("New field records will appear here.", "新的现场记录会显示在这里。")}</span>
              </div>
            )}

            {state.advances.some((item) => item.status === "Disbursed") ? (
              <button
                className="action-row"
                type="button"
                onClick={() => navigate("/coop/payables?view=batches")}
              >
                <span className="action-row__icon">
                  <Bank size={19} />
                </span>
                <span>
                  <strong>{t("Review settlement batch", "审核结算批次")}</strong>
                  <small>{t("Automatic check-offs are ready for allocation approval.", "系统自动生成的代扣已进入分配审批。")}</small>
                </span>
                <ArrowRight size={17} />
              </button>
            ) : null}
          </div>
        </section>
      </div>

      <section className="surface activity-surface">
        <div className="section-heading">
          <div>
            <h2>{t("Recent activity", "最近动态")}</h2>
            <p>{t("Every important handoff is recorded for audit and follow-up.", "每次重要交接都会留下记录，便于审计和跟进。")}</p>
          </div>
        </div>
        <div className="activity-table" role="table" aria-label={t("Recent activity", "最近动态")}>
          {state.activities.slice(0, 6).map((activity) => (
            <div className="activity-table__row" role="row" key={activity.id}>
              <span className="activity-time" role="cell">
                {activity.timestamp}
              </span>
              <span className="activity-main" role="cell">
                <strong>{localizeActivityTitle(activity.title, language)}</strong>
                <small>{localizeActivityDetail(activity.detail, language)}</small>
              </span>
              <span role="cell">
                <StatusBadge
                  status={
                    activity.type === "advance"
                      ? "Disbursed"
                      : activity.type === "settlement"
                        ? "Repaid"
                        : activity.type === "verification"
                          ? "Confirmed"
                          : "Synced"
                  }
                />
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
