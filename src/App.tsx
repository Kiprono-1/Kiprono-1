import { useCallback, useEffect, useState } from 'react';
import { Header } from './components/Header';
import { OverviewSection } from './components/OverviewSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ReadmeStudio } from './components/ReadmeStudio';
import { ReportsSection } from './components/ReportsSection';
import { ResearchSection } from './components/ResearchSection';
import { DEFAULT_SKILLS, DEFAULT_WORKSPACE } from './data/defaults';
import type {
  ProfileConfig,
  ReadmeSections,
  TabId,
  VulnerabilityAdvisory,
  WorkspaceState,
} from './types';
import { generateFullBundleZip, triggerDownload } from './utils/generators';
import { sanitizeHandle, validateWorkspaceImport } from './utils/security';

const STORAGE_KEY = 'secforge_workspace_v1';

function loadWorkspace(): WorkspaceState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_WORKSPACE;
    const parsed: unknown = JSON.parse(raw);
    if (validateWorkspaceImport(parsed)) {
      if (parsed.profile.githubHandle === 'kiprono-sec') {
        return {
          ...parsed,
          profile: {
            ...parsed.profile,
            githubHandle: 'Kiprono-1',
            website:
              parsed.profile.website === 'https://github.com/kiprono-sec'
                ? 'https://github.com/Kiprono-1'
                : parsed.profile.website,
            linkedin:
              parsed.profile.linkedin === 'https://linkedin.com/in/kiprono-sec'
                ? ''
                : parsed.profile.linkedin,
          },
        };
      }
      return parsed;
    }
    return DEFAULT_WORKSPACE;
  } catch {
    return DEFAULT_WORKSPACE;
  }
}

export default function App() {
  const [state, setState] = useState<WorkspaceState>(loadWorkspace);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleUpdateProfile = (patch: Partial<ProfileConfig>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const handleToggleSection = (key: keyof ReadmeSections) => {
    setState((prev) => ({
      ...prev,
      readmeSections: {
        ...prev.readmeSections,
        [key]: !prev.readmeSections[key],
      },
    }));
  };

  const handleToggleBadge = (id: string) => {
    setState((prev) => ({
      ...prev,
      badges: prev.badges.map((b) =>
        b.id === id ? { ...b, selected: !b.selected } : b
      ),
    }));
  };

  const handleUpdateSkillLevel = (id: string, level: number) => {
    const clamped = Math.max(10, Math.min(100, Math.round(level)));
    setState((prev) => ({
      ...prev,
      skills: prev.skills.map((s) => (s.id === id ? { ...s, level: clamped } : s)),
    }));
  };

  const handleResetSkills = () => {
    setState((prev) => ({
      ...prev,
      skills: DEFAULT_SKILLS,
    }));
    notify('Skill proficiency levels reset to defaults.');
  };

  const handleSaveAdvisory = (advisory: VulnerabilityAdvisory) => {
    setState((prev) => {
      const exists = prev.advisories.some((a) => a.id === advisory.id);
      const nextAdvisories = exists
        ? prev.advisories.map((a) => (a.id === advisory.id ? advisory : a))
        : [advisory, ...prev.advisories];
      return { ...prev, advisories: nextAdvisories };
    });
    notify('Advisory saved.');
  };

  const handleDeleteAdvisory = (id: string) => {
    setState((prev) => ({
      ...prev,
      advisories: prev.advisories.filter((a) => a.id !== id),
    }));
    notify('Advisory deleted.');
  };

  const handleToggleIncludeInReadme = (id: string) => {
    setState((prev) => ({
      ...prev,
      advisories: prev.advisories.map((a) =>
        a.id === id ? { ...a, includeInReadme: !a.includeInReadme } : a
      ),
    }));
  };

  const handleToggleProjectPin = (id: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === id ? { ...p, pinnedInReadme: !p.pinnedInReadme } : p
      ),
    }));
  };

  const handleExportBundle = async () => {
    try {
      setIsExporting(true);
      const blob = await generateFullBundleZip(state, {
        includeReadme: true,
        includeSecurityPolicy: true,
        includeWorkflow: true,
        includeReports: true,
        includeProjects: true,
      });
      const handle = sanitizeHandle(state.profile.githubHandle);
      triggerDownload(blob, `${handle}-github-profile.zip`);
      notify(`Exported ${handle}-github-profile.zip`);
    } catch {
      notify('Unable to build export bundle.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleResetWorkspace = () => {
    setState(DEFAULT_WORKSPACE);
    notify('Workspace reset to default templates.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#090B0E] text-[#EDF1F5]">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onExportBundle={handleExportBundle}
        isExporting={isExporting}
      />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {activeTab === 'overview' ? (
          <OverviewSection
            state={state}
            onNavigate={setActiveTab}
            onExportBundle={handleExportBundle}
            onUpdateSkillLevel={handleUpdateSkillLevel}
            onResetSkills={handleResetSkills}
          />
        ) : null}

        {activeTab === 'readme' ? (
          <ReadmeStudio
            state={state}
            onUpdateProfile={handleUpdateProfile}
            onToggleSection={handleToggleSection}
            onToggleBadge={handleToggleBadge}
            onNotify={notify}
          />
        ) : null}

        {activeTab === 'research' ? (
          <ResearchSection
            advisories={state.advisories}
            profile={state.profile}
            onSaveAdvisory={handleSaveAdvisory}
            onDeleteAdvisory={handleDeleteAdvisory}
            onToggleIncludeInReadme={handleToggleIncludeInReadme}
            onNotify={notify}
          />
        ) : null}

        {activeTab === 'projects' ? (
          <ProjectsSection
            projects={state.projects}
            profile={state.profile}
            onTogglePin={handleToggleProjectPin}
            onNotify={notify}
          />
        ) : null}

        {activeTab === 'reports' ? (
          <ReportsSection
            state={state}
            onImportWorkspace={setState}
            onResetWorkspace={handleResetWorkspace}
            onNotify={notify}
          />
        ) : null}
      </main>

      <footer className="border-t border-[#232A36] bg-[#090B0E]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#6E7B8C]">
          <span>
            SecForge · Client-side GitHub profile workspace for authorized security research.
          </span>
          <span className="font-mono text-[#9AA5B4]">
            github.com/{sanitizeHandle(state.profile.githubHandle)}
          </span>
        </div>
      </footer>

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-md border border-[#22C55E]/50 bg-[#10141A] px-4 py-2.5 text-xs font-medium text-[#EDF1F5] shadow-lg"
        >
          {toast}
        </div>
      ) : null}
    </div>
  );
}
