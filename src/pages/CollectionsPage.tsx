import {
  ArrowRight,
  CheckCircle,
  CloudCheck,
  Database,
  Drop,
  MapPin,
  Package,
  Play,
  Truck,
  User,
} from "@phosphor-icons/react";
import { Button, Field, Input, Select } from "@fluentui/react-components";
import { useMemo, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { PhoneFrame } from "../components/PhoneFrame";
import { localizeRoute, localizeStatus, useLanguage } from "../i18n/LanguageContext";
import { useDemo } from "../store/DemoContext";

type FieldMode = "tasks" | "capture" | "run";

export function CollectionsPage() {
  const { state, addDraftCollection, setCollectionRunStatus } = useDemo();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedCollection = state.collections.find(
    (item) => item.id === searchParams.get("collection"),
  );
  const currentAgent = state.agents.find((agent) => agent.id === "agent-samuel") ?? state.agents[0];
  const assignedRuns = state.collectionRuns.filter(
    (run) => run.cooperativeId === currentAgent.cooperativeId && run.agentId === currentAgent.id,
  );
  const requestedRunId = searchParams.get("run") ?? requestedCollection?.runId;
  const initialRun =
    assignedRuns.find((run) => run.id === requestedRunId) ??
    assignedRuns.find((run) => !["Arrived", "Handed over"].includes(run.status)) ??
    assignedRuns[0];
  const [selectedRunId, setSelectedRunId] = useState(initialRun?.id ?? "");
  const selectedRun = state.collectionRuns.find((run) => run.id === selectedRunId) ?? initialRun;
  const [mode, setMode] = useState<FieldMode>(
    requestedCollection ? "capture" : searchParams.get("view") === "transport" ? "run" : "tasks",
  );
  const [farmerId, setFarmerId] = useState(
    requestedCollection?.farmerId ?? state.farmers.find((farmer) => farmer.cooperativeId === currentAgent.cooperativeId)?.id ?? "",
  );
  const [litres, setLitres] = useState(String(requestedCollection?.fieldLitres ?? 88));
  const [submitted, setSubmitted] = useState(false);

  const farmer = state.farmers.find((item) => item.id === farmerId);
  const runCollections = useMemo(
    () => state.collections.filter((collection) => selectedRun?.collectionIds.includes(collection.id)),
    [selectedRun, state.collections],
  );

  function submitCollection(event: FormEvent) {
    event.preventDefault();
    const numericLitres = Number(litres);
    if (!farmerId || numericLitres <= 0 || !selectedRun) return;
    addDraftCollection({
      farmerId,
      litres: numericLitres,
      route: selectedRun.routeName,
      agentName: currentAgent.name,
      runId: selectedRun.id,
    });
    setSubmitted(true);
  }

  function openRun(runId: string) {
    setSelectedRunId(runId);
    setMode("tasks");
  }

  function updateRun(status: "Accepted" | "Collecting" | "Collection completed" | "In transit") {
    if (!selectedRun) return;
    setCollectionRunStatus(selectedRun.id, status);
    if (status === "Collecting") setMode("capture");
    if (status === "In transit") setMode("run");
  }

  const nextAction = selectedRun?.status === "Assigned"
    ? { label: t("Accept task", "接收任务"), status: "Accepted" as const }
    : selectedRun?.status === "Accepted"
      ? { label: t("Start collection run", "开始收奶任务"), status: "Collecting" as const }
      : selectedRun?.status === "Collecting"
        ? { label: t("Open milk capture", "进入现场收奶"), status: "Collecting" as const }
        : selectedRun?.status === "Collection completed"
          ? { label: t("Confirm loaded and depart", "确认装车并返程"), status: "In transit" as const }
          : null;

  return (
    <div className="page">
      <PageHeader
        title={t("Execute assigned collection work", "执行已分配的收奶任务")}
        description={t(
          "Field staff receive cooperative-published work, visit assigned farmers, record milk and return the completed run for intake.",
          "现场人员接收合作社发布的任务，按计划走访奶农、记录牛奶，并将完成的任务运回合作社入站。",
        )}
      />

      <div className="experience-grid">
        <div className="phone-stage">
          <PhoneFrame label={t("Field agent mobile application", "现场人员移动应用")}>
            <div className="mobile-app">
              <header className="mobile-app__header">
                <div><span>{currentAgent.name}</span><strong>{t("My collection work", "我的收奶工作")}</strong></div>
                <div className="online-indicator"><CloudCheck size={16} weight="fill" /> {t("Synced", "已同步")}</div>
              </header>

              <div className="mobile-subtabs" role="tablist">
                <button type="button" className={mode === "tasks" ? "active" : ""} onClick={() => setMode("tasks")}><CheckCircle size={15} />{t("My tasks", "我的任务")}</button>
                <button type="button" className={mode === "capture" ? "active" : ""} onClick={() => setMode("capture")} disabled={!selectedRun}><Drop size={15} />{t("Collect milk", "现场收奶")}</button>
                <button type="button" className={mode === "run" ? "active" : ""} onClick={() => setMode("run")} disabled={!selectedRun}><Truck size={15} />{t("Run summary", "任务汇总")}</button>
              </div>

              {mode === "tasks" ? (
                <div className="mobile-task-workspace">
                  <div className="mobile-task-list">
                    {assignedRuns.map((run) => (
                      <button type="button" className={run.id === selectedRun?.id ? "active" : ""} key={run.id} onClick={() => openRun(run.id)}>
                        <span><Truck size={18} /></span>
                        <div><strong>{localizeRoute(run.routeName, language)} · {run.shift === "Morning" ? t("Morning", "早班") : t("Evening", "晚班")}</strong><small>{run.id} · {run.plannedFarmers} {t("farmers", "户")} · {run.plannedLitres} L</small></div>
                        <b>{localizeStatus(run.status, language)}</b>
                      </button>
                    ))}
                  </div>

                  {selectedRun && <div className="mobile-task-detail">
                    <header><span><MapPin size={20} weight="fill" /></span><div><small>{t("Assigned by cooperative dispatch", "合作社调度已分配")}</small><strong>{selectedRun.id}</strong><p>{localizeRoute(selectedRun.routeName, language)} · {selectedRun.date}</p></div></header>
                    <div className="mobile-run-metrics">
                      <span><small>{t("Farmers", "计划奶农")}</small><strong>{selectedRun.visitedFarmers}/{selectedRun.plannedFarmers}</strong></span>
                      <span><small>{t("Milk", "实际 / 计划")}</small><strong>{selectedRun.collectedLitres}/{selectedRun.plannedLitres} L</strong></span>
                      <span><small>{t("Records", "收奶单")}</small><strong>{selectedRun.collectionIds.length}</strong></span>
                    </div>
                    <div className="mobile-task-assignment"><span><User size={17} /></span><div><small>{t("Assigned owner", "任务负责人")}</small><strong>{selectedRun.agentName}</strong></div><b>{localizeStatus(selectedRun.status, language)}</b></div>
                    {nextAction && <Button appearance="primary" size="large" icon={<Play size={17} />} onClick={() => updateRun(nextAction.status)}>{nextAction.label}</Button>}
                    {selectedRun.status === "Collecting" && <Button appearance="secondary" size="large" onClick={() => updateRun("Collection completed")}>{t("Finish route collection", "结束本路线收奶")}</Button>}
                    {["In transit", "Arrived", "Handed over"].includes(selectedRun.status) && <Button appearance="secondary" size="large" onClick={() => setMode("run")}>{t("View transport summary", "查看运输汇总")}</Button>}
                  </div>}
                </div>
              ) : mode === "run" && selectedRun ? (
                <div className="mobile-run-summary">
                  <div className="mobile-run-summary__hero">
                    <span><Truck size={24} weight="fill" /></span>
                    <div><small>{t("Collection run", "收奶任务")}</small><strong>{selectedRun.id}</strong><p>{localizeRoute(selectedRun.routeName, language)} · {selectedRun.shift === "Morning" ? t("Morning", "早班") : t("Evening", "晚班")}</p></div>
                    <b>{localizeStatus(selectedRun.status, language)}</b>
                  </div>
                  <div className="mobile-run-metrics">
                    <span><small>{t("Containers", "奶桶")}</small><strong>{selectedRun.containers}</strong></span>
                    <span><small>{t("Collections", "收奶单")}</small><strong>{selectedRun.collectionIds.length}</strong></span>
                    <span><small>{t("Run litres", "任务奶量")}</small><strong>{selectedRun.collectedLitres} L</strong></span>
                  </div>
                  <div className="mobile-run-records">
                    {runCollections.length ? runCollections.map((collection) => {
                      const recordFarmer = state.farmers.find((item) => item.id === collection.farmerId);
                      return <div key={collection.id}><span><Package size={17} /></span><div><strong>{collection.id} · {recordFarmer?.name}</strong><small>{collection.fieldLitres} L · {t("farmer acknowledged", "奶农已确认")}</small></div><CheckCircle size={17} weight="fill" /></div>;
                    }) : <p className="mobile-empty-copy">{t("No collection records have been added to this run.", "本任务尚未产生收奶单。")}</p>}
                  </div>
                  <div className="mobile-notice"><Database size={18} /><p>{t("The same person may collect and transport. If another transporter takes over, both staff confirm the handover within this run.", "同一人可同时负责收奶和运输；如转交其他运输人员，双方需在本任务内确认交接。")}</p></div>
                  {selectedRun.status === "Collection completed" && <Button appearance="primary" size="large" onClick={() => updateRun("In transit")}>{t("Confirm loaded and depart", "确认装车并返程")}</Button>}
                </div>
              ) : submitted ? (
                <div className="mobile-success" role="status">
                  <CheckCircle size={54} weight="fill" />
                  <h2>{t("Draft submitted", "草稿已提交")}</h2>
                  <p>{t(`${litres} litres for ${farmer?.name} were added to ${selectedRun?.id}.`, `${farmer?.name} 的 ${litres} 升交奶记录已加入任务 ${selectedRun?.id}。`)}</p>
                  <div className="mobile-success__reference"><span>{t("Next status", "下一状态")}</span><strong>{t("Pending cooperative verification", "等待合作社复核")}</strong></div>
                  <Button appearance="primary" size="large" onClick={() => setSubmitted(false)}>{t("Capture next farmer", "继续下一户收奶")}</Button>
                  <Button appearance="secondary" size="large" onClick={() => setMode("tasks")}>{t("Back to task", "返回任务")}</Button>
                </div>
              ) : selectedRun ? (
                <form className="mobile-form" onSubmit={submitCollection}>
                  <div className="mobile-context"><span className="mobile-context__icon"><MapPin size={18} weight="fill" /></span><div><strong>{localizeRoute(selectedRun.routeName, language)}</strong><small>{selectedRun.id} · {selectedRun.visitedFarmers}/{selectedRun.plannedFarmers} {t("farmers visited", "户已走访")}</small></div></div>
                  <Field label={t("Farmer", "奶农")} required><Select value={farmerId} onChange={(event) => setFarmerId(event.target.value)}>{state.farmers.filter((item) => item.cooperativeId === currentAgent.cooperativeId).map((item) => <option value={item.id} key={item.id}>{item.memberNumber}, {item.name}</option>)}</Select></Field>
                  <div className="farmer-mini-card"><span><User size={20} /></span><div><strong>{farmer?.name}</strong><small>{farmer?.village}</small></div><b>{farmer ? localizeStatus(farmer.kycStatus, language) : null}</b></div>
                  <Field label={t("Milk collected", "收奶量")} hint={t("Enter the quantity shown at the farmer location.", "请输入奶农现场计量的数量。")} required><Input value={litres} onChange={(_, data) => setLitres(data.value)} type="number" min={1} contentAfter={t("litres", "升")} size="large" /></Field>
                  <Field label={t("Collection run", "所属收奶任务")}><Input value={`${selectedRun.id} · ${localizeRoute(selectedRun.routeName, language)}`} readOnly /></Field>
                  <div className="mobile-notice"><Drop size={18} weight="fill" /><p>{t("This draft is linked to the assigned run. The cooperative will still verify quantity and quality before posting.", "该现场草稿已关联指定任务；合作社仍需完成复称和质检后才能采购入库。")}</p></div>
                  <Button appearance="primary" size="large" type="submit" disabled={selectedRun.status !== "Collecting"}>{selectedRun.status === "Collecting" ? t("Submit draft record", "提交草稿记录") : t("Start the task before collecting", "请先开始任务")}</Button>
                </form>
              ) : null}
            </div>
          </PhoneFrame>
        </div>

        <aside className="experience-notes">
          <div className="experience-notes__lead">
            <span>{t("Field execution contract", "现场执行闭环")}</span>
            <h2>{t("No collection record exists without assigned work.", "每一笔收奶都来自已分配任务。")}</h2>
            <p>{t("The cooperative controls the plan; the field agent confirms acceptance, execution and evidence from the mobile app.", "合作社负责制定计划；现场人员通过移动端确认接收、执行并回传证据。")}</p>
          </div>
          <div className="evidence-list">
            <div><span>01</span><strong>{t("Assignment", "任务分配")}</strong><p>{t("Route, shift, field owner, planned farmers and litres are published before work starts.", "路线、班次、负责人、计划奶农与奶量在开始前发布。")}</p></div>
            <div><span>02</span><strong>{t("Acceptance", "任务接收")}</strong><p>{t("The assigned agent accepts the work, creating a clear responsibility trail.", "指定人员接收任务，形成明确的责任记录。")}</p></div>
            <div><span>03</span><strong>{t("Execution evidence", "执行证据")}</strong><p>{t("Every collection record inherits the run, route, operator and time context.", "每笔收奶单继承任务、路线、人员和时间信息。")}</p></div>
          </div>
          <Button appearance="secondary" icon={<ArrowRight size={17} />} iconPosition="after" onClick={() => navigate("/coop/routes")}>{t("Open cooperative dispatch", "打开合作社任务调度")}</Button>
        </aside>
      </div>
    </div>
  );
}
