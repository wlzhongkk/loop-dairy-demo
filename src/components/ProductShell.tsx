import {
  ArrowCounterClockwise,
  ArrowsLeftRight,
  Bank,
  BookOpenText,
  Buildings,
  CaretDown,
  ChartBar,
  ClipboardText,
  Database,
  DeviceMobile,
  Drop,
  Factory,
  Gauge,
  House,
  IdentificationCard,
  Phone,
  Receipt,
  Path,
  Sparkle,
  Translate,
  Users,
} from "@phosphor-icons/react";
import { Button, Menu, MenuItem, MenuList, MenuPopover, MenuTrigger } from "@fluentui/react-components";
import { useEffect, type ComponentType } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useLanguage } from "../i18n/LanguageContext";
import { useDemo } from "../store/DemoContext";
import { ProductBadge } from "./ProductBadge";

type IconComponent = ComponentType<{ size?: number; weight?: "regular" | "fill" }>;
type ShellVariant = "cooperative" | "loop";

interface NavItem {
  to: string;
  en: string;
  zh: string;
  icon: IconComponent;
}

const cooperativeNav: NavItem[] = [
  { to: "/coop", en: "Operations", zh: "运营总览", icon: House },
  { to: "/coop/farmers", en: "Members", zh: "奶农会员", icon: Users },
  { to: "/coop/onboarding", en: "LOOP onboarding", zh: "LOOP 服务开通", icon: IdentificationCard },
  { to: "/coop/routes", en: "Collection runs", zh: "收奶任务", icon: Path },
  { to: "/coop/intake", en: "Milk intake", zh: "收奶入站", icon: Drop },
  { to: "/coop/collections", en: "Milk records", zh: "收奶记录", icon: ClipboardText },
  { to: "/coop/inventory-dispatch", en: "Inventory & dispatch", zh: "库存与发运", icon: Database },
  { to: "/coop/payables", en: "Farmer payables", zh: "奶农应付款", icon: Receipt },
  { to: "/coop/receivables", en: "Buyer receivables", zh: "乳企应收", icon: Factory },
  { to: "/coop/advances", en: "Finance activity", zh: "金融活动", icon: Bank },
  { to: "/coop/reconciliation", en: "Repayment reconciliation", zh: "还款对账", icon: ArrowsLeftRight },
  { to: "/coop/integration", en: "LOOP connection", zh: "LOOP 连接监控", icon: Gauge },
    { to: "/coop/ai", en: "Smart exception center", zh: "智能异常中心", icon: Sparkle },
];

const loopNav: NavItem[] = [
  { to: "/loop", en: "Portfolio", zh: "合作组合", icon: House },
  { to: "/loop/partners", en: "Cooperatives", zh: "合作社", icon: Buildings },
  { to: "/loop/readiness", en: "Data readiness", zh: "数据准备度", icon: Gauge },
  { to: "/loop/recovery", en: "Recovery", zh: "回款管理", icon: Bank },
  { to: "/flows", en: "Three-flow map", zh: "三流总图", icon: ChartBar },
];

