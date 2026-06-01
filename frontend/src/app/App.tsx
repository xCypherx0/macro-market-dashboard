import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";

import { MainShell } from "../shared/layout/MainShell";
import { AuthProvider, useAuth } from "../shared/auth/AuthContext";
import { AdminImportRoute } from "../pages/runtime/AdminImportRoute";
import { AlertsRoute } from "../pages/runtime/AlertsRoute";
import { CalendarRoute } from "../pages/runtime/CalendarRoute";
import { DashboardRoute } from "../pages/runtime/DashboardRoute";
import { IndicatorDetailsRoute } from "../pages/runtime/IndicatorDetailsRoute";
import { IndicatorsRoute } from "../pages/runtime/IndicatorsRoute";
import { LoginRoute } from "../pages/runtime/LoginRoute";
import { MarketsRoute } from "../pages/runtime/MarketsRoute";
import { NotFoundRoute } from "../pages/runtime/NotFoundRoute";
import { WatchlistRoute } from "../pages/runtime/WatchlistRoute";

function RequireAuth() {
  const { session } = useAuth();

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return (
    <MainShell>
      <Outlet />
    </MainShell>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/login" element={<LoginRoute />} />
          <Route element={<RequireAuth />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardRoute />} />
            <Route path="/markets" element={<MarketsRoute />} />
            <Route path="/indicators" element={<IndicatorsRoute />} />
            <Route path="/indicators/:indicatorId" element={<IndicatorDetailsRoute />} />
            <Route path="/calendar" element={<CalendarRoute />} />
            <Route path="/watchlist" element={<WatchlistRoute />} />
            <Route path="/alerts" element={<AlertsRoute />} />
            <Route path="/admin/import" element={<AdminImportRoute />} />
          </Route>
          <Route path="*" element={<NotFoundRoute />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
