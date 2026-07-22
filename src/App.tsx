import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ExperienceShell, ProductShell } from "./components/ProductShell";
import { useLanguage } from "./i18n/LanguageContext";
import { ProductSuitePage } from "./pages/ProductSuitePage";
import {
  CollectionLedgerPage,
  CooperativeFacilityPage,
  CooperativeOverviewPage,
  CreditReadinessPage,
  FarmersPage,
  ReconciliationPage,
  RoutesPage,
} from "./pages/CooperativePages";
import {
  LoopFinancePage,
  LoopIntegrationPageV2,
  LoopOverviewPage,
  LoopPartnersPage,
  LoopReadinessPage,
  LoopRecoveryPage,
} from "./pages/LoopPages";
import { FarmerAppPage } from "./pages/FarmerAppPage";
import { ThreeFlowsPage } from "./pages/ThreeFlowsPage";

const AIWorkbenchPage = lazy(() => import("./pages/AIWorkbenchPage").then(m => ({ default: m.AIWorkbenchPage })));
const CollectionsPage = lazy(() => import("./pages/CollectionsPage").then(m => ({ default: m.CollectionsPage })));
const VerificationPage = lazy(() => import("./pages/VerificationPage").then(m => ({ default: m.VerificationPage })));
const PayablesPage = lazy(() => import("./pages/PayablesPage").then(m => ({ default: m.PayablesPage })));
const UssdPage = lazy(() => import("./pages/UssdPage").then(m => ({ default: m.UssdPage })));
const AdvancesPage = lazy(() => import("./pages/AdvancesPage").then(m => ({ default: m.AdvancesPage })));
const SettlementPage = lazy(() => import("./pages/SettlementPage").then(m => ({ default: m.SettlementPage })));
const DemoGuidePage = lazy(() => import("./pages/DemoGuidePage").then(m => ({ default: m.DemoGuidePage })));

function RouteLoading() {
  const { t } = useLanguage();
  return <div className="route-loading" role="status" aria-label={t("Loading page", "页面加载中")}><span/><span/><span/></div>;
}

const suspense = (node: React.ReactNode) => <Suspense fallback={<RouteLoading />}>{node}</Suspense>;

export function App() {
  return <Routes>
    <Route path="/" element={<ProductSuitePage />} />

    <Route element={<ExperienceShell />}>
      <Route path="/field" element={suspense(<CollectionsPage />)} />
      <Route path="/farmer/ussd" element={suspense(<UssdPage />)} />
      <Route path="/farmer/app" element={<FarmerAppPage />} />
    </Route>

    <Route path="/coop" element={<ProductShell variant="cooperative" />}>
      <Route index element={<CooperativeOverviewPage />} />
      <Route path="farmers" element={<FarmersPage />} />
      <Route path="readiness" element={<CreditReadinessPage />} />
      <Route path="routes" element={<RoutesPage />} />
      <Route path="collections" element={<CollectionLedgerPage />} />
      <Route path="verification" element={suspense(<VerificationPage />)} />
      <Route path="payables" element={suspense(<PayablesPage />)} />
      <Route path="advances" element={suspense(<AdvancesPage />)} />
      <Route path="facility" element={<CooperativeFacilityPage />} />
      <Route path="settlement" element={suspense(<SettlementPage />)} />
      <Route path="reconciliation" element={<ReconciliationPage />} />
      <Route path="ai" element={suspense(<AIWorkbenchPage />)} />
    </Route>

    <Route path="/loop" element={<ProductShell variant="loop" />}>
      <Route index element={<LoopOverviewPage />} />
      <Route path="partners" element={<LoopPartnersPage />} />
      <Route path="readiness" element={<LoopReadinessPage />} />
      <Route path="finance" element={<LoopFinancePage />} />
      <Route path="recovery" element={<LoopRecoveryPage />} />
      <Route path="integration" element={<LoopIntegrationPageV2 />} />
    </Route>

    <Route path="/flows" element={<ThreeFlowsPage />} />
    <Route path="/guide" element={suspense(<DemoGuidePage />)} />

    <Route path="/collections" element={<Navigate to="/field" replace />} />
    <Route path="/verification" element={<Navigate to="/coop/verification" replace />} />
    <Route path="/payables" element={<Navigate to="/coop/payables" replace />} />
    <Route path="/ussd" element={<Navigate to="/farmer/ussd" replace />} />
    <Route path="/advances" element={<Navigate to="/coop/advances" replace />} />
    <Route path="/loop-integration" element={<Navigate to="/loop/integration" replace />} />
    <Route path="/settlement" element={<Navigate to="/coop/settlement" replace />} />
    <Route path="/ai-workbench" element={<Navigate to="/coop/ai" replace />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
