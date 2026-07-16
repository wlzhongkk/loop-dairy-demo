import {
  ArrowRight,
  Bank,
  CheckCircle,
  Info,
  Phone,
} from "@phosphor-icons/react";
import { Button, Field, Input, Select } from "@fluentui/react-components";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { PhoneFrame } from "../components/PhoneFrame";
import { useDemo } from "../store/DemoContext";
import type { Advance } from "../types";

type UssdStep = "menu" | "offer" | "confirm" | "success";

function formatKes(value: number) {
  return `KES ${value.toLocaleString("en-KE")}`;
}

export function UssdPage() {
  const { state, getEligibleAdvance, requestAdvance } = useDemo();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedFarmerId = searchParams.get("farmer");
  const defaultFarmer =
    state.farmers.find(
      (item) => item.id === requestedFarmerId && item.kycStatus === "Verified",
    ) ?? state.farmers.find((item) => item.kycStatus === "Verified")!;
  const [farmerId, setFarmerId] = useState(defaultFarmer.id);
  const [step, setStep] = useState<UssdStep>("menu");
  const [amount, setAmount] = useState("3000");
  const [completedAdvance, setCompletedAdvance] = useState<Advance | null>(null);
  const [error, setError] = useState("");

  const farmer = state.farmers.find((item) => item.id === farmerId)!;
  const eligible = getEligibleAdvance(farmerId);
  const numericAmount = Number(amount) || 0;
  const fee = Math.round(numericAmount * 0.05);
  const net = numericAmount - fee;

  const selectableFarmers = useMemo(
    () => state.farmers.filter((item) => item.kycStatus === "Verified"),
    [state.farmers],
  );

  useEffect(() => {
    setStep("menu");
    setCompletedAdvance(null);
    setError("");
    setAmount(String(Math.min(3000, getEligibleAdvance(farmerId))));
  }, [farmerId]);

  function confirmAdvance() {
    try {
      const advance = requestAdvance(farmerId, numericAmount);
      setCompletedAdvance(advance);
      setStep("success");
      setError("");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "The request could not be completed.",
      );
    }
  }

  return (
    <div className="page">
      <PageHeader
        title="Let the farmer opt in through USSD"
        description="The farmer chooses whether to wait for the full settlement or receive part of the confirmed payable earlier."
      />

      <div className="experience-grid experience-grid--ussd">
        <div className="phone-stage phone-stage--feature">
          <PhoneFrame label="Farmer USSD simulation" variant="feature-phone">
            <div className="ussd-screen">
              <div className="ussd-screen__status">
                <span>LOOP Farmer Advance</span>
                <span>*642#</span>
              </div>

              {step === "menu" ? (
                <div className="ussd-content">
                  <p>Welcome {farmer.name.split(" ")[0]}.</p>
                  <p>Select an option:</p>
                  <button type="button" onClick={() => setStep("offer")}>
                    <b>1</b> View milk balance
                  </button>
                  <button type="button" onClick={() => setStep("offer")}>
                    <b>2</b> Request advance
                  </button>
                  <button type="button">
                    <b>0</b> Exit
                  </button>
                </div>
              ) : null}

              {step === "offer" ? (
                <div className="ussd-content">
                  <p>Your confirmed milk payable:</p>
                  <strong>{formatKes(farmer.monthlyPayable)}</strong>
                  <p>Available advance:</p>
                  <strong>{formatKes(eligible)}</strong>
                  <button type="button" onClick={() => setStep("confirm")}>
                    <b>1</b> Request an amount
                  </button>
                  <button type="button" onClick={() => setStep("menu")}>
                    <b>0</b> Back
                  </button>
                </div>
              ) : null}

              {step === "confirm" ? (
                <div className="ussd-content">
                  <p>Request: {formatKes(numericAmount)}</p>
                  <p>Facility fee: {formatKes(fee)}</p>
                  <p>You receive: {formatKes(net)}</p>
                  <p>Check-off amount: {formatKes(numericAmount)}</p>
                  {error ? <span className="ussd-error">{error}</span> : null}
                  <button type="button" onClick={confirmAdvance}>
                    <b>1</b> Accept terms
                  </button>
                  <button type="button" onClick={() => setStep("offer")}>
                    <b>0</b> Cancel
                  </button>
                </div>
              ) : null}

              {step === "success" && completedAdvance ? (
                <div className="ussd-content ussd-content--success" role="status">
                  <CheckCircle size={28} weight="fill" />
                  <strong>Request successful</strong>
                  <p>{formatKes(completedAdvance.netDisbursed)} sent.</p>
                  <p>Reference: {completedAdvance.id}</p>
                  <button type="button" onClick={() => setStep("menu")}>
                    <b>0</b> Finish
                  </button>
                </div>
              ) : null}
            </div>
          </PhoneFrame>
        </div>

        <aside className="ussd-control-panel">
          <div className="experience-notes__lead">
            <span>Farmer channel</span>
            <h2>A simple choice on a basic phone.</h2>
            <p>
              USSD does not require mobile internet. It still requires a phone
              and cellular network access.
            </p>
          </div>

          <div className="surface ussd-controls">
            <Field label="Demo farmer">
              <Select
                value={farmerId}
                onChange={(event) => setFarmerId(event.target.value)}
              >
                {selectableFarmers.map((item) => (
                  <option value={item.id} key={item.id}>
                    {item.name}, {item.memberNumber}
                  </option>
                ))}
              </Select>
            </Field>
            <Field
              label="Requested amount"
              hint={
                completedAdvance
                  ? `Remaining available after this request: ${formatKes(eligible)}`
                  : `Maximum available: ${formatKes(eligible)}`
              }
            >
              <Input
                value={amount}
                onChange={(_, data) => setAmount(data.value)}
                type="number"
                min={1}
                max={eligible}
                contentBefore="KES"
                disabled={Boolean(completedAdvance)}
              />
            </Field>

            <div className="offer-breakdown">
              <span>
                <small>Requested advance</small>
                <strong>{formatKes(numericAmount)}</strong>
              </span>
              <span>
                <small>Facility fee</small>
                <strong>{formatKes(fee)}</strong>
              </span>
              <span>
                <small>Net disbursement</small>
                <strong>{formatKes(net)}</strong>
              </span>
            </div>
          </div>

          <div className="assumption-note">
            <Info size={20} weight="fill" />
            <div>
              <strong>Demo assumption</strong>
              <p>
                This prototype models the 5% facility fee as an upfront
                deduction. LOOP&apos;s written product rule must confirm the final
                treatment.
              </p>
            </div>
          </div>

          {completedAdvance ? (
            <Button
              appearance="primary"
              icon={<ArrowRight size={17} />}
              iconPosition="after"
              onClick={() => navigate("/loop-integration")}
            >
              Inspect LOOP callback
            </Button>
          ) : (
            <Button
              appearance="secondary"
              icon={<Phone size={17} />}
              onClick={() => setStep("offer")}
            >
              Jump to offer
            </Button>
          )}
        </aside>
      </div>
    </div>
  );
}
