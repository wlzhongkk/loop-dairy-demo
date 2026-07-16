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

function formatKes(value: number) {
  return `KES ${value.toLocaleString("en-KE")}`;
}

export function SettlementPage() {
  const { state, settleFarmer } = useDemo();
  const eligibleFarmers = useMemo(
    () =>
      state.farmers.filter((farmer) =>
        state.advances.some((advance) => advance.farmerId === farmer.id),
      ),
    [state.advances, state.farmers],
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
        title="Run check-off before paying the farmer balance"
        description="The cooperative reconciles LOOP principal against the confirmed payable, then releases the remaining milk proceeds."
      />

      {eligibleFarmers.length === 0 ? (
        <section className="surface empty-state">
          <Receipt size={50} />
          <h2>No advance is ready for settlement</h2>
          <p>Create a farmer advance through the USSD demo first.</p>
          <Button appearance="primary" onClick={() => window.location.assign("#/ussd")}>
            Open farmer USSD
          </Button>
        </section>
      ) : (
        <>
          <section className="settlement-selector">
            <Field label="Farmer settlement">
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
                  <span>Farmer statement</span>
                  <h2>{farmer?.name}</h2>
                  <p>July 2026 settlement cycle</p>
                </div>
                <div className="statement-mark">GD</div>
              </div>

              <div className="statement-lines">
                <div>
                  <span>Confirmed milk payable</span>
                  <strong>{formatKes(originalPayable)}</strong>
                </div>
                <div>
                  <span>LOOP advance principal</span>
                  <strong className="deduction">-{formatKes(advances.reduce((sum, item) => sum + item.grossAmount, 0))}</strong>
                </div>
                <div>
                  <span>Other cooperative deductions</span>
                  <strong>{formatKes(0)}</strong>
                </div>
              </div>

              <div className="statement-total">
                <span>Balance paid by cooperative</span>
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
                  <h2>Reconciliation summary</h2>
                  <p>How the farmer&apos;s cash outcome is assembled.</p>
                </div>
              </div>

              <div className="reconciliation-metrics">
                <div>
                  <span>Net received upfront</span>
                  <strong>{formatKes(netUpfront)}</strong>
                </div>
                <div>
                  <span>Facility fee withheld upfront</span>
                  <strong>{formatKes(fees)}</strong>
                </div>
                <div>
                  <span>Cooperative pays at settlement</span>
                  <strong>{formatKes(settled ? currentPayable : farmerSettlement)}</strong>
                </div>
                <div className="reconciliation-metrics__total">
                  <span>Total cash received by farmer</span>
                  <strong>
                    {formatKes(netUpfront + (settled ? currentPayable : farmerSettlement))}
                  </strong>
                </div>
              </div>

              <div className="assumption-note assumption-note--compact">
                <Info size={19} weight="fill" />
                <p>
                  Fee handling is a demo assumption. Other cooperative
                  deductions are intentionally set to zero until real rules are
                  supplied.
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
                {settled ? "Reconciliation completed" : "Run check-off and reconcile"}
              </Button>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
