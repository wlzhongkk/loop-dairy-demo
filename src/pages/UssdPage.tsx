import {
  ArrowRight,
  CheckCircle,
  IdentificationCard,
  Info,
  Phone,
  ShieldCheck,
  UserCircle,
  WarningCircle,
} from "@phosphor-icons/react";
import { Button, Field, Input, Select } from "@fluentui/react-components";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { PhoneFrame } from "../components/PhoneFrame";
import { useDemo } from "../store/DemoContext";
import type { Advance } from "../types";
import { useLanguage } from "../i18n/LanguageContext";

type UssdStep =
  | "onboarding-intro"
  | "onboarding-consent"
  | "onboarding-verify"
  | "onboarding-result"
  | "menu"
  | "offer"
  | "confirm"
  | "success";

function formatKes(value: number) {
  return `KES ${value.toLocaleString("en-KE")}`;
}

export function UssdPage() {
  const { state, getEligibleAdvance, requestAdvance } = useDemo();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const onboardingMode = searchParams.get("flow") === "onboarding";
  const requestedFarmerId = searchParams.get("farmer");
  const cooperativeFarmers = state.farmers.filter(
    (item) => item.cooperativeId === state.cooperatives[0]?.id,
  );
  const defaultFarmer =
    cooperativeFarmers.find((item) => item.id === requestedFarmerId) ??
    (onboardingMode
      ? cooperativeFarmers.find((item) => item.kycStatus === "Pending")
      : cooperativeFarmers.find((item) => item.kycStatus === "Verified")) ??
    cooperativeFarmers[0];

  const [farmerId, setFarmerId] = useState(defaultFarmer.id);
  const [step, setStep] = useState<UssdStep>(onboardingMode ? "onboarding-intro" : "menu");
  const [amount, setAmount] = useState("3000");
  const [completedAdvance, setCompletedAdvance] = useState<Advance | null>(null);
  const [error, setError] = useState("");

  const farmer = state.farmers.find((item) => item.id === farmerId)!;
  const eligible = getEligibleAdvance(farmerId);
  const numericAmount = Number(amount) || 0;
  const fee = Math.round(numericAmount * 0.05);
  const net = numericAmount - fee;

  const selectableFarmers = useMemo(
    () =>
      cooperativeFarmers.filter((item) =>
        onboardingMode ? true : item.kycStatus === "Verified",
      ),
    [cooperativeFarmers, onboardingMode],
  );

  useEffect(() => {
    setStep(onboardingMode ? "onboarding-intro" : "menu");
    setCompletedAdvance(null);
    setError("");
    setAmount(String(Math.min(3000, getEligibleAdvance(farmerId))));
  }, [farmerId, onboardingMode]);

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

  const onboardingResult = farmer.kycStatus === "Verified"
    ? "active"
    : farmer.kycStatus === "Suspended"
      ? "documents"
      : "review";

  return (
    <div className="page">
      <PageHeader
        title={
          onboardingMode
            ? t("Farmer consent and LOOP service activation", "奶农本人授权与 LOOP 服务开通")
            : t("Farmer advance through cooperative USSD", "通过合作社 USSD 申请奶农垫款")
        }
        description={
          onboardingMode
            ? t(
                "The farmer personally accepts data sharing before LOOP performs customer matching and KYC.",
                "奶农本人先确认金融服务和数据共享授权，再由 LOOP 完成客户匹配与 KYC。",
              )
            : t(
                "KiliMax passes the farmer's instruction to LOOP; LOOP retains offer, lending and disbursement decisions.",
                "KiliMax 将奶农指令传给 LOOP；Offer、贷款和放款决策仍由 LOOP 负责。",
              )
        }
      />

      <div className="experience-grid experience-grid--ussd">
        <div className="phone-stage phone-stage--feature">
          <PhoneFrame label={t("Farmer USSD simulation", "奶农 USSD 模拟")} variant="feature-phone">
            <div className="ussd-screen">
              <div className="ussd-screen__status">
                <span>Githunguri Dairy</span>
                <span>*642#</span>
              </div>

              {step === "onboarding-intro" ? (
                <div className="ussd-content">
                  <p><b>{t("Activate LOOP financial services", "开通 LOOP 金融服务")}</b></p>
                  <p>{t(`Hello ${farmer.name.split(" ")[0]}. Your cooperative has invited you to activate LOOP services.`, `您好，${farmer.name.split(" ")[0]}。合作社邀请您开通 LOOP 金融服务。`)}</p>
                  <p>{t("You can review available finance after activation. No loan will be created now.", "开通后可查看可用融资方案，本步骤不会直接产生贷款。")}</p>
                  <button type="button" onClick={() => setStep("onboarding-consent")}><b>1</b> {t("Review and continue", "查看并继续")}</button>
                  <button type="button"><b>0</b> {t("Decline and exit", "拒绝并退出")}</button>
                </div>
              ) : null}

              {step === "onboarding-consent" ? (
                <div className="ussd-content">
                  <p><b>{t("Your authorization", "您的授权")}</b></p>
                  <p>{t("KiliMax will share with LOOP:", "KiliMax 将向 LOOP 提供：")}</p>
                  <p>{t("Member number, name, verified mobile, payment reference and confirmed milk payable.", "会员编号、姓名、验证手机号、收款信息和已确认奶款。")}</p>
                  <p>{t("LOOP uses this information for customer matching, KYC and finance evaluation.", "LOOP 将用于客户匹配、KYC 和融资评估。")}</p>
                  <button type="button" onClick={() => setStep("onboarding-verify")}><b>1</b> {t("I agree", "本人同意")}</button>
                  <button type="button" onClick={() => setStep("onboarding-intro")}><b>0</b> {t("Back", "返回")}</button>
                </div>
              ) : null}

              {step === "onboarding-verify" ? (
                <div className="ussd-content">
                  <p><b>{t("Confirm your mobile", "确认本人手机号")}</b></p>
                  <p>{farmer.phone}</p>
                  <p>{t("A one-time code has been sent to this number. Cooperative staff cannot confirm on your behalf.", "一次性验证码已发送至该号码，合作社人员不能代替本人确认。")}</p>
                  <button type="button" onClick={() => setStep("onboarding-result")}><b>1</b> {t("Confirm with OTP", "输入验证码并确认")}</button>
                  <button type="button" onClick={() => setStep("onboarding-consent")}><b>0</b> {t("Back", "返回")}</button>
                </div>
              ) : null}

              {step === "onboarding-result" ? (
                <div className={`ussd-content ussd-content--${onboardingResult === "documents" ? "warning" : "success"}`} role="status">
                  {onboardingResult === "documents" ? <WarningCircle size={28} weight="fill" /> : <CheckCircle size={28} weight="fill" />}
                  <strong>
                    {onboardingResult === "active"
                      ? t("LOOP service is active", "LOOP 服务已开通")
                      : onboardingResult === "documents"
                        ? t("Additional information required", "需要补充资料")
                        : t("KYC submitted to LOOP", "KYC 已提交 LOOP")}
                  </strong>
                  <p>
                    {onboardingResult === "active"
                      ? t(`Customer reference: ${farmer.loopCustomerId}`, `客户编号：${farmer.loopCustomerId}`)
                      : onboardingResult === "documents"
                        ? t("Please contact the cooperative for assisted document collection. LOOP will make the final decision.", "请联系合作社协助补充资料，最终结果由 LOOP 决定。")
                        : t("LOOP is reviewing your details. The cooperative will show the returned status when available.", "LOOP 正在审核资料，结果返回后可在合作社渠道查看。")}
                  </p>
                  <p>{t("Reference: CST-0182", "授权编号：CST-0182")}</p>
                  <button type="button" onClick={() => setStep("onboarding-intro")}><b>0</b> {t("Finish", "完成")}</button>
                </div>
              ) : null}

              {step === "menu" ? (
                <div className="ussd-content">
                  <p><b>LOOP Farmer Advance</b></p>
                  <p>{t(`Welcome ${farmer.name.split(" ")[0]}.`, `欢迎，${farmer.name.split(" ")[0]}。`)}</p>
                  <p>{t("Select an option:", "请选择：")}</p>
                  <button type="button" onClick={() => setStep("offer")}><b>1</b> {t("View milk balance", "查看奶款余额")}</button>
                  <button type="button" onClick={() => setStep("offer")}><b>2</b> {t("Request advance", "申请垫款")}</button>
                  <button type="button"><b>0</b> {t("Exit", "退出")}</button>
                </div>
              ) : null}

              {step === "offer" ? (
                <div className="ussd-content">
                  <p>{t("Your confirmed milk payable:", "您的确认奶款应付：")}</p>
                  <strong>{formatKes(farmer.monthlyPayable)}</strong>
                  <p>{t("Available advance:", "可用垫款：")}</p>
                  <strong>{formatKes(eligible)}</strong>
                  <button type="button" onClick={() => setStep("confirm")}><b>1</b> {t("Request an amount", "申请金额")}</button>
                  <button type="button" onClick={() => setStep("menu")}><b>0</b> {t("Back", "返回")}</button>
                </div>
              ) : null}

              {step === "confirm" ? (
                <div className="ussd-content">
                  <p>{t(`Request: ${formatKes(numericAmount)}`, `申请金额：${formatKes(numericAmount)}`)}</p>
                  <p>{t(`Facility fee: ${formatKes(fee)}`, `服务费：${formatKes(fee)}`)}</p>
                  <p>{t(`Before transaction charge: ${formatKes(net)}`, `扣交易手续费前：${formatKes(net)}`)}</p>
                  <p>{t("Transaction charge: to be confirmed", "交易手续费：待确认")}</p>
                  <p>{t(`Check-off amount: ${formatKes(numericAmount)}`, `代扣金额：${formatKes(numericAmount)}`)}</p>
                  {error ? <span className="ussd-error">{error}</span> : null}
                  <button type="button" onClick={confirmAdvance}><b>1</b> {t("Accept terms", "接受条款")}</button>
                  <button type="button" onClick={() => setStep("offer")}><b>0</b> {t("Cancel", "取消")}</button>
                </div>
              ) : null}

              {step === "success" && completedAdvance ? (
                <div className="ussd-content ussd-content--success" role="status">
                  <CheckCircle size={28} weight="fill" />
                  <strong>{t("Request successful", "申请成功")}</strong>
                  <p>{t(`${formatKes(completedAdvance.netDisbursed)} before any confirmed transaction charge.`, `扣除待确认交易手续费前为 ${formatKes(completedAdvance.netDisbursed)}。`)}</p>
                  <p>{t(`Reference: ${completedAdvance.id}`, `编号：${completedAdvance.id}`)}</p>
                  <button type="button" onClick={() => setStep("menu")}><b>0</b> {t("Finish", "完成")}</button>
                </div>
              ) : null}
            </div>
          </PhoneFrame>
        </div>

        <aside className="ussd-control-panel">
          <div className="experience-notes__lead">
            <span>{onboardingMode ? t("FIRST-TIME ACTIVATION", "首次服务开通") : t("FARMER ADVANCE", "奶农垫款")}</span>
            <h2>
              {onboardingMode
                ? t("Consent first. KYC and finance come after.", "先由本人授权，再进入 KYC 和金融服务。")
                : t("A simple choice on a basic phone.", "用功能机即可完成简单选择。")}
            </h2>
            <p>
              {onboardingMode
                ? t("The cooperative can invite and assist, but it cannot accept LOOP authorization for the farmer.", "合作社可以邀请和协助，但不能代替奶农接受 LOOP 授权。")
                : t("USSD does not require mobile internet, but it still requires cellular network access.", "USSD 不需要移动互联网，但仍需要基础蜂窝网络信号。")}
            </p>
          </div>

          {onboardingMode ? (
            <>
              <div className="surface ussd-controls">
                <Field label={t("Demo farmer", "演示奶农")}>
                  <Select value={farmerId} onChange={(event) => setFarmerId(event.target.value)}>
                    {selectableFarmers.map((item) => (
                      <option value={item.id} key={item.id}>{item.name}, {item.memberNumber}</option>
                    ))}
                  </Select>
                </Field>

                <div className="farmer-onboarding-checklist">
                  <div className={step !== "onboarding-intro" ? "complete" : "current"}><UserCircle size={19} /><span><b>{t("Service invitation", "查看服务邀请")}</b><small>{t("No loan is created", "不会直接产生贷款")}</small></span></div>
                  <div className={["onboarding-verify", "onboarding-result"].includes(step) ? "complete" : step === "onboarding-consent" ? "current" : ""}><ShieldCheck size={19} /><span><b>{t("Farmer consent", "奶农本人授权")}</b><small>{t("Purpose and data scope shown", "展示用途与数据范围")}</small></span></div>
                  <div className={step === "onboarding-result" ? "complete" : step === "onboarding-verify" ? "current" : ""}><Phone size={19} /><span><b>{t("Mobile verification", "本人手机验证")}</b><small>{t("OTP on registered number", "注册手机号 OTP")}</small></span></div>
                  <div className={step === "onboarding-result" ? "current" : ""}><IdentificationCard size={19} /><span><b>{t("LOOP KYC result", "LOOP KYC 结果")}</b><small>{t("Returned to KiliMax", "结果回传 KiliMax")}</small></span></div>
                </div>
              </div>

              <div className="assumption-note">
                <Info size={20} weight="fill" />
                <div><strong>{t("System boundary", "系统边界")}</strong><p>{t("KiliMax records consent and transmits authorized data. LOOP owns identity checks, KYC decisions and customer records.", "KiliMax 记录授权并传输获准资料；身份核验、KYC 决策和客户档案由 LOOP 负责。")}</p></div>
              </div>

              <Button appearance="secondary" icon={<ArrowRight size={17} />} iconPosition="after" onClick={() => navigate(`/farmer/app?flow=onboarding&farmer=${farmer.id}`)}>
                {t("View the optional App journey", "查看可选 App 开通流程")}
              </Button>
            </>
          ) : (
            <>
              <div className="surface ussd-controls">
                <Field label={t("Demo farmer", "演示奶农")}>
                  <Select value={farmerId} onChange={(event) => setFarmerId(event.target.value)}>
                    {selectableFarmers.map((item) => (
                      <option value={item.id} key={item.id}>{item.name}, {item.memberNumber}</option>
                    ))}
                  </Select>
                </Field>
                <Field
                  label={t("Requested amount", "申请金额")}
                  hint={completedAdvance
                    ? t(`Remaining available after this request: ${formatKes(eligible)}`, `本次申请后剩余可用：${formatKes(eligible)}`)
                    : t(`Maximum available: ${formatKes(eligible)}`, `最高可用：${formatKes(eligible)}`)}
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
                  <span><small>{t("Requested advance", "申请垫款")}</small><strong>{formatKes(numericAmount)}</strong></span>
                  <span><small>{t("Facility fee", "服务费")}</small><strong>{formatKes(fee)}</strong></span>
                  <span><small>{t("Before transaction charge", "扣交易手续费前")}</small><strong>{formatKes(net)}</strong></span>
                  <span><small>{t("Transaction charge", "交易手续费")}</small><strong>{t("To be confirmed", "待确认")}</strong></span>
                </div>
              </div>

              <div className="assumption-note">
                <Info size={20} weight="fill" />
                <div><strong>{t("Demo assumption", "演示假设")}</strong><p>{t("KiliMax provides the cooperative channel and gateway integration; LOOP provides the embedded financial product. The exact transaction charge requires LOOP's written rule.", "KiliMax 提供合作社奶农渠道与网关集成；LOOP 提供内嵌金融产品。交易手续费仍需 LOOP 书面确认。")}</p></div>
              </div>

              {completedAdvance ? (
                <Button appearance="primary" icon={<ArrowRight size={17} />} iconPosition="after" onClick={() => navigate("/coop/integration?event=ADV-5297")}>
                  {t("Inspect LOOP callback", "查看 LOOP 回调")}
                </Button>
              ) : (
                <Button appearance="secondary" icon={<Phone size={17} />} onClick={() => setStep("offer")}>
                  {t("Jump to offer", "直接查看方案")}
                </Button>
              )}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
