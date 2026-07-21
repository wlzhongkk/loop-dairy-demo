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
} from "@phosphor-icons/react";
import { Button, Menu, MenuItem, MenuList, MenuPopover, MenuTrigger } from "@fluentui/react-components";
import { useEffect } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useDemo } from "../store/DemoContext";

const navItems = [
  { to: "/", label: "Overview", icon: House },
  { to: "/ai-workbench", label: "AI workbench", icon: Sparkle },
  { to: "/collections", label: "Field collection", icon: DeviceMobile },
  { to: "/verification", label: "Verification", icon: CheckSquare },
  { to: "/payables", label: "Farmer payables", icon: Receipt },
  { to: "/ussd", label: "Farmer USSD", icon: Phone },
  { to: "/advances", label: "Advances", icon: Bank },
  { to: "/loop-integration", label: "LOOP integration", icon: ArrowsLeftRight },
  { to: "/settlement", label: "Settlement", icon: ListChecks },
];

const titleMap: Record<string, string> = {
  "/": "Operations overview",
  "/ai-workbench": "AI workbench",
  "/collections": "Field collection app",
  "/verification": "Delivery verification",
  "/payables": "Farmer payables",
  "/ussd": "Farmer USSD",
  "/advances": "Farmer advances",
  "/loop-integration": "LOOP integration",
  "/settlement": "Settlement and check-off",
  "/guide": "Demo guide",
};

export function AppShell() {
  const { resetDemo } = useDemo();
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
            <span>powered by KiliMax</span>
          </div>
        </div>

        <nav className="sidebar__nav" aria-label="Primary navigation">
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
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar__footer">
          <NavLink to="/guide" className="nav-item">
            <BookOpenText size={20} />
            <span>Demo guide</span>
          </NavLink>
          <button className="reset-button" type="button" onClick={resetDemo}>
            <ArrowCounterClockwise size={18} />
            Reset sample data
          </button>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div className="topbar__location">
            <span className="topbar__mobile-title">
              {titleMap[location.pathname] ?? "LOOP Dairy Demo"}
            </span>
            <span className="topbar__desktop-title">
              Githunguri Dairy Cooperative
            </span>
            <span className="sample-label">Sample data</span>
          </div>

          <div className="topbar__actions">
            <Menu>
              <MenuTrigger disableButtonEnhancement>
                <Button appearance="subtle" icon={<ChartDonut size={18} />}>
                  Switch experience <CaretDown size={14} />
                </Button>
              </MenuTrigger>
              <MenuPopover>
                <MenuList>
                  <MenuItem
                    icon={<Sparkle size={18} />}
                    onClick={() => navigate("/ai-workbench")}
                  >
                    AI workbench
                  </MenuItem>
                  <MenuItem
                    icon={<ClipboardText size={18} />}
                    onClick={() => navigate("/")}
                  >
                    Cooperative Web
                  </MenuItem>
                  <MenuItem
                    icon={<DeviceMobile size={18} />}
                    onClick={() => navigate("/collections")}
                  >
                    Field agent app
                  </MenuItem>
                  <MenuItem
                    icon={<Phone size={18} />}
                    onClick={() => navigate("/ussd")}
                  >
                    Farmer USSD
                  </MenuItem>
                  <MenuItem
                    icon={<Bank size={18} />}
                    onClick={() => navigate("/loop-integration")}
                  >
                    LOOP integration
                  </MenuItem>
                </MenuList>
              </MenuPopover>
            </Menu>
            <div className="user-chip" aria-label="Signed in as Faith Wambui">
              <div className="user-chip__avatar">FW</div>
              <div>
                <strong>Faith Wambui</strong>
                <span>Cooperative manager</span>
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
