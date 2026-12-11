import {
  LayoutDashboard,
  FolderKanban,
  ListTree,
  CheckSquare,
  FlaskConical,
  Sparkles,
  Network,
  FileWarning,
  FileText,
  History,
  Settings,
} from 'lucide-react';

// Single source of truth for the sidebar and the page routes.
// "phase" tells us when each page will be built.
export const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard, phase: 1 },
  { path: '/projects', label: 'Projects', icon: FolderKanban, phase: 2 },
  { path: '/stories', label: 'Stories & Subtasks', icon: ListTree, phase: 2 },
  { path: '/acceptance-criteria', label: 'Acceptance Criteria', icon: CheckSquare, phase: 2 },
  { path: '/test-cases', label: 'Test Cases', icon: FlaskConical, phase: 2 },
  { path: '/ai-analyzer', label: 'AI Test Analyzer', icon: Sparkles, phase: 4 },
  { path: '/coverage', label: 'Coverage & Traceability', icon: Network, phase: 3 },
  { path: '/missing-test-cases', label: 'Missing Test Cases', icon: FileWarning, phase: 5 },
  { path: '/reports', label: 'QA Reports', icon: FileText, phase: 6 },
  { path: '/report-history', label: 'Report History', icon: History, phase: 6 },
  { path: '/settings', label: 'Settings', icon: Settings, phase: 10 },
];
