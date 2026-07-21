import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { useLanguage } from "./i18n/LanguageContext";

const OverviewPage = lazy(() =>
  import("./pages/OverviewPage").then((module) => ({
    default: module.OverviewPage,
  })),
);
const AIWorkbenchPage = lazy(() =>
  import("./pages/AIWorkbenchPage").then((module) => ({
    default: module.AIWorkbenchPage,
  })),
);
const CollectionsPage = lazy(() =>
  import("./pages/CollectionsPage").then((module) => ({
    default: module.CollectionsPage,
  })),
);
const VerificationPage = lazy(() =>
  import("./pages/VerificationPage").then((module) => ({
    default: module.VerificationPage,
  })),
);
const PayablesPage = lazy(() =>
  import("./pages/PayablesPage").then((module) => ({
    default: module.PayablesPage,
  })),
);
const UssdPage = lazy(() =>
  import("./pages/UssdPage").then((module) => ({
    default: module.UssdPage,
  })),
);
const AdvancesPage = lazy(() =>
  import("./pages/AdvancesPage").then((module) => ({
    default: module.AdvancesPage,
  })),
);
const LoopIntegrationPage = lazy(() =>
  import("./pages/LoopIntegrationPage").then((module) => ({
    default: module.LoopIntegrationPage,
  })),
);
const SettlementPage = lazy(() =>
  import("./pages/SettlementPage").then((module) => ({
    default: module.SettlementPage,
  })),
);
const DemoGuidePage = lazy(() =>
  import("./pages/DemoGuidePage").then((module) => ({
    default: module.DemoGuidePage,
  })),
);

function RouteLoading() {
  const { t } = useLanguage();
  return (
    <div className="route-loading" role="status" aria-label={t("Loading page", "页面加载中")}>
      <span />
      <span />
      <span />
    </div>
  );
}

export function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Suspense fallback={<RouteLoading />}><OverviewPage /></Suspense>} />
        <Route path="/ai-workbench" element={<Suspense fallback={<RouteLoading />}><AIWorkbenchPage /></Suspense>} />
        <Route path="/collections" element={<Suspense fallback={<RouteLoading />}><CollectionsPage /></Suspense>} />
        <Route path="/verification" element={<Suspense fallback={<RouteLoading />}><VerificationPage /></Suspense>} />
        <Route path="/payables" element={<Suspense fallback={<RouteLoading />}><PayablesPage /></Suspense>} />
        <Route path="/ussd" element={<Suspense fallback={<RouteLoading />}><UssdPage /></Suspense>} />
        <Route path="/advances" element={<Suspense fallback={<RouteLoading />}><AdvancesPage /></Suspense>} />
        <Route path="/loop-integration" element={<Suspense fallback={<RouteLoading />}><LoopIntegrationPage /></Suspense>} />
        <Route path="/settlement" element={<Suspense fallback={<RouteLoading />}><SettlementPage /></Suspense>} />
        <Route path="/guide" element={<Suspense fallback={<RouteLoading />}><DemoGuidePage /></Suspense>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
