import { Routes, Route } from 'react-router-dom';
import AppLayout from './layouts/AppLayout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import PlaceholderPage from './pages/PlaceholderPage.jsx';
import ProjectsPage from './pages/ProjectsPage.jsx';
import ProjectDetailPage from './pages/ProjectDetailPage.jsx';
import StoriesPage from './pages/StoriesPage.jsx';
import StoryDetailPage from './pages/StoryDetailPage.jsx';
import AcceptanceCriteriaPage from './pages/AcceptanceCriteriaPage.jsx';
import TestCasesPage from './pages/TestCasesPage.jsx';
import TestCaseDetailPage from './pages/TestCaseDetailPage.jsx';
import ImportTestCasesPage from './pages/ImportTestCasesPage.jsx';
import CoveragePage from './pages/CoveragePage.jsx';
import { navItems } from './utils/navigation.js';

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="projects/:id" element={<ProjectDetailPage />} />
        <Route path="acceptance-criteria" element={<AcceptanceCriteriaPage />} />
        <Route path="test-cases" element={<TestCasesPage />} />
        <Route path="test-cases/import" element={<ImportTestCasesPage />} />
        <Route path="test-cases/:id" element={<TestCaseDetailPage />} />
        <Route path="coverage" element={<CoveragePage />} />
        <Route path="stories" element={<StoriesPage />} />
        <Route path="stories/:id" element={<StoryDetailPage />} />
        {navItems
          .filter((item) => item.path !== '/' && item.path !== '/projects' && item.path !== '/stories' && item.path !== '/acceptance-criteria' && item.path !== '/test-cases' && item.path !== '/coverage')
          .map((item) => (
            <Route
              key={item.path}
              path={item.path}
              element={<PlaceholderPage title={item.label} phase={item.phase} />}
            />
          ))}
        <Route path="*" element={<PlaceholderPage title="Page not found" />} />
      </Route>
    </Routes>
  );
}
