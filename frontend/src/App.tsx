import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import AppShell from './components/layout/AppShell';
import Login from './pages/Login';

// Lazy-loaded routes for code splitting
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Chat = lazy(() => import('./pages/Chat'));
const Projects = lazy(() => import('./pages/Projects'));
const Files = lazy(() => import('./pages/Files'));
const KnowledgeBase = lazy(() => import('./pages/KnowledgeBase'));
const Profile = lazy(() => import('./pages/Profile'));
const AdminIndex = lazy(() => import('./pages/admin/Index'));
const IAM = lazy(() => import('./pages/admin/IAM'));
const AIModels = lazy(() => import('./pages/admin/AIModels'));
const ComplianceDashboard = lazy(() => import('./pages/admin/ComplianceDashboard'));
const ActiveSessions = lazy(() => import('./pages/admin/ActiveSessions'));
const PolicyManagement = lazy(() => import('./pages/admin/PolicyManagement'));
const ReportingAnalytics = lazy(() => import('./pages/admin/ReportingAnalytics'));
const DataRiskManagement = lazy(() => import('./pages/admin/DataRiskManagement'));
// Billing + Customer admin (Subagent 2 of 3 — built out per AirGapped rebuild plan)
const BillingOverview = lazy(() => import('./pages/admin/billing/BillingOverview'));
const CustomerDashboard = lazy(() => import('./pages/admin/customers/CustomerDashboard'));
const CustomerProfiles = lazy(() => import('./pages/admin/customers/CustomerProfiles'));
const OnboardingKanban = lazy(() => import('./pages/admin/customers/OnboardingKanban'));
const CustomerBilling = lazy(() => import('./pages/admin/customers/CustomerBilling'));
const CustomerSupport = lazy(() => import('./pages/admin/customers/CustomerSupport'));
const CustomerAnalytics = lazy(() => import('./pages/admin/customers/CustomerAnalytics'));
const SystemHealth = lazy(() => import('./pages/admin/SystemHealth'));
const RBACManagement = lazy(() => import('./pages/admin/RBACManagement'));
const SystemSettings = lazy(() => import('./pages/admin/SystemSettings'));
const CISControls = lazy(() => import('./pages/admin/CISControls'));
const FINTRACCompliance = lazy(() => import('./pages/admin/FINTRACCompliance'));
const SOPManagement = lazy(() => import('./pages/admin/SOPManagement'));
const SuperAdminDashboard = lazy(() => import('./pages/admin/SuperAdminDashboard'));
const FSRACompliance = lazy(() => import('./pages/admin/FSRACompliance'));
const ISO27001Compliance = lazy(() => import('./pages/admin/ISO27001Compliance'));
const AIAnalytics = lazy(() => import('./pages/admin/AIAnalytics'));
const TeamManagement = lazy(() => import('./pages/admin/TeamManagement'));
const Alerts = lazy(() => import("./pages/admin/Alerts"));
const AIPolicies = lazy(() => import("./pages/admin/AIPolicies"));
const Maintenance = lazy(() => import("./pages/admin/Maintenance"));
const Backups = lazy(() => import("./pages/admin/Backups"));
// Compliance topics (Subagent 1 of 3 — FINTRAC, FSRA, ISO 27001, CIS Controls)
const ComplianceTopicRouter = lazy(() => import('./pages/admin/compliance/ComplianceTopicRouter'));

function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  );
}

