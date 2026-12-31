import { ArrowRight, FileCode2, FolderGit2, ShieldCheck } from 'lucide-react';
import { ASSET_PATHS } from '../data/defaults';
import type { TabId, WorkspaceState } from '../types';
import { getInitials, sanitizeHandle } from '../utils/security';
import { SafeImage } from './SafeImage';
import { SkillGraphs } from './SkillGraphs';
import { TerminalConsole } from './TerminalConsole';

interface OverviewSectionProps {
  state: WorkspaceState;
  onNavigate: (tab: TabId) => void;
  onExportBundle: () => void;
  onUpdateSkillLevel: (id: string, level: number) => void;
  onResetSkills: () => void;
}

export function OverviewSection({
  state,
  onNavigate,
  onExportBundle,
  onUpdateSkillLevel,
  onResetSkills,
}: OverviewSectionProps) {
  const { profile, badges, advisories, projects, skills } = state;
  const selectedBadges = badges.filter((b) => b.selected);
  const pinnedProjects = projects.filter((p) => p.pinnedInReadme);
  const handle = sanitizeHandle(profile.githubHandle);
  const avgScore = Math.round(
    skills.reduce((sum, s) => sum + s.level, 0) / Math.max(1, skills.length)
  );

  return (
    <div className="space-y-14">
      {/* Split-Screen Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between gap-8">
          <div className="space-y-5">
            <p className="text-xs font-mono text-[#9AA5B4]">
              github.com/{handle} · {profile.specialization}
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight leading-[1.08] text-[#EDF1F5]">
              Build a GitHub profile built for security work.
            </h1>
            <p className="text-base text-[#9AA5B4] leading-relaxed max-w-[62ch]">
              Customize your penetration testing and threat analysis profile README, curate vulnerability research advisories, tune interactive skill graphs, and export ready-to-push repositories and executive reports.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('readme')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-md bg-[#22C55E] text-[#05130A] hover:bg-[#16A34A] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[42px]"
              >
                <span>Open README Studio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-md border border-[#232A36] text-[#EDF1F5] hover:bg-[#161B23] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[42px]"
              >
                <span>Browse Starter Repos</span>
              </button>
            </div>
          </div>

          <TerminalConsole
            state={state}
            onNavigate={onNavigate}
            onExportBundle={onExportBundle}
          />
        </div>

        {/* Matching-height visual panel */}
        <div className="lg:col-span-5 relative rounded-lg overflow-hidden border border-[#232A36] bg-[#10141A] min-h-[340px] lg:min-h-0 flex flex-col">
          <div className="absolute inset-0">
            <SafeImage
              src={ASSET_PATHS.heroTerminal}
              alt="Minimalist dark cybersecurity workstation with subtle emerald network waveform graphics"
              className="w-full h-full object-cover object-center"
              fallbackTitle="Security Terminal Workspace"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#090B0E] via-[#090B0E]/45 to-[#090B0E]/15"
            />
          </div>

          <div className="relative mt-auto p-6 space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-md border border-[#22C55E]/40 bg-[#090B0E]/90 flex items-center justify-center font-display font-bold text-base text-[#22C55E] shrink-0 overflow-hidden">
                {profile.useCustomAvatar ? (
                  <SafeImage
                    src={ASSET_PATHS.analystAvatar}
                    alt={`${profile.fullName} avatar`}
                    className="w-full h-full object-cover"
                    fallbackTitle={getInitials(profile.fullName)}
                  />
                ) : (
                  getInitials(profile.fullName)
                )}
              </div>
              <div className="min-w-0">
                <div className="text-base font-semibold text-[#EDF1F5] truncate">
                  {profile.fullName}
                </div>
                <div className="text-xs font-mono text-[#CBD5E1] truncate">
                  {profile.roleTitle} · {profile.location}
                </div>
              </div>
            </div>

            <p className="text-xs text-[#CBD5E1] leading-relaxed line-clamp-3">
              {profile.bio}
            </p>

            <div className="pt-3 border-t border-white/15 flex items-center justify-between gap-4 text-xs font-mono text-[#CBD5E1]">
              <span className="truncate">{profile.email}</span>
              <button
                type="button"
                onClick={() => onNavigate('readme')}
                className="text-[#22C55E] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Edit profile
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Full-width 4-column metric strip below hero split */}
      <section aria-label="Workspace summary metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg border border-[#232A36] bg-[#10141A] p-5">
          <p className="text-xs text-[#9AA5B4]">Selected Security Badges</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#EDF1F5] tabular-nums">
            {selectedBadges.length}
            <span className="text-sm font-normal text-[#6E7B8C]"> / {badges.length}</span>
          </p>
          <p className="mt-1 text-xs text-[#6E7B8C]">Certifications, frameworks &amp; tools</p>
        </div>

        <div className="rounded-lg border border-[#232A36] bg-[#10141A] p-5">
          <p className="text-xs text-[#9AA5B4]">Research Advisories</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#EDF1F5] tabular-nums">
            {advisories.length}
            <span className="text-sm font-normal text-[#6E7B8C]">
              {' '}
              ({advisories.filter((a) => a.includeInReadme).length} in README)
            </span>
          </p>
          <p className="mt-1 text-xs text-[#6E7B8C]">Editable vulnerability write-ups</p>
        </div>

        <div className="rounded-lg border border-[#232A36] bg-[#10141A] p-5">
          <p className="text-xs text-[#9AA5B4]">Deployable Projects</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#EDF1F5] tabular-nums">
            {projects.length}
            <span className="text-sm font-normal text-[#6E7B8C]">
              {' '}
              ({pinnedProjects.length} pinned)
            </span>
          </p>
          <p className="mt-1 text-xs text-[#6E7B8C]">One-click GitHub starter ZIPs</p>
        </div>

        <div className="rounded-lg border border-[#232A36] bg-[#10141A] p-5">
          <p className="text-xs text-[#9AA5B4]">Average Capability Index</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#22C55E] tabular-nums">
            {avgScore}%
          </p>
          <p className="mt-1 text-xs text-[#6E7B8C]">Across {skills.length} tracked security skills</p>
        </div>
      </section>

      {/* Interactive Skill Graphs */}
      <SkillGraphs
        skills={skills}
        advisories={advisories}
        onUpdateSkillLevel={onUpdateSkillLevel}
        onResetSkills={onResetSkills}
      />

      {/* Quick Workflow Cards */}
      <section aria-label="Deployment workflow" className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-[#232A36] pt-10">
        <button
          type="button"
          onClick={() => onNavigate('readme')}
          className="text-left rounded-lg border border-[#232A36] bg-[#10141A] hover:border-[#22C55E]/50 transition-colors p-6 flex flex-col gap-3 cursor-pointer"
        >
          <FileCode2 className="w-5 h-5 text-[#22C55E]" strokeWidth={1.75} />
          <h3 className="text-base font-semibold text-[#EDF1F5]">01. Tailor README &amp; Badges</h3>
          <p className="text-sm text-[#9AA5B4] leading-relaxed">
            Edit your handle, bio, disclosure email, and toggle Shields.io security badges with live safe preview.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('research')}
          className="text-left rounded-lg border border-[#232A36] bg-[#10141A] hover:border-[#22C55E]/50 transition-colors p-6 flex flex-col gap-3 cursor-pointer"
        >
          <ShieldCheck className="w-5 h-5 text-[#22C55E]" strokeWidth={1.75} />
          <h3 className="text-base font-semibold text-[#EDF1F5]">02. Document Research</h3>
          <p className="text-sm text-[#9AA5B4] leading-relaxed">
            Replace sample advisory templates with your real lab findings, bug bounties, CVSS scores, and Sigma detections.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('projects')}
          className="text-left rounded-lg border border-[#232A36] bg-[#10141A] hover:border-[#22C55E]/50 transition-colors p-6 flex flex-col gap-3 cursor-pointer"
        >
          <FolderGit2 className="w-5 h-5 text-[#22C55E]" strokeWidth={1.75} />
          <h3 className="text-base font-semibold text-[#EDF1F5]">03. Push Starter Repos</h3>
          <p className="text-sm text-[#9AA5B4] leading-relaxed">
            Download pre-configured GitHub repositories and follow copy-ready git commands to populate your profile.
          </p>
        </button>
      </section>
    </div>
  );
}
