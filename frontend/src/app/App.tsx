import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { AppShell } from "../shared/layout/AppShell";
import { AdminImportPage } from "../pages/AdminImportPage";
import { AlertsPage } from "../pages/AlertsPage";
import { CalendarPage } from "../pages/CalendarPage";
import { DashboardPage } from "../pages/DashboardPage";
import { IndicatorDetailsPage } from "../pages/IndicatorDetailsPage";
import { IndicatorsPage } from "../pages/IndicatorsPage";
import { LoginPage } from "../pages/LoginPage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { WatchlistPage } from "../pages/WatchlistPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<AppShell />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/indicators" element={<IndicatorsPage />} />
          <Route path="/indicators/:indicatorId" element={<IndicatorDetailsPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/watchlist" element={<WatchlistPage />} />
          <Route path="/alerts" element={<AlertsPage />} />
          <Route path="/admin/import" element={<AdminImportPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