function LazyRoute({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>;
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user?.roles?.some((r) => ['admin', 'super_admin'].includes(r as unknown as string))) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <AppShell>
              <Routes>
                <Route path="/dashboard" element={<LazyRoute><Dashboard /></LazyRoute>} />
                <Route path="/chat" element={<LazyRoute><Chat /></LazyRoute>} />
                <Route path="/projects" element={<LazyRoute><Projects /></LazyRoute>} />
                <Route path="/files" element={<LazyRoute><Files /></LazyRoute>} />
                <Route path="/knowledge" element={<LazyRoute><KnowledgeBase /></LazyRoute>} />
                <Route path="/profile" element={<LazyRoute><Profile /></LazyRoute>} />
                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <LazyRoute><AdminIndex /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/iam"
                  element={
                    <AdminRoute>
                      <LazyRoute><IAM /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/ai-models"
                  element={
                    <AdminRoute>
                      <LazyRoute><AIModels /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/compliance"
                  element={
                    <AdminRoute>
                      <LazyRoute><ComplianceDashboard /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/sessions"
                  element={
                    <AdminRoute>
                      <LazyRoute><ActiveSessions /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/policies"
                  element={
                    <AdminRoute>
                      <LazyRoute><PolicyManagement /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/reports"
                  element={
                    <AdminRoute>
                      <LazyRoute><ReportingAnalytics /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/risk"
                  element={
                    <AdminRoute>
                      <LazyRoute><DataRiskManagement /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/billing"
                  element={
                    <AdminRoute>
                      <LazyRoute><BillingOverview /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/customers"
                  element={
                    <AdminRoute>
                      <LazyRoute><CustomerDashboard /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/customers/profiles"
                  element={
                    <AdminRoute>
                      <LazyRoute><CustomerProfiles /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/customers/onboarding"
                  element={
                    <AdminRoute>
                      <LazyRoute><OnboardingKanban /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/customers/billing"
                  element={
                    <AdminRoute>
                      <LazyRoute><CustomerBilling /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/customers/support"
                  element={
                    <AdminRoute>
                      <LazyRoute><CustomerSupport /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/customers/analytics"
                  element={
                    <AdminRoute>
                      <LazyRoute><CustomerAnalytics /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/customers/:customerId"
                  element={
                    <AdminRoute>
                      <LazyRoute><CustomerDashboard /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/health"
                  element={
                    <AdminRoute>
                      <LazyRoute><SystemHealth /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/rbac"
                  element={
                    <AdminRoute>
                      <LazyRoute><RBACManagement /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/settings"
                  element={
                    <AdminRoute>
                      <LazyRoute><SystemSettings /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/cis"
                  element={
                    <AdminRoute>
                      <LazyRoute><CISControls /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/fintrac"
                  element={
                    <AdminRoute>
                      <LazyRoute><FINTRACCompliance /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/sops"
                  element={
                    <AdminRoute>
                      <LazyRoute><SOPManagement /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/super-admin"
                  element={
                    <AdminRoute>
                      <LazyRoute><SuperAdminDashboard /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/fsra"
                  element={
                    <AdminRoute>
                      <LazyRoute><FSRACompliance /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/iso27001"
                  element={
                    <AdminRoute>
                      <LazyRoute><ISO27001Compliance /></LazyRoute>
                    </AdminRoute>
                  }
                />
                {/* Compliance topic sub-routes (Subagent 1) — all dispatch through ComplianceTopicRouter */}
                <Route
                  path="/admin/compliance/fintrac/:topic"
                  element={
                    <AdminRoute>
                      <LazyRoute><ComplianceTopicRouter /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/compliance/fintrac"
                  element={
                    <AdminRoute>
                      <LazyRoute><ComplianceTopicRouter /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/compliance/fsra/:topic"
                  element={
                    <AdminRoute>
                      <LazyRoute><ComplianceTopicRouter /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/compliance/fsra"
                  element={
                    <AdminRoute>
                      <LazyRoute><ComplianceTopicRouter /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/compliance/iso27001"
                  element={
                    <AdminRoute>
                      <LazyRoute><ComplianceTopicRouter /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/compliance/cis/:topic"
                  element={
                    <AdminRoute>
                      <LazyRoute><ComplianceTopicRouter /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/compliance/cis"
                  element={
                    <AdminRoute>
                      <LazyRoute><ComplianceTopicRouter /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/ai-analytics"
                  element={
                    <AdminRoute>
                      <LazyRoute><AIAnalytics /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/teams"
                  element={
                    <AdminRoute>
                      <LazyRoute><TeamManagement /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/alerts"
                  element={
                    <AdminRoute>
                      <LazyRoute><Alerts /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/ai-policies"
                  element={
                    <AdminRoute>
                      <LazyRoute><AIPolicies /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/maintenance"
                  element={
                    <AdminRoute>
                      <LazyRoute><Maintenance /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/backups"
                  element={
                    <AdminRoute>
                      <LazyRoute><Backups /></LazyRoute>
                    </AdminRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </AppShell>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
