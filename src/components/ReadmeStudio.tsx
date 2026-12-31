import { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import type { BadgeGroup, ProfileConfig, ReadmeSections, WorkspaceState } from '../types';
import { downloadTextFile, generateProfileReadme } from '../utils/generators';
import { sanitizeHandle, sanitizeUrl, severityTextClass } from '../utils/security';

interface ReadmeStudioProps {
  state: WorkspaceState;
  onUpdateProfile: (patch: Partial<ProfileConfig>) => void;
  onToggleSection: (key: keyof ReadmeSections) => void;
  onToggleBadge: (id: string) => void;
  onNotify: (msg: string) => void;
}

const SECTION_LABELS: Array<{ key: keyof ReadmeSections; label: string; hint: string }> = [
  { key: 'showBanner', label: 'Header Banner', hint: 'Name, role, location & availability' },
  { key: 'showTerminalIntro', label: 'Terminal Intro Block', hint: 'Code-style whoami & contact summary' },
  { key: 'showFocusAreas', label: 'Core Security Focus', hint: 'Pentest, Threat Analysis & Cloud table' },
  { key: 'showSkillBars', label: 'ASCII Skill Bars', hint: 'Synced from your interactive sliders' },
  { key: 'showBadges', label: 'Security Badges', hint: 'Shields.io Markdown badges' },
  { key: 'showResearch', label: 'Vulnerability Research', hint: 'Advisories marked Include in README' },
  { key: 'showProjects', label: 'Featured Repositories', hint: 'Pinned deployable starter projects' },
  { key: 'showDisclosure', label: 'Responsible Disclosure', hint: 'Email, PGP fingerprint & SECURITY.md link' },
  { key: 'showGithubStats', label: 'GitHub Stats Card', hint: 'External github-readme-stats SVG embed' },
];

const BADGE_GROUPS: Array<{ id: BadgeGroup; label: string }> = [
  { id: 'certifications', label: 'Certifications' },
  { id: 'frameworks', label: 'Frameworks' },
  { id: 'tooling', label: 'Tooling & Stack' },
];

export function ReadmeStudio({
  state,
  onUpdateProfile,
  onToggleSection,
  onToggleBadge,
  onNotify,
}: ReadmeStudioProps) {
  const [previewMode, setPreviewMode] = useState<'rendered' | 'markdown'>('rendered');
  const [badgeGroup, setBadgeGroup] = useState<BadgeGroup | 'all'>('all');
  const [copied, setCopied] = useState(false);

  const markdown = useMemo(() => generateProfileReadme(state), [state]);
  const handle = sanitizeHandle(state.profile.githubHandle);
  const selectedBadges = state.badges.filter((b) => b.selected);
  const includedAdvisories = state.advisories.filter((a) => a.includeInReadme);
  const pinnedProjects = state.projects.filter((p) => p.pinnedInReadme);
  const visibleBadges =
    badgeGroup === 'all'
      ? state.badges
      : state.badges.filter((b) => b.group === badgeGroup);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      onNotify('README.md copied to clipboard.');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('Copy failed — use Download README.md instead.');
    }
  };

  const handleDownload = () => {
    downloadTextFile(markdown, 'README.md', 'text/markdown;charset=utf-8');
    onNotify('Downloaded README.md');
  };

  const asciiBar = (level: number) => {
    const filled = Math.round((Math.max(0, Math.min(100, level)) / 100) * 14);
    return '█'.repeat(filled) + '░'.repeat(14 - filled);
  };

  const safeWebsite = sanitizeUrl(state.profile.website);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#232A36] pb-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#EDF1F5]">
            Profile README Studio
          </h1>
          <p className="mt-1.5 text-sm text-[#9AA5B4] max-w-2xl">
            Customize your GitHub profile identity, choose security badges, and preview the exact Markdown before pushing to <span className="font-mono text-[#EDF1F5]">{handle}/{handle}</span>.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md border border-[#232A36] bg-[#10141A] text-[#EDF1F5] hover:bg-[#161B23] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#22C55E]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Markdown'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md bg-[#22C55E] text-[#05130A] hover:bg-[#16A34A] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download README.md</span>
          </button>
        </div>
      </div>

      {/* Main Split Editor + Live Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Controls & Editor */}
        <div className="xl:col-span-5 space-y-6">
          {/* Identity Form */}
          <div className="rounded-lg border border-[#232A36] bg-[#10141A] p-5 space-y-4">
            <h2 className="text-base font-semibold text-[#EDF1F5]">Identity Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="p-name" className="block text-xs text-[#9AA5B4] mb-1">
                  Display Name
                </label>
                <input
                  id="p-name"
                  type="text"
                  value={state.profile.fullName}
                  onChange={(e) => onUpdateProfile({ fullName: e.target.value })}
                  className="w-full rounded-md border border-[#232A36] bg-[#090B0E] px-3 py-2 text-sm text-[#EDF1F5] focus:border-[#22C55E] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="p-handle" className="block text-xs text-[#9AA5B4] mb-1">
                  GitHub Handle
                </label>
                <input
                  id="p-handle"
                  type="text"
                  value={state.profile.githubHandle}
                  onChange={(e) => onUpdateProfile({ githubHandle: e.target.value })}
                  className="w-full rounded-md border border-[#232A36] bg-[#090B0E] px-3 py-2 text-sm font-mono text-[#EDF1F5] focus:border-[#22C55E] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="p-role" className="block text-xs text-[#9AA5B4] mb-1">
                  Primary Role
                </label>
                <input
                  id="p-role"
                  type="text"
                  value={state.profile.roleTitle}
                  onChange={(e) => onUpdateProfile({ roleTitle: e.target.value })}
                  className="w-full rounded-md border border-[#232A36] bg-[#090B0E] px-3 py-2 text-sm text-[#EDF1F5] focus:border-[#22C55E] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="p-location" className="block text-xs text-[#9AA5B4] mb-1">
                  Location
                </label>
                <input
                  id="p-location"
                  type="text"
                  value={state.profile.location}
                  onChange={(e) => onUpdateProfile({ location: e.target.value })}
                  className="w-full rounded-md border border-[#232A36] bg-[#090B0E] px-3 py-2 text-sm text-[#EDF1F5] focus:border-[#22C55E] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="p-email" className="block text-xs text-[#9AA5B4] mb-1">
                  Security Contact Email
                </label>
                <input
                  id="p-email"
                  type="email"
                  value={state.profile.email}
                  onChange={(e) => onUpdateProfile({ email: e.target.value })}
                  className="w-full rounded-md border border-[#232A36] bg-[#090B0E] px-3 py-2 text-sm font-mono text-[#EDF1F5] focus:border-[#22C55E] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="p-website" className="block text-xs text-[#9AA5B4] mb-1">
                  Website / Portfolio URL
                </label>
                <input
                  id="p-website"
                  type="url"
                  value={state.profile.website}
                  onChange={(e) => onUpdateProfile({ website: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-md border border-[#232A36] bg-[#090B0E] px-3 py-2 text-sm font-mono text-[#EDF1F5] focus:border-[#22C55E] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="p-avail" className="block text-xs text-[#9AA5B4] mb-1">
                  Availability Line
                </label>
                <input
                  id="p-avail"
                  type="text"
                  value={state.profile.availability}
                  onChange={(e) => onUpdateProfile({ availability: e.target.value })}
                  className="w-full rounded-md border border-[#232A36] bg-[#090B0E] px-3 py-2 text-sm text-[#EDF1F5] focus:border-[#22C55E] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="p-pgp" className="block text-xs text-[#9AA5B4] mb-1">
                  PGP Key Fingerprint (optional)
                </label>
                <input
                  id="p-pgp"
                  type="text"
                  value={state.profile.pgpFingerprint}
                  onChange={(e) => onUpdateProfile({ pgpFingerprint: e.target.value })}
                  className="w-full rounded-md border border-[#232A36] bg-[#090B0E] px-3 py-2 text-xs font-mono text-[#EDF1F5] focus:border-[#22C55E] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="p-bio" className="block text-xs text-[#9AA5B4] mb-1">
                  Professional Summary
                </label>
                <textarea
                  id="p-bio"
                  rows={3}
                  value={state.profile.bio}
                  onChange={(e) => onUpdateProfile({ bio: e.target.value })}
                  className="w-full rounded-md border border-[#232A36] bg-[#090B0E] px-3 py-2 text-sm text-[#EDF1F5] leading-relaxed focus:border-[#22C55E] focus:outline-none resize-y"
                />
              </div>
            </div>
            <label className="flex items-center gap-2.5 pt-2 text-xs text-[#9AA5B4] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={state.profile.useCustomAvatar}
                onChange={(e) => onUpdateProfile({ useCustomAvatar: e.target.checked })}
                className="accent-[#22C55E] w-4 h-4 rounded"
              />
              <span>Show sample studio portrait avatar on Overview card (unchecked shows initials monogram)</span>
            </label>
          </div>

          {/* Section Toggles */}
          <div className="rounded-lg border border-[#232A36] bg-[#10141A] p-5 space-y-3">
            <h2 className="text-base font-semibold text-[#EDF1F5]">README Sections</h2>
            <div className="divide-y divide-[#1C222D]">
              {SECTION_LABELS.map((item) => (
                <label
                  key={item.key}
                  className="py-2.5 flex items-center justify-between gap-4 cursor-pointer select-none"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#EDF1F5]">{item.label}</div>
                    <div className="text-xs text-[#6E7B8C]">{item.hint}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={state.readmeSections[item.key]}
                    onChange={() => onToggleSection(item.key)}
                    className="accent-[#22C55E] w-4 h-4 shrink-0 cursor-pointer"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Badge Selector */}
          <div className="rounded-lg border border-[#232A36] bg-[#10141A] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-[#EDF1F5]">
                Security Badges ({selectedBadges.length})
              </h2>
              <div className="flex items-center gap-1 p-1 rounded-md bg-[#090B0E] border border-[#232A36]">
                <button
                  type="button"
                  onClick={() => setBadgeGroup('all')}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    badgeGroup === 'all' ? 'bg-[#22C55E] text-[#05130A]' : 'text-[#9AA5B4] hover:text-[#EDF1F5]'
                  }`}
                >
                  All
                </button>
                {BADGE_GROUPS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setBadgeGroup(g.id)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                      badgeGroup === g.id ? 'bg-[#22C55E] text-[#05130A]' : 'text-[#9AA5B4] hover:text-[#EDF1F5]'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {visibleBadges.map((badge) => (
                <button
                  key={badge.id}
                  type="button"
                  onClick={() => onToggleBadge(badge.id)}
                  className={`px-3 py-2 rounded-md border text-left transition-colors cursor-pointer ${
                    badge.selected
                      ? 'border-[#22C55E] bg-[#22C55E]/10 text-[#EDF1F5]'
                      : 'border-[#232A36] bg-[#090B0E] text-[#9AA5B4] hover:border-[#333E4F] hover:text-[#EDF1F5]'
                  }`}
                  aria-pressed={badge.selected}
                >
                  <div className="text-xs font-semibold truncate">{badge.label}</div>
                  <div className="text-[11px] text-[#6E7B8C] truncate">{badge.sublabel}</div>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[#6E7B8C]">
              Preview renders badges locally with safe inline styling. Exported Markdown uses standard Shields.io URLs compatible with GitHub.
            </p>
          </div>
        </div>

        {/* Right: Live Preview / Raw Markdown */}
        <div className="xl:col-span-7 xl:sticky xl:top-20 rounded-lg border border-[#232A36] bg-[#0C0F14] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#232A36] bg-[#10141A] flex items-center justify-between gap-4">
            <span className="font-mono text-xs text-[#9AA5B4] truncate">
              {handle}/README.md
            </span>
            <div className="inline-flex items-center gap-1 p-1 rounded-md bg-[#090B0E] border border-[#232A36] shrink-0">
              <button
                type="button"
                onClick={() => setPreviewMode('rendered')}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  previewMode === 'rendered'
                    ? 'bg-[#22C55E] text-[#05130A]'
                    : 'text-[#9AA5B4] hover:text-[#EDF1F5]'
                }`}
              >
                Preview
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('markdown')}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  previewMode === 'markdown'
                    ? 'bg-[#22C55E] text-[#05130A]'
                    : 'text-[#9AA5B4] hover:text-[#EDF1F5]'
                }`}
              >
                Raw Markdown
              </button>
            </div>
          </div>

          {previewMode === 'markdown' ? (
            <pre className="p-5 font-mono text-xs text-[#CBD5E1] leading-relaxed overflow-x-auto max-h-[780px] overflow-y-auto whitespace-pre">
              {markdown}
            </pre>
          ) : (
            <div className="p-6 space-y-6 text-sm leading-relaxed max-h-[780px] overflow-y-auto">
              {/* Header */}
              <div className="space-y-2 border-b border-[#232A36] pb-5">
                <h2 className="text-2xl font-bold text-[#EDF1F5]">{state.profile.fullName}</h2>
                {state.readmeSections.showBanner ? (
                  <>
                    <p className="text-sm text-[#CBD5E1]">
                      <strong className="text-[#EDF1F5]">{state.profile.roleTitle}</strong> — {state.profile.terminalBannerLine}
                    </p>
                    <p className="text-xs text-[#9AA5B4]">
                      {state.profile.location} · {state.profile.availability}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-[#9AA5B4]">{state.profile.roleTitle}</p>
                )}
              </div>

              {/* Terminal Intro */}
              {state.readmeSections.showTerminalIntro ? (
                <pre className="rounded-md border border-[#232A36] bg-[#090B0E] p-4 font-mono text-xs text-[#CBD5E1] overflow-x-auto whitespace-pre-wrap">
                  {`$ whoami\n${handle} — ${state.profile.roleTitle}\n\n$ cat focus.txt\n${state.profile.bio}\n\n$ cat contact.txt\nEmail: ${state.profile.email}\nGitHub: https://github.com/${handle}${safeWebsite ? `\nWeb: ${safeWebsite}` : ''}`}
                </pre>
              ) : (
                <p className="text-[#CBD5E1]">{state.profile.bio}</p>
              )}

              {/* Focus Table */}
              {state.readmeSections.showFocusAreas ? (
                <div className="space-y-2">
                  <h3 className="text-base font-semibold text-[#EDF1F5]">Core Security Focus</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-[#232A36] text-left text-[#9AA5B4]">
                          <th className="py-2 pr-4 font-semibold">Domain</th>
                          <th className="py-2 font-semibold">Capabilities</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1C222D] text-[#CBD5E1]">
                        <tr>
                          <td className="py-2.5 pr-4 font-semibold text-[#EDF1F5] whitespace-nowrap">Penetration Testing</td>
                          <td className="py-2.5">Web &amp; API assessments, OWASP ASVS reviews, authentication testing, network &amp; AD auditing</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 pr-4 font-semibold text-[#EDF1F5] whitespace-nowrap">Threat Analysis</td>
                          <td className="py-2.5">Threat hunting, Sigma detection engineering, MITRE ATT&amp;CK mapping, PCAP triage, incident response</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 pr-4 font-semibold text-[#EDF1F5] whitespace-nowrap">Cloud &amp; Automation</td>
                          <td className="py-2.5">Kubernetes RBAC review, Python security tooling, CI policy checks, responsible disclosure workflows</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}

              {/* ASCII Skill Bars */}
              {state.readmeSections.showSkillBars ? (
                <div className="space-y-2">
                  <h3 className="text-base font-semibold text-[#EDF1F5]">Skill Matrix</h3>
                  <pre className="rounded-md border border-[#232A36] bg-[#090B0E] p-4 font-mono text-[11px] text-[#CBD5E1] overflow-x-auto leading-relaxed">
                    {state.skills
                      .map(
                        (s) =>
                          `${s.name.padEnd(32, ' ')} ${asciiBar(s.level)}  ${String(s.level).padStart(3, ' ')}%`
                      )
                      .join('\n')}
                  </pre>
                </div>
              ) : null}

              {/* Security Badges (safe inline SVG style matching Shields.io blocks) */}
              {state.readmeSections.showBadges && selectedBadges.length > 0 ? (
                <div className="space-y-2.5">
                  <h3 className="text-base font-semibold text-[#EDF1F5]">
                    Certifications, Frameworks &amp; Tooling
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedBadges.map((badge) => (
                      <span
                        key={badge.id}
                        className="inline-flex items-stretch overflow-hidden rounded-[3px] text-[10px] font-mono font-semibold border border-white/10"
                      >
                        <span className="px-2 py-1 bg-[#1E242E] text-[#EDF1F5]">
                          {badge.label}
                        </span>
                        <span
                          className="px-2 py-1 text-white"
                          style={{ backgroundColor: `#${badge.color}` }}
                        >
                          {badge.sublabel}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Vulnerability Research */}
              {state.readmeSections.showResearch && includedAdvisories.length > 0 ? (
                <div className="space-y-2">
                  <h3 className="text-base font-semibold text-[#EDF1F5]">Recent Vulnerability Research</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-[#232A36] text-left text-[#9AA5B4]">
                          <th className="py-2 pr-3 font-semibold">ID</th>
                          <th className="py-2 pr-3 font-semibold">Research Advisory</th>
                          <th className="py-2 pr-3 font-semibold">Severity</th>
                          <th className="py-2 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1C222D]">
                        {includedAdvisories.map((adv) => (
                          <tr key={adv.id}>
                            <td className="py-2.5 pr-3 font-mono text-[#9AA5B4] whitespace-nowrap">
                              {adv.referenceId}
                            </td>
                            <td className="py-2.5 pr-3 text-[#EDF1F5]">{adv.title}</td>
                            <td className={`py-2.5 pr-3 font-mono whitespace-nowrap tabular-nums ${severityTextClass(adv.severity)}`}>
                              {adv.severity} ({adv.cvssScore.toFixed(1)})
                            </td>
                            <td className="py-2.5 text-[#9AA5B4] whitespace-nowrap">{adv.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}

              {/* Pinned Projects */}
              {state.readmeSections.showProjects && pinnedProjects.length > 0 ? (
                <div className="space-y-2">
                  <h3 className="text-base font-semibold text-[#EDF1F5]">Featured Security Repositories</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-[#232A36] text-left text-[#9AA5B4]">
                          <th className="py-2 pr-3 font-semibold">Repository</th>
                          <th className="py-2 pr-3 font-semibold">Summary</th>
                          <th className="py-2 font-semibold">Language</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1C222D]">
                        {pinnedProjects.map((proj) => (
                          <tr key={proj.id}>
                            <td className="py-2.5 pr-3 font-mono text-[#22C55E] whitespace-nowrap">
                              {proj.slug}
                            </td>
                            <td className="py-2.5 pr-3 text-[#CBD5E1]">{proj.tagline}</td>
                            <td className="py-2.5 text-[#9AA5B4] whitespace-nowrap">{proj.primaryLanguage}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}

              {state.readmeSections.showGithubStats ? (
                <div className="rounded-md border border-dashed border-[#333E4F] bg-[#090B0E] p-4 text-xs text-[#9AA5B4]">
                  <div className="font-mono text-[#EDF1F5] mb-1">GitHub Stats Card (External SVG)</div>
                  Included in exported Markdown using <span className="font-mono text-[#22C55E]">github-readme-stats</span> for <span className="font-mono">@{handle}</span>. It renders automatically once committed to GitHub.
                </div>
              ) : null}

              {/* Responsible Disclosure */}
              {state.readmeSections.showDisclosure ? (
                <div className="border-t border-[#232A36] pt-4 space-y-1.5 text-xs text-[#9AA5B4]">
                  <h3 className="text-sm font-semibold text-[#EDF1F5]">Responsible Disclosure</h3>
                  <p>
                    Security Contact: <span className="font-mono text-[#EDF1F5]">{state.profile.email}</span>
                  </p>
                  <p className="truncate">
                    PGP Fingerprint: <span className="font-mono text-[#CBD5E1]">{state.profile.pgpFingerprint}</span>
                  </p>
                  <p className="italic text-[#6E7B8C] pt-1">
                    All research and tooling in this profile are intended strictly for authorized testing and defensive education.
                  </p>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
