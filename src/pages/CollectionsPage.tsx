import {
  ArrowRight,
  CheckCircle,
  CloudCheck,
  Drop,
  MapPin,
  User,
} from "@phosphor-icons/react";
import { Button, Field, Input, Select } from "@fluentui/react-components";
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { PhoneFrame } from "../components/PhoneFrame";
import { useDemo } from "../store/DemoContext";
import { localizeRoute, localizeStatus, useLanguage } from "../i18n/LanguageContext";

export function CollectionsPage() {
  const { state, addDraftCollection } = useDemo();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const [farmerId, setFarmerId] = useState(state.farmers[1]?.id ?? "");
  const [litres, setLitres] = useState("88");
  const [route, setRoute] = useState("East route");
  const [submitted, setSubmitted] = useState(false);

  const farmer = state.farmers.find((item) => item.id === farmerId);

  function submitCollection(event: FormEvent) {
    event.preventDefault();
    const numericLitres = Number(litres);
    if (!farmerId || numericLitres <= 0) return;
    addDraftCollection({
      farmerId,
      litres: numericLitres,
      route,
      agentName: "Samuel Karanja",
    });
    setSubmitted(true);
  }

  return (
    <div className="page">
      <PageHeader
        title={t("Capture milk at the farmer location", "在奶农现场采集交奶数据")}
        description={t(
          "The field agent records the original quantity. It remains a draft until the cooperative office verifies it.",
          "现场人员记录原始数量；在合作社办公室复核前，该记录始终保持为草稿。",
        )}
      />

      <div className="experience-grid">
        <div className="phone-stage">
          <PhoneFrame label={t("Field agent mobile application", "现场人员移动应用")}>
            <div className="mobile-app">
              <header className="mobile-app__header">
                <div>
                  <span>{t("North Kiambu", "北基安布")}</span>
                  <strong>{t("Morning collection", "早间收奶")}</strong>
                </div>
                <div className="online-indicator">
                  <CloudCheck size={16} weight="fill" /> {t("Synced", "已同步")}
                </div>
              </header>

              {submitted ? (
                <div className="mobile-success" role="status">
                  <CheckCircle size={54} weight="fill" />
                  <h2>{t("Draft submitted", "草稿已提交")}</h2>
                  <p>
                    {t(
                      `${litres} litres for ${farmer?.name} are waiting for office verification.`,
                      `${farmer?.name} 的 ${litres} 升交奶记录正在等待办公室复核。`,
                    )}
                  </p>
                  <div className="mobile-success__reference">
                    <span>{t("Next status", "下一状态")}</span>
                    <strong>{t("Pending verification", "待复核")}</strong>
                  </div>
                  <Button
                    appearance="primary"
                    size="large"
                    onClick={() => setSubmitted(false)}
                  >
                    {t("Capture another", "继续采集")}
                  </Button>
                </div>
              ) : (
                <form className="mobile-form" onSubmit={submitCollection}>
                  <div className="mobile-context">
                    <span className="mobile-context__icon">
                      <MapPin size={18} weight="fill" />
                    </span>
                    <div>
                      <strong>{t("East route", "东线")}</strong>
                      <small>{t("12 of 18 farmers visited", "已走访 18 位奶农中的 12 位")}</small>
                    </div>
                  </div>

                  <Field label={t("Farmer", "奶农")} required>
                    <Select
                      value={farmerId}
                      onChange={(event) => setFarmerId(event.target.value)}
                    >
                      {state.farmers
                        .filter((item) => item.cooperativeId === state.cooperatives[0]?.id)
                        .map((item) => (
                        <option value={item.id} key={item.id}>
                          {item.memberNumber}, {item.name}
                        </option>
                      ))}
                    </Select>
                  </Field>

                  <div className="farmer-mini-card">
                    <span>
                      <User size={20} />
                    </span>
                    <div>
                      <strong>{farmer?.name}</strong>
                      <small>{farmer?.village}</small>
                    </div>
                    <b>{farmer ? localizeStatus(farmer.kycStatus, language) : null}</b>
                  </div>

                  <Field
                    label={t("Milk collected", "收奶量")}
                    hint={t("Enter the quantity shown at the farmer location.", "请输入在奶农现场记录的数量。")}
                    required
                  >
                    <Input
                      value={litres}
                      onChange={(_, data) => setLitres(data.value)}
                      type="number"
                      min={1}
                      contentAfter={t("litres", "升")}
                      size="large"
                    />
                  </Field>

                  <Field label={t("Collection route", "收奶路线")} required>
                    <Select
                      value={route}
                      onChange={(event) => setRoute(event.target.value)}
                    >
                      {["East route", "North route", "South route"].map((item) => (
                        <option value={item} key={item}>{localizeRoute(item, language)}</option>
                      ))}
                    </Select>
                  </Field>

                  <div className="mobile-notice">
                    <Drop size={18} weight="fill" />
                    <p>
                      {t(
                        "This is the original field record. The office will confirm quantity and quality before finance eligibility.",
                        "这是原始现场记录。办公室将在形成融资资格前确认数量和质量。",
                      )}
                    </p>
                  </div>

                  <Button appearance="primary" size="large" type="submit">
                    {t("Submit draft record", "提交草稿记录")}
                  </Button>
                </form>
              )}
            </div>
          </PhoneFrame>
        </div>

        <aside className="experience-notes">
          <div className="experience-notes__lead">
            <span>{t("Field agent experience", "现场人员体验")}</span>
            <h2>{t("The first record is evidence, not approval.", "第一条记录是证据，不是审批结果。")}</h2>
            <p>
              {t(
                "The system preserves who collected the milk, where it happened, and what quantity was observed before office verification.",
                "系统会保留收奶人员、地点，以及办公室复核前观察到的原始数量。",
              )}
            </p>
          </div>

          <div className="evidence-list">
            <div>
              <span>01</span>
              <strong>{t("Farmer identity", "奶农身份")}</strong>
              <p>{t("Member number and LOOP-linked farmer ID reduce mismatch risk.", "会员编号和与 LOOP 关联的奶农 ID 可降低身份错配风险。")}</p>
            </div>
            <div>
              <span>02</span>
              <strong>{t("Original quantity", "原始数量")}</strong>
              <p>{t("The draft value remains visible even after a later adjustment.", "即使后续调整，草稿中的原始值仍会保留。")}</p>
            </div>
            <div>
              <span>03</span>
              <strong>{t("Operator trail", "操作轨迹")}</strong>
              <p>{t("Agent, route, time, and sync status create an audit record.", "现场人员、路线、时间和同步状态共同形成审计记录。")}</p>
            </div>
          </div>

          <Button
            appearance="secondary"
            icon={<ArrowRight size={17} />}
            iconPosition="after"
            onClick={() => navigate("/coop/verification")}
          >
            {t("Open verification queue", "打开复核队列")}
          </Button>
        </aside>
      </div>
    </div>
  );
}
