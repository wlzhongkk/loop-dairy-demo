import {
  ArrowCounterClockwise,
  ArrowsLeftRight,
  Bank,
  BookOpenText,
  CaretDown,
  ChartDonut,
  CheckSquare,
  ClipboardText,
  DeviceMobile,
  Drop,
  House,
  ListChecks,
  Phone,
  Receipt,
  Sparkle,
  Translate,
} from "@phosphor-icons/react";
import { Button, Menu, MenuItem, MenuList, MenuPopover, MenuTrigger } from "@fluentui/react-components";
import { useEffect } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useDemo } from "../store/DemoContext";
import { useLanguage } from "../i18n/LanguageContext";

const navItems = [
  { to: "/", en: "Overview", zh: "运营总览", icon: House },
  { to: "/collections", en: "Field collection", zh: "现场收奶", icon: DeviceMobile },
  { to: "/verification", en: "Verification", zh: "交奶复核", icon: CheckSquare },
  { to: "/payables", en: "Farmer payables", zh: "奶农应付款", icon: Receipt },
  { to: "/ussd", en: "Farmer USSD", zh: "奶农 USSD", icon: Phone },
  { to: "/advances", en: "Advances", zh: "垫款记录", icon: Bank },
  { to: "/loop-integration", en: "LOOP integration", zh: "LOOP 集成", icon: ArrowsLeftRight },
  { to: "/settlement", en: "Settlement", zh: "结算清分", icon: ListChecks },
  { to: "/ai-workbench", en: "Paper import · Optional", zh: "纸质导入 · 可选", icon: Sparkle },
];

const titleMap: Record<string, { en: string; zh: string }> = {
  "/": { en: "Operations overview", zh: "运营总览" },
  "/ai-workbench": { en: "Optional paper import", zh: "可选纸质导入" },
  "/collections": { en: "Field collection app", zh: "现场收奶应用" },
  "/verification": { en: "Delivery verification", zh: "交奶复核" },
  "/payables": { en: "Farmer payables", zh: "奶农应付款" },
  "/ussd": { en: "Farmer USSD", zh: "奶农 USSD" },
  "/advances": { en: "Farmer advances", zh: "奶农垫款" },
  "/loop-integration": { en: "LOOP integration", zh: "LOOP 集成" },
  "/settlement": { en: "Settlement and check-off", zh: "结算与代扣" },
  "/guide": { en: "Demo guide", zh: "演示指南" },
};

export function AppShell() {
  const { resetDemo } = useDemo();
  const { language, setLanguage, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    const main = document.getElementById("main-content");
    main?.focus({ preventScroll: true });
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand__mark" aria-hidden="true">
            <Drop weight="fill" size={19} />
          </div>
          <div>
            <strong>Co-op Milk</strong>
            <span>{t("powered by KiliMax", "由 KiliMax 提供")}</span>
          </div>
        </div>

        <nav className="sidebar__nav" aria-label={t("Primary navigation", "主导航")}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `nav-item${isActive ? " nav-item--active" : ""}`
                }
              >
                <Icon size={20} weight="regular" />
                <span>{t(item.en, item.zh)}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar__footer">
          <NavLink to="/guide" className="nav-item">
            <BookOpenText size={20} />
            <span>{t("Demo guide", "演示指南")}</span>
          </NavLink>
          <button className="reset-button" type="button" onClick={resetDemo}>
            <ArrowCounterClockwise size={18} />
            {t("Reset sample data", "重置示例数据")}
          </button>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div className="topbar__location">
            <span className="topbar__mobile-title">
              {titleMap[location.pathname]
                ? t(titleMap[location.pathname].en, titleMap[location.pathname].zh)
                : t("LOOP Dairy Demo", "LOOP 奶业演示")}
            </span>
            <span className="topbar__desktop-title">
              Githunguri Dairy Cooperative
            </span>
            <span className="sample-label">{t("Sample data", "示例数据")}</span>
          </div>

          <div className="topbar__actions">
            <Button
              appearance="subtle"
              icon={<Translate size={18} />}
              onClick={() => setLanguage(language === "en" ? "zh" : "en")}
              aria-label={t("Switch interface to Chinese", "将界面切换为英文")}
              title={t("Switch to Chinese", "切换为英文")}
              className="language-switch"
            >
              {language === "en" ? "中文" : "EN"}
            </Button>
            <Menu>
              <MenuTrigger disableButtonEnhancement>
                <Button className="experience-switch" appearance="subtle" icon={<ChartDonut size={18} />}>
                  {t("Switch experience", "切换体验")} <CaretDown size={14} />
                </Button>
              </MenuTrigger>
              <MenuPopover>
                <MenuList>
                  <MenuItem
                    icon={<Sparkle size={18} />}
                    onClick={() => navigate("/ai-workbench")}
                  >
                    {t("Optional paper import", "可选纸质导入")}
                  </MenuItem>
                  <MenuItem
                    icon={<ClipboardText size={18} />}
                    onClick={() => navigate("/")}
                  >
                    {t("Cooperative Web", "合作社 Web")}
                  </MenuItem>
                  <MenuItem
                    icon={<DeviceMobile size={18} />}
                    onClick={() => navigate("/collections")}
                  >
                    {t("Field agent app", "现场人员应用")}
                  </MenuItem>
                  <MenuItem
                    icon={<Phone size={18} />}
                    onClick={() => navigate("/ussd")}
                  >
                    {t("Farmer USSD", "奶农 USSD")}
                  </MenuItem>
                  <MenuItem
                    icon={<Bank size={18} />}
                    onClick={() => navigate("/loop-integration")}
                  >
                    {t("LOOP integration", "LOOP 集成")}
                  </MenuItem>
                </MenuList>
              </MenuPopover>
            </Menu>
            <div className="user-chip" aria-label={t("Signed in as Faith Wambui", "当前用户 Faith Wambui")}>
              <div className="user-chip__avatar">FW</div>
              <div>
                <strong>Faith Wambui</strong>
                <span>{t("Cooperative manager", "合作社经理")}</span>
              </div>
            </div>
          </div>
        </header>

        <main className="main-content" id="main-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
