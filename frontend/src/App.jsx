import { Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import AppLayout from './components/layout/AppLayout.jsx';
import ClaimCreationPage from './pages/ClaimCreationPage.jsx';
import ClaimExplorerPage from './pages/ClaimExplorerPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import EvidencePage from './pages/EvidencePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import ReviewWorkflowPage from './pages/ReviewWorkflowPage.jsx';
import SqlRunnerPage from './pages/SqlRunnerPage.jsx';
import SubmitterPage from './pages/SubmitterPage.jsx';

function App() {
  return (
    <>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/submitters" element={<SubmitterPage />} />
          <Route path="/claims/new" element={<ClaimCreationPage />} />
          <Route path="/evidence" element={<EvidencePage />} />
          <Route path="/reviews" element={<ReviewWorkflowPage />} />
          <Route path="/explorer" element={<ClaimExplorerPage />} />
          <Route path="/query-runner" element={<SqlRunnerPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
      <Toaster richColors closeButton theme="light" position="top-right" />
    </>
  );
}

export default App;
