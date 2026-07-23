import {
  ArrowClockwise,
  CheckCircle,
  Clock,
  DotsThree,
  Export,
  IdentificationCard,
  MagnifyingGlass,
  PaperPlaneTilt,
  Phone,
  ShieldCheck,
  UserPlus,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import {
  Button,
  DrawerBody,
  DrawerHeader,
  DrawerHeaderTitle,
  OverlayDrawer,
} from "@fluentui/react-components";
import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { ProductBadge } from "../components/ProductBadge";
import { useLanguage } from "../i18n/LanguageContext";
import { useDemo } from "../store/DemoContext";
import type { Farmer } from "../types";

type ServiceStatus =
  | "Not invited"
  | "Invitation sent"
  | "KYC review"
  | "Active"
  | "Needs documents";

type ServiceFilter = "All" | ServiceStatus;

function baseStatus(farmer: Farmer): ServiceStatus {
  if (farmer.kycStatus === "Verified" && farmer.loopCustomerId) return "Active";
  if (farmer.kycStatus === "Pending") return "KYC review";
  if (farmer.kycStatus === "Suspended") return "Needs documents";
  return "Not invited";
}

function consentStatus(status: ServiceStatus) {
  if (status === "Active" || status === "KYC review" || status === "Needs documents") return "Authorized";
  if (status === "Invitation sent") return "Awaiting farmer";
  return "Not requested";
}

function statusTone(status: ServiceStatus) {
  if (status === "Active") return "confirmed" as const;
  if (status === "Needs documents") return "assumption" as const;
  if (status === "KYC review" || status === "Invitation sent") return "sample" as const;
  return "proposed" as const;
}

export function FarmerOnboardingPage() {
  const { state } = useDemo();
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const farmers = state.farmers.filter((item) => item.cooperativeId === state.cooperatives[0]?.id);
  const requestedFarmer = searchParams.get("farmer");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ServiceFilter>("All");
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [invited, setInvited] = useState<string[]>([]);
  const [detailId, setDetailId] = useState<string | null>(
    farmers.some((item) => item.id === requestedFarmer) ? requestedFarmer : null,
  );

  const getStatus = (farmer: Farmer): ServiceStatus =>
    invited.includes(farmer.id) ? "Invitation sent" : baseStatus(farmer);

  const visibleFarmers = useMemo(
    () =>
      farmers.filter((farmer) => {
        const matchesQuery = `${farmer.name} ${farmer.memberNumber} ${farmer.phone}`
          .toLowerCase()
          .includes(query.toLowerCase());
        const matchesFilter = filter === "All" || getStatus(farmer) === filter;
        return matchesQuery && matchesFilter;
      }),
    [farmers, filter, invited, query],
  );

  const counts = useMemo(
    () =>
      farmers.reduce(
        (result, farmer) => {
          result[getStatus(farmer)] += 1;
          return result;
        },
        {
          "Not invited": 0,
          "Invitation sent": 0,
          "KYC review": 0,
          Active: 0,
          "Needs documents": 0,
        } as Record<ServiceStatus, number>,
      ),
    [farmers, invited],
  );

  const detailFarmer = farmers.find((farmer) => farmer.id === detailId);
  const detailStatus = detailFarmer ? getStatus(detailFarmer) : null;

  const label = (status: ServiceStatus | ServiceFilter) => {
    if (language === "en") return status;
    return {
      All: "全部",
      "Not invited": "未邀请",
      "Invitation sent": "等待本人授权",
      "KYC review": "KYC 处理中",
      Active: "已开通",
      "Needs documents": "待补资料",
    }[status];
  };

  const consentLabel = (status: ReturnType<typeof consentStatus>) => {
    if (language === "en") return status;
    return {
      Authorized: "已授权",
      "Awaiting farmer": "等待奶农本人",
      "Not requested": "尚未请求",
    }[status];
  };

  const updatedAt = (status: ServiceStatus) => {
    if (status === "Active") return "16 Jul, 09:42";
    if (status === "KYC review") return "16 Jul, 08:54";
    if (status === "Needs documents") return "15 Jul, 17:20";
    if (status === "Invitation sent") return t("Just now", "刚刚");
    return "—";
  };

  const toggleRow = (farmerId: string) => {
    setSelectedRows((current) =>
      current.includes(farmerId)
        ? current.filter((item) => item !== farmerId)
        : [...current, farmerId],
    );
  };

  const sendInvitations = (farmerIds: string[]) => {
    const eligible = farmerIds.filter((farmerId) => {
      const farmer = farmers.find((item) => item.id === farmerId);
      return farmer && baseStatus(farmer) === "Not invited";
    });
    setInvited((current) => [...new Set([...current, ...eligible])]);
    setSelectedRows([]);
  };

  const filterOptions: ServiceFilter[] = [
    "All",
    "Not invited",
    "Invitation sent",
    "KYC review",
    "Active",
    "Needs documents",
  ];

  return (
    <div className="product-page onboarding-operations-page">
      <PageHeader
        title={t("LOOP service onboarding", "LOOP 服务开通管理")}
        description={t(
          "Find farmers blocked at invitation, consent or KYC, then take the next operational action.",
          "按邀请、本人授权和 KYC 状态管理奶农，并处理每个阻塞环节。",
        )}
        actions={
          <div className="page-action-group">
            <Button appearance="secondary" icon={<Export size={18} />}>
              {t("Export", "导出")}
            </Button>
            <Button
              appearance="primary"
              icon={<PaperPlaneTilt size={18} />}
              disabled={selectedRows.length === 0}
              onClick={() => sendInvitations(selectedRows)}
            >
              {t(`Invite selected (${selectedRows.length})`, `邀请已选奶农（${selectedRows.length}）`)}
            </Button>
          </div>
        }
      />

      <section className="onboarding-status-strip" aria-label={t("Onboarding status summary", "开通状态汇总")}>
        <button type="button" className={filter === "Not invited" ? "active" : ""} onClick={() => setFilter("Not invited")}>
          <span>{t("Not invited", "未邀请")}</span><strong>{counts["Not invited"]}</strong>
        </button>
        <button type="button" className={filter === "Invitation sent" ? "active" : ""} onClick={() => setFilter("Invitation sent")}>
          <span>{t("Awaiting consent", "等待本人授权")}</span><strong>{counts["Invitation sent"]}</strong>
        </button>
        <button type="button" className={filter === "KYC review" ? "active" : ""} onClick={() => setFilter("KYC review")}>
          <span>{t("KYC review", "KYC 处理中")}</span><strong>{counts["KYC review"]}</strong>
        </button>
        <button type="button" className={filter === "Active" ? "active" : ""} onClick={() => setFilter("Active")}>
          <span>{t("Active", "已开通")}</span><strong>{counts.Active}</strong>
        </button>
        <button type="button" className={filter === "Needs documents" ? "active" : ""} onClick={() => setFilter("Needs documents")}>
          <span>{t("Needs action", "需要处理")}</span><strong>{counts["Needs documents"]}</strong>
        </button>
      </section>

      <section className="data-panel onboarding-table-panel">
        <header className="onboarding-table-toolbar">
          <div className="onboarding-search">
            <MagnifyingGlass size={18} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("Search farmer, member number or mobile", "搜索奶农、会员编号或手机号")}
            />
          </div>
          <div className="onboarding-filter-tabs" role="tablist" aria-label={t("Service status", "服务状态")}>
            {filterOptions.map((option) => (
              <button
                type="button"
                className={filter === option ? "active" : ""}
                key={option}
                onClick={() => setFilter(option)}
              >
                {label(option)}
              </button>
            ))}
          </div>
        </header>

        <div className="onboarding-data-table">
          <div className="onboarding-data-table__head">
            <span>
              <input
                type="checkbox"
                aria-label={t("Select visible farmers", "选择当前奶农")}
                checked={visibleFarmers.length > 0 && visibleFarmers.every((farmer) => selectedRows.includes(farmer.id))}
                onChange={(event) =>
                  setSelectedRows(
                    event.target.checked
                      ? [...new Set([...selectedRows, ...visibleFarmers.map((farmer) => farmer.id)])]
                      : selectedRows.filter((farmerId) => !visibleFarmers.some((farmer) => farmer.id === farmerId)),
                  )
                }
              />
            </span>
            <span>{t("Farmer", "奶农")}</span>
            <span>{t("LOOP service", "LOOP 服务状态")}</span>
            <span>{t("Farmer consent", "本人授权")}</span>
            <span>{t("KYC status", "KYC 状态")}</span>
            <span>{t("LOOP customer", "LOOP 客户编号")}</span>
            <span>{t("Last update", "最近更新")}</span>
            <span>{t("Action", "操作")}</span>
          </div>

          {visibleFarmers.map((farmer) => {
            const serviceStatus = getStatus(farmer);
            const consent = consentStatus(serviceStatus);
            return (
              <div
                className={`onboarding-data-table__row${requestedFarmer === farmer.id ? " highlighted" : ""}`}
                key={farmer.id}
                role="button"
                tabIndex={0}
                onClick={() => setDetailId(farmer.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") setDetailId(farmer.id);
                }}
              >
                <span onClick={(event) => event.stopPropagation()}>
                  <input
                    type="checkbox"
                    aria-label={t(`Select ${farmer.name}`, `选择 ${farmer.name}`)}
                    checked={selectedRows.includes(farmer.id)}
                    onChange={() => toggleRow(farmer.id)}
                  />
                </span>
                <span className="onboarding-farmer-cell">
                  <i>{farmer.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</i>
                  <span><b>{farmer.name}</b><small>{farmer.memberNumber} · {farmer.phone}</small></span>
                </span>
                <span><ProductBadge tone={statusTone(serviceStatus)}>{label(serviceStatus)}</ProductBadge></span>
                <span><b>{consentLabel(consent)}</b><small>{consent === "Authorized" ? "CST-0182" : "—"}</small></span>
                <span><b>{serviceStatus === "Active" ? t("Passed", "已通过") : serviceStatus === "KYC review" ? t("In review", "审核中") : serviceStatus === "Needs documents" ? t("Documents required", "待补资料") : t("Not started", "未开始")}</b><small>{serviceStatus === "Needs documents" ? "DOC-04" : "—"}</small></span>
                <span><b>{farmer.loopCustomerId ?? "—"}</b><small>{farmer.loopCustomerId ? t("Matched", "已匹配") : t("Not assigned", "尚未生成")}</small></span>
                <span><b>{updatedAt(serviceStatus)}</b><small>{t("KiliMax–LOOP sync", "KiliMax–LOOP 同步")}</small></span>
                <span onClick={(event) => event.stopPropagation()}>
                  {serviceStatus === "Not invited" ? (
                    <Button size="small" appearance="primary" onClick={() => sendInvitations([farmer.id])}>{t("Invite", "发送邀请")}</Button>
                  ) : serviceStatus === "Needs documents" ? (
                    <Button size="small" appearance="secondary" onClick={() => setDetailId(farmer.id)}>{t("Resolve", "处理异常")}</Button>
                  ) : (
                    <Button size="small" appearance="subtle" icon={<DotsThree size={18} />} aria-label={t("Open details", "查看详情")} onClick={() => setDetailId(farmer.id)} />
                  )}
                </span>
              </div>
            );
          })}

          {visibleFarmers.length === 0 && (
            <div className="onboarding-empty">
              <UserPlus size={34} />
              <strong>{t("No farmers match this filter", "当前筛选条件下没有奶农")}</strong>
              <button type="button" onClick={() => { setFilter("All"); setQuery(""); }}>{t("Clear filters", "清除筛选")}</button>
            </div>
          )}
        </div>
      </section>

      <OverlayDrawer
        className="onboarding-detail-drawer"
        position="end"
        open={Boolean(detailFarmer)}
        onOpenChange={(_, data) => {
          if (!data.open) setDetailId(null);
        }}
      >
        {detailFarmer && detailStatus ? (
          <>
            <DrawerHeader>
              <DrawerHeaderTitle
                action={
                  <Button
                    appearance="subtle"
                    aria-label={t("Close", "关闭")}
                    icon={<X size={19} />}
                    onClick={() => setDetailId(null)}
                  />
                }
              >
                {t("LOOP onboarding detail", "LOOP 开通详情")}
              </DrawerHeaderTitle>
            </DrawerHeader>
            <DrawerBody>
              <div className="onboarding-drawer-person">
                <i>{detailFarmer.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</i>
                <div><h2>{detailFarmer.name}</h2><p>{detailFarmer.memberNumber} · {detailFarmer.village}</p></div>
                <ProductBadge tone={statusTone(detailStatus)}>{label(detailStatus)}</ProductBadge>
              </div>

              <dl className="onboarding-drawer-facts">
                <div><dt>{t("KiliMax farmer ID", "KiliMax 奶农编号")}</dt><dd>{detailFarmer.id}</dd></div>
                <div><dt>{t("Verified mobile", "验证手机号")}</dt><dd>{detailFarmer.phone}</dd></div>
                <div><dt>{t("Consent reference", "授权编号")}</dt><dd>{consentStatus(detailStatus) === "Authorized" ? "CST-0182" : "—"}</dd></div>
                <div><dt>{t("LOOP customer ID", "LOOP 客户编号")}</dt><dd>{detailFarmer.loopCustomerId ?? "—"}</dd></div>
              </dl>

              <section className="onboarding-drawer-timeline">
                <h3>{t("Onboarding timeline", "开通时间线")}</h3>
                <div className="complete"><span><CheckCircle size={17} weight="fill" /></span><div><b>{t("Cooperative member matched", "合作社奶农已匹配")}</b><small>FMR-{detailFarmer.memberNumber.replace(/\D/g, "")} · 15 Jul, 14:03</small></div></div>
                <div className={detailStatus !== "Not invited" ? "complete" : "pending"}><span><PaperPlaneTilt size={17} /></span><div><b>{t("Service invitation", "金融服务邀请")}</b><small>{detailStatus === "Not invited" ? t("Not sent", "尚未发送") : "INV-0182 · SMS / USSD"}</small></div></div>
                <div className={consentStatus(detailStatus) === "Authorized" ? "complete" : "pending"}><span><ShieldCheck size={17} /></span><div><b>{t("Farmer consent", "奶农本人授权")}</b><small>{consentStatus(detailStatus) === "Authorized" ? "CST-0182 · 15 Jul, 14:18" : t("Waiting for the farmer", "等待奶农本人确认")}</small></div></div>
                <div className={detailStatus === "Active" ? "complete" : detailStatus === "Needs documents" ? "attention" : "current"}><span><IdentificationCard size={17} /></span><div><b>{t("LOOP KYC result", "LOOP KYC 结果")}</b><small>{detailStatus === "Active" ? `${detailFarmer.loopCustomerId} · ${t("Passed", "已通过")}` : detailStatus === "Needs documents" ? t("Proof of identity required", "需要补充身份证明") : t("Waiting for LOOP result", "等待 LOOP 返回结果")}</small></div></div>
              </section>

              {detailStatus === "Needs documents" && (
                <div className="boundary-note boundary-note--proposed">
                  <WarningCircle size={21} />
                  <div><strong>{t("Farmer action required", "需要奶农补充资料")}</strong><p>{t("KiliMax displays LOOP's safe reason code. Only LOOP can complete or reject KYC.", "KiliMax 展示 LOOP 返回的可公开原因码；只有 LOOP 可以完成或拒绝 KYC。")}</p></div>
                </div>
              )}

              <div className="onboarding-drawer-actions">
                {detailStatus === "Not invited" || detailStatus === "Invitation sent" ? (
                  <Button appearance="primary" icon={<PaperPlaneTilt size={18} />} onClick={() => sendInvitations([detailFarmer.id])}>
                    {detailStatus === "Not invited" ? t("Send invitation", "发送邀请") : t("Resend invitation", "重新发送邀请")}
                  </Button>
                ) : null}
                {detailStatus === "KYC review" || detailStatus === "Needs documents" ? (
                  <Button appearance="secondary" icon={<ArrowClockwise size={18} />}>{t("Refresh LOOP status", "刷新 LOOP 状态")}</Button>
                ) : null}
                <Button
                  appearance="subtle"
                  icon={<Phone size={18} />}
                  onClick={() => navigate(`/farmer/ussd?flow=onboarding&farmer=${detailFarmer.id}`)}
                >
                  {t("Open farmer journey", "打开奶农开通流程")}
                </Button>
              </div>

              <div className="onboarding-drawer-boundary">
                <Clock size={18} />
                <p>{t("Cooperative staff may assist, but only the farmer can accept LOOP consent and financial terms.", "合作社人员可以协助，但 LOOP 授权与金融条款必须由奶农本人确认。")}</p>
              </div>
            </DrawerBody>
          </>
        ) : null}
      </OverlayDrawer>
    </div>
  );
}