export function ProductShell({ variant }: { variant: ShellVariant }) {
  const { resetDemo } = useDemo();
  const { language, setLanguage, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const isLoop = variant === "loop";
  const isIntegrationOps = location.pathname === "/coop/integration";
  const navItems = isLoop ? loopNav : cooperativeNav;

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    document.getElementById("main-content")?.focus({ preventScroll: true });
  }, [location.pathname]);

  return (
    <div className={`product-shell product-shell--${variant}`}>
      <aside className="product-sidebar">
        <button className="product-brand" type="button" onClick={() => navigate("/")}>
          <span className="product-brand__mark"><Drop size={19} weight="fill" /></span>
          <span>
            <strong>{isLoop ? "LOOP Dairy Network" : "Co-op Milk"}</strong>
            <small>{isLoop ? t("Partner operations concept", "合作运营概念端") : t("powered by KiliMax", "由 KiliMax 提供")}</small>
          </span>
        </button>

        <div className="sidebar-context">
          <span>{t("Workspace", "工作台")}</span>
          <strong>{isLoop ? t("Partner operations", "合作方运营") : "Githunguri Dairy"}</strong>
          <ProductBadge tone={isLoop ? "proposed" : "sample"}>
            {isLoop ? t("Concept view", "概念视图") : t("Sample data", "示例数据")}
          </ProductBadge>
        </div>

        <nav className="product-sidebar__nav" aria-label={t("Primary navigation", "主导航")}> 
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/coop" || item.to === "/loop"}
                className={({ isActive }) => `product-nav-item${isActive ? " product-nav-item--active" : ""}`}
              >
                <Icon size={19} />
                <span>{t(item.en, item.zh)}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="product-sidebar__footer">
          <NavLink to="/" className="product-nav-item"><BookOpenText size={19} />{t("Product suite", "产品套件")}</NavLink>
          <button type="button" className="product-nav-item product-nav-button" onClick={resetDemo}>
            <ArrowCounterClockwise size={18} />{t("Reset sample data", "重置示例数据")}
          </button>
        </div>
      </aside>

      <div className="product-workspace">
        <header className="product-topbar">
          <div className="product-topbar__title">
            <strong>{isIntegrationOps?t("KiliMax Integration Operations","KiliMax 集成运维"):isLoop ? t("Dairy partner operations", "奶业合作运营") : "Githunguri Dairy Cooperative"}</strong>
            <span>{isIntegrationOps?t("LOOP API and webhook monitoring","LOOP API 与 Webhook 监控"):isLoop ? t("Operational visibility outside LOOP core lending", "LOOP 核心信贷之外的运营可视化") : t("Kiambu North · July settlement cycle", "北基安布 · 7 月结算周期")}</span>
          </div>
          <div className="product-topbar__actions">
            <Button appearance="subtle" icon={<Translate size={18} />} onClick={() => setLanguage(language === "en" ? "zh" : "en")}>
              {language === "en" ? "中文" : "EN"}
            </Button>
            <Button
              className="demo-home-shortcut"
              appearance="secondary"
              icon={<House size={18} />}
              onClick={() => navigate("/")}
            >
              {t("Demo home", "Demo 首页")}
            </Button>
            <Button
              className="flow-map-shortcut"
              appearance="secondary"
              icon={<ChartBar size={18} />}
              onClick={() => navigate("/flows")}
            >
              {t("Solution flows", "方案流程图")}
            </Button>
            <Menu>
              <MenuTrigger disableButtonEnhancement>
                <Button appearance="subtle">{t("Switch product", "切换产品")} <CaretDown size={14} /></Button>
              </MenuTrigger>
              <MenuPopover>
                <MenuList>
                  <MenuItem icon={<Buildings size={18} />} onClick={() => navigate("/coop")}>{t("Cooperative Web", "合作社 Web")}</MenuItem>
                  <MenuItem icon={<DeviceMobile size={18} />} onClick={() => navigate("/field")}>{t("Field Agent App", "现场人员 APP")}</MenuItem>
                  <MenuItem icon={<Phone size={18} />} onClick={() => navigate("/farmer/ussd")}>{t("Cooperative Farmer USSD", "合作社奶农 USSD")}</MenuItem>
                  <MenuItem icon={<DeviceMobile size={18} />} onClick={() => navigate("/farmer/app")}>{t("Optional Cooperative Farmer App", "可选合作社奶农 APP")}</MenuItem>
                </MenuList>
              </MenuPopover>
            </Menu>
            <div className="workspace-user">
              <span>{isIntegrationOps?"KM":isLoop ? "DM" : "FW"}</span>
              <div><strong>{isIntegrationOps?"Kevin Mutua":isLoop ? "David Mwangi" : "Faith Wambui"}</strong><small>{isIntegrationOps?t("Integration operations","集成运维"):isLoop ? t("Partner operations", "合作运营") : t("Cooperative manager", "合作社经理")}</small></div>
            </div>
          </div>
        </header>
        <main className="product-main" id="main-content" tabIndex={-1}><Outlet /></main>
      </div>
    </div>
  );
}

export function ExperienceShell() {
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  return (
    <div className="experience-shell">
      <header className="experience-topbar">
        <button className="product-brand product-brand--dark" type="button" onClick={() => navigate("/")}>
          <span className="product-brand__mark"><Drop size={18} weight="fill" /></span>
          <span><strong>Co-op Milk</strong><small>{t("Connected product suite", "互联产品套件")}</small></span>
        </button>
        <nav>
          <NavLink to="/field" className={({ isActive }) => isActive ? "active" : ""}>{t("Field App", "现场 APP")}</NavLink>
          <NavLink to="/farmer/ussd" className={({ isActive }) => isActive ? "active" : ""}>{t("Co-op USSD", "合作社 USSD")}</NavLink>
          <NavLink to="/farmer/app" className={({ isActive }) => isActive ? "active" : ""}>{t("Optional Co-op App", "可选合作社 APP")}</NavLink>
        </nav>
        <div className="experience-topbar__actions">
          <ProductBadge tone={location.pathname === "/farmer/app" ? "proposed" : "confirmed"}>{location.pathname === "/farmer/app" ? t("Optional channel", "可选渠道") : t("MVP channel", "MVP 渠道")}</ProductBadge>
          <Button appearance="subtle" onClick={() => setLanguage(language === "en" ? "zh" : "en")}>{language === "en" ? "中文" : "EN"}</Button>
          <Button
            className="demo-home-shortcut"
            appearance="secondary"
            icon={<House size={18} />}
            onClick={() => navigate("/")}
          >
            {t("Demo home", "Demo 首页")}
          </Button>
          <Button
            className="flow-map-shortcut"
            appearance="secondary"
            icon={<ChartBar size={18} />}
            onClick={() => navigate("/flows")}
          >
            {t("Solution flows", "方案流程图")}
          </Button>
          <Button appearance="secondary" onClick={() => navigate("/coop")}>{t("Cooperative Web", "合作社 Web")}</Button>
        </div>
      </header>
      <main className="experience-main" id="main-content"><Outlet /></main>
    </div>
  );
}
