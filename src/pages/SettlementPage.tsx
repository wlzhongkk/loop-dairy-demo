import {
  ArrowRight,
  CheckCircle,
  Info,
  Receipt,
} from "@phosphor-icons/react";
import { Button, Field, Select } from "@fluentui/react-components";
import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "../components/PageHeader";
import { StatusBadge } from "../components/StatusBadge";
import { useDemo } from "../store/DemoContext";
import { useLanguage } from "../i18n/LanguageContext";

function formatKes(value: number) {
  return `KES ${value.toLocaleString("en-KE")}`;
}

export function SettlementPage() {
  const { state, settleFarmer } = useDemo();
  const { t } = useLanguage();
  const eligibleFarmers = useMemo(
    () =>
      state.farmers.filter((farmer) =>
        farmer.cooperativeId === state.cooperatives[0]?.id &&
        state.advances.some((advance) => advance.farmerId === farmer.id),
      ),
    [state.advances, state.cooperatives, state.farmers],
  );
  const [farmerId, setFarmerId] = useState(eligibleFarmers[0]?.id ?? "");

  useEffect(() => {
    if (!farmerId && eligibleFarmers[0]) {
      setFarmerId(eligibleFarmers[0].id);
    }
  }, [eligibleFarmers, farmerId]);

  const farmer = state.farmers.find((item) => item.id === farmerId);
  const advances = state.advances.filter((item) => item.farmerId === farmerId);
  const outstanding = advances
    .filter((item) => item.status === "Disbursed")
    .reduce((sum, item) => sum + item.grossAmount, 0);
  const fees = advances.reduce((sum, item) => sum + item.facilityFee, 0);
  const netUpfront = advances.reduce((sum, item) => sum + item.netDisbursed, 0);
  const settled = state.settledFarmerIds.includes(farmerId);
  const currentPayable = farmer?.monthlyPayable ?? 0;
  const originalPayable = settled ? currentPayable + advances.reduce((sum, item) => sum + item.grossAmount, 0) : currentPayable;
  const farmerSettlement = Math.max(0, originalPayable - outstanding);

  return (
    <div className="page">
      <PageHeader
        title={t("Run check-off before paying the farmer balance", "支付奶农余额前完成代扣")}
        description={t("The cooperative reconciles LOOP principal against the confirmed payable, then releases the remaining milk proceeds.", "合作社用已确认应付款核对 LOOP 垫款本金，随后向奶农支付剩余奶款。")}
      />

      {eligibleFarmers.length === 0 ? (
        <section className="surface empty-state">
          <Receipt size={50} />
          <h2>{t("No advance is ready for settlement", "暂无可结算垫款")}</h2>
          <p>{t("Create a farmer advance through the USSD demo first.", "请先通过 USSD 演示创建一笔奶农垫款。")}</p>
          <Button appearance="primary" onClick={() => window.location.assign("#/farmer/ussd")}>
            {t("Open farmer USSD", "打开奶农 USSD")}
          </Button>
        </section>
      ) : (
        <>
          <section className="settlement-selector">
            <Field label={t("Farmer settlement", "奶农结算")}>
              <Select
                value={farmerId}
                onChange={(event) => setFarmerId(event.target.value)}
              >
                {eligibleFarmers.map((item) => (
                  <option value={item.id} key={item.id}>
                    {item.name}, {item.memberNumber}
                  </option>
                ))}
              </Select>
            </Field>
            <StatusBadge status={settled ? "Repaid" : "Disbursed"} />
          </section>

          <div className="settlement-grid">
            <section className="surface statement-panel">
              <div className="statement-header">
                <div>
                  <span>{t("Farmer statement", "奶农结算单")}</span>
                  <h2>{farmer?.name}</h2>
                  <p>{t("July 2026 settlement cycle", "2026 年 7 月结算周期")}</p>
                </div>
                <div className="statement-mark">GD</div>
              </div>

              <div className="statement-lines">
                <div>
                  <span>{t("Confirmed milk payable", "确认奶款应付")}</span>
                  <strong>{formatKes(originalPayable)}</strong>
                </div>
                <div>
                  <span>{t("LOOP advance principal", "LOOP 垫款本金")}</span>
                  <strong className="deduction">-{formatKes(advances.reduce((sum, item) => sum + item.grossAmount, 0))}</strong>
                </div>
                <div>
                  <span>{t("Other cooperative deductions", "其他合作社扣款")}</span>
                  <strong>{formatKes(0)}</strong>
                </div>
              </div>

              <div className="statement-total">
                <span>{t("Balance paid by cooperative", "合作社支付余额")}</span>
                <strong>
                  {formatKes(
                    settled
                      ? currentPayable
                      : Math.max(0, originalPayable - outstanding),
                  )}
                </strong>
              </div>
            </section>

            <section className="surface reconciliation-panel">
              <div className="section-heading">
                <div>
                  <h2>{t("Reconciliation summary", "对账汇总")}</h2>
                  <p>{t("How the farmer's cash outcome is assembled.", "奶农最终现金收入的组成。")}</p>
                </div>
              </div>

              <div className="reconciliation-metrics">
                <div>
                  <span>{t("Net received upfront", "前期净到账")}</span>
                  <strong>{formatKes(netUpfront)}</strong>
                </div>
                <div>
                  <span>{t("Facility fee withheld upfront", "前置扣除服务费")}</span>
                  <strong>{formatKes(fees)}</strong>
                </div>
                <div>
                  <span>{t("Cooperative pays at settlement", "合作社结算支付")}</span>
                  <strong>{formatKes(settled ? currentPayable : farmerSettlement)}</strong>
                </div>
                <div className="reconciliation-metrics__total">
                  <span>{t("Total cash received by farmer", "奶农累计收到现金")}</span>
                  <strong>
                    {formatKes(netUpfront + (settled ? currentPayable : farmerSettlement))}
                  </strong>
                </div>
              </div>

              <div className="assumption-note assumption-note--compact">
                <Info size={19} weight="fill" />
                <p>
                  {t("Fee handling is a demo assumption. Other cooperative deductions are intentionally set to zero until real rules are supplied.", "费用处理属于演示假设。在获得真实规则前，其他合作社扣款暂设为零。")}
                </p>
              </div>

              <Button
                appearance="primary"
                size="large"
                icon={settled ? <CheckCircle size={18} /> : <ArrowRight size={18} />}
                iconPosition="after"
                disabled={settled || outstanding === 0}
                onClick={() => settleFarmer(farmerId)}
              >
                {settled ? t("Reconciliation completed", "对账已完成") : t("Run check-off and reconcile", "执行代扣并对账")}
              </Button>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
