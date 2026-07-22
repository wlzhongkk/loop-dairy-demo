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
import { useLanguage } from "../i18n/LanguageContext";

type UssdStep = "menu" | "offer" | "confirm" | "success";

function formatKes(value: number) {
  return `KES ${value.toLocaleString("en-KE")}`;
}

export function UssdPage() {
  const { state, getEligibleAdvance, requestAdvance } = useDemo();
  const { t } = useLanguage();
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
    () => state.farmers.filter(
      (item) =>
        item.kycStatus === "Verified" &&
        item.cooperativeId === state.cooperatives[0]?.id,
    ),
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
          ? t(requestError.message, "申请金额超过当前演示可用额度。")
          : t("The request could not be completed.", "无法完成申请。"),
      );
    }
  }

  return (
    <div className="page">
      <PageHeader
        title={t("Let the farmer opt in through USSD", "让奶农通过 USSD 主动申请")}
        description={t("The farmer chooses whether to wait for the full settlement or receive part of the confirmed payable earlier.", "奶农可以选择等待全额结算，也可以提前获得部分已确认应付款。")}
      />

      <div className="experience-grid experience-grid--ussd">
        <div className="phone-stage phone-stage--feature">
          <PhoneFrame label={t("Farmer USSD simulation", "奶农 USSD 模拟")} variant="feature-phone">
            <div className="ussd-screen">
              <div className="ussd-screen__status">
                <span>{t("LOOP Farmer Advance", "LOOP 奶农垫款")}</span>
                <span>*642#</span>
              </div>

              {step === "menu" ? (
                <div className="ussd-content">
                  <p>{t(`Welcome ${farmer.name.split(" ")[0]}.`, `欢迎，${farmer.name.split(" ")[0]}。`)}</p>
                  <p>{t("Select an option:", "请选择：")}</p>
                  <button type="button" onClick={() => setStep("offer")}>
                    <b>1</b> {t("View milk balance", "查看奶款余额")}
                  </button>
                  <button type="button" onClick={() => setStep("offer")}>
                    <b>2</b> {t("Request advance", "申请垫款")}
                  </button>
                  <button type="button">
                    <b>0</b> {t("Exit", "退出")}
                  </button>
                </div>
              ) : null}

              {step === "offer" ? (
                <div className="ussd-content">
                  <p>{t("Your confirmed milk payable:", "您的确认奶款应付：")}</p>
                  <strong>{formatKes(farmer.monthlyPayable)}</strong>
                  <p>{t("Available advance:", "可用垫款：")}</p>
                  <strong>{formatKes(eligible)}</strong>
                  <button type="button" onClick={() => setStep("confirm")}>
                    <b>1</b> {t("Request an amount", "申请金额")}
                  </button>
                  <button type="button" onClick={() => setStep("menu")}>
                    <b>0</b> {t("Back", "返回")}
                  </button>
                </div>
              ) : null}

              {step === "confirm" ? (
                <div className="ussd-content">
                  <p>{t(`Request: ${formatKes(numericAmount)}`, `申请金额：${formatKes(numericAmount)}`)}</p>
                  <p>{t(`Facility fee: ${formatKes(fee)}`, `服务费：${formatKes(fee)}`)}</p>
                  <p>{t(`You receive: ${formatKes(net)}`, `实际到账：${formatKes(net)}`)}</p>
                  <p>{t(`Check-off amount: ${formatKes(numericAmount)}`, `代扣金额：${formatKes(numericAmount)}`)}</p>
                  {error ? <span className="ussd-error">{error}</span> : null}
                  <button type="button" onClick={confirmAdvance}>
                    <b>1</b> {t("Accept terms", "接受条款")}
                  </button>
                  <button type="button" onClick={() => setStep("offer")}>
                    <b>0</b> {t("Cancel", "取消")}
                  </button>
                </div>
              ) : null}

              {step === "success" && completedAdvance ? (
                <div className="ussd-content ussd-content--success" role="status">
                  <CheckCircle size={28} weight="fill" />
                  <strong>{t("Request successful", "申请成功")}</strong>
                  <p>{t(`${formatKes(completedAdvance.netDisbursed)} sent.`, `已发放 ${formatKes(completedAdvance.netDisbursed)}。`)}</p>
                  <p>{t(`Reference: ${completedAdvance.id}`, `编号：${completedAdvance.id}`)}</p>
                  <button type="button" onClick={() => setStep("menu")}>
                    <b>0</b> {t("Finish", "完成")}
                  </button>
                </div>
              ) : null}
            </div>
          </PhoneFrame>
        </div>

        <aside className="ussd-control-panel">
          <div className="experience-notes__lead">
            <span>{t("Farmer channel", "奶农渠道")}</span>
            <h2>{t("A simple choice on a basic phone.", "用功能机即可完成简单选择。")}</h2>
            <p>
              {t("USSD does not require mobile internet. It still requires a phone and cellular network access.", "USSD 不需要移动互联网，但仍需要手机和基础蜂窝网络信号。")}
            </p>
          </div>

          <div className="surface ussd-controls">
            <Field label={t("Demo farmer", "演示奶农")}>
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
              label={t("Requested amount", "申请金额")}
              hint={
                completedAdvance
                  ? t(`Remaining available after this request: ${formatKes(eligible)}`, `本次申请后剩余可用：${formatKes(eligible)}`)
                  : t(`Maximum available: ${formatKes(eligible)}`, `最高可用：${formatKes(eligible)}`)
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
                <small>{t("Requested advance", "申请垫款")}</small>
                <strong>{formatKes(numericAmount)}</strong>
              </span>
              <span>
                <small>{t("Facility fee", "服务费")}</small>
                <strong>{formatKes(fee)}</strong>
              </span>
              <span>
                <small>{t("Net disbursement", "净放款")}</small>
                <strong>{formatKes(net)}</strong>
              </span>
            </div>
          </div>

          <div className="assumption-note">
            <Info size={20} weight="fill" />
            <div>
              <strong>{t("Demo assumption", "演示假设")}</strong>
              <p>
                {t("This prototype models the 5% facility fee as an upfront deduction. LOOP's written product rule must confirm the final treatment.", "本原型将 5% 服务费建模为放款时前置扣除；最终处理方式需由 LOOP 书面产品规则确认。")}
              </p>
            </div>
          </div>

          {completedAdvance ? (
            <Button
              appearance="primary"
              icon={<ArrowRight size={17} />}
              iconPosition="after"
              onClick={() => navigate("/loop/integration")}
            >
              {t("Inspect LOOP callback", "查看 LOOP 回调")}
            </Button>
          ) : (
            <Button
              appearance="secondary"
              icon={<Phone size={17} />}
              onClick={() => setStep("offer")}
            >
              {t("Jump to offer", "直接查看方案")}
            </Button>
          )}
        </aside>
      </div>
    </div>
  );
}
