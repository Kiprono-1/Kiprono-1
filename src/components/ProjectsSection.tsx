import { useMemo, useState } from 'react';
import { Check, Code2, Copy, Download, Pin, X } from 'lucide-react';
import { ASSET_PATHS } from '../data/defaults';
import type { DeployableProject, ProfileConfig } from '../types';
import { generateProjectZip, triggerDownload } from '../utils/generators';
import { sanitizeHandle } from '../utils/security';
import { SafeImage } from './SafeImage';

interface ProjectsSectionProps {
  projects: DeployableProject[];
  profile: ProfileConfig;
  onTogglePin: (id: string) => void;
  onNotify: (msg: string) => void;
}

type CategoryFilter = 'All' | DeployableProject['category'];

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Penetration Testing',
  'Threat Analysis',
  'Cloud Security',
  'Reporting',
];

function projectImage(key: DeployableProject['imageKey']): string {
  switch (key) {
    case 'network':
      return ASSET_PATHS.networkGraph;
    case 'kit':
      return ASSET_PATHS.pentestKit;
    default:
      return ASSET_PATHS.heroTerminal;
  }
}

export function ProjectsSection({
  projects,
  profile,
  onTogglePin,
  onNotify,
}: ProjectsSectionProps) {
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [activeProject, setActiveProject] = useState<DeployableProject | null>(null);
  const [activeFileIdx, setActiveFileIdx] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const handle = sanitizeHandle(profile.githubHandle);

  const filtered = useMemo(() => {
    if (category === 'All') return projects;
    return projects.filter((p) => p.category === category);
  }, [projects, category]);

  const copyText = async (text: string, key: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onNotify(msg);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      onNotify('Clipboard access denied — select and copy manually.');
    }
  };

  const handleDownloadProject = async (proj: DeployableProject) => {
    try {
      setDownloadingId(proj.id);
      const blob = await generateProjectZip(proj, profile);
      triggerDownload(blob, `${proj.slug}.zip`);
      onNotify(`Downloaded ${proj.slug}.zip`);
    } catch {
      onNotify('Failed to generate project ZIP.');
    } finally {
      setDownloadingId(null);
    }
  };

  const deployCommand = (slug: string) =>
    `git init -b main && git add . && git commit -m "feat: initial ${slug} release" && gh repo create ${handle}/${slug} --public --source=. --push`;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#232A36] pb-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#EDF1F5]">
            Deployable GitHub Projects
          </h1>
          <p className="mt-1.5 text-sm text-[#9AA5B4] max-w-2xl">
            Ready-to-push starter repositories tailored for penetration testing and threat analysis. Each download includes source code, README, MIT license, and pre-filled deploy commands for <span className="font-mono text-[#EDF1F5]">@{handle}</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-[#10141A] border border-[#232A36] shrink-0">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                category === cat
                  ? 'bg-[#22C55E] text-[#05130A]'
                  : 'text-[#9AA5B4] hover:text-[#EDF1F5]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* 3-column responsive grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((proj) => (
          <article
            key={proj.id}
            className="rounded-lg border border-[#232A36] bg-[#10141A] overflow-hidden flex flex-col"
          >
            <div className="aspect-[16/9] relative bg-[#0C0F14] overflow-hidden border-b border-[#232A36]">
              <SafeImage
                src={projectImage(proj.imageKey)}
                alt={`${proj.name} starter repository preview`}
                className="w-full h-full object-cover object-center"
                fallbackTitle={proj.slug}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#10141A] via-[#10141A]/35 to-transparent"
              />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-xs font-mono text-[#CBD5E1]">
                <span className="truncate">{proj.slug}</span>
                <span className="shrink-0">{proj.primaryLanguage}</span>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col gap-4">
              <div className="space-y-1.5">
                <p className="text-xs text-[#6E7B8C]">
                  {proj.category} · {proj.license}
                </p>
                <h2 className="text-lg font-semibold text-[#EDF1F5]">{proj.name}</h2>
                <p className="text-sm text-[#9AA5B4] leading-relaxed">
                  {proj.description}
                </p>
              </div>

              <div className="text-xs text-[#6E7B8C] mt-auto pt-3 border-t border-[#1C222D]">
                {proj.tags.join(' · ')}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleDownloadProject(proj)}
                  disabled={downloadingId === proj.id}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md bg-[#22C55E] text-[#05130A] hover:bg-[#16A34A] transition-colors cursor-pointer whitespace-nowrap flex-1 min-h-[40px] disabled:opacity-60"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{downloadingId === proj.id ? 'Packing...' : 'Download ZIP'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveProject(proj);
                    setActiveFileIdx(0);
                  }}
                  aria-label={`Inspect source files for ${proj.name}`}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#232A36] text-[#EDF1F5] hover:bg-[#161B23] transition-colors cursor-pointer whitespace-nowrap min-h-[40px]"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Code</span>
                </button>
                <button
                  type="button"
                  onClick={() => onTogglePin(proj.id)}
                  aria-label={proj.pinnedInReadme ? `Unpin ${proj.name} from README` : `Pin ${proj.name} to README`}
                  title={proj.pinnedInReadme ? 'Pinned in README' : 'Pin to README'}
                  className={`inline-flex items-center justify-center w-10 h-10 rounded-md border transition-colors cursor-pointer shrink-0 ${
                    proj.pinnedInReadme
                      ? 'border-[#22C55E] bg-[#22C55E]/15 text-[#22C55E]'
                      : 'border-[#232A36] text-[#6E7B8C] hover:text-[#EDF1F5] hover:bg-[#161B23]'
                  }`}
                >
                  <Pin className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Source & Deploy Modal */}
      {activeProject ? (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${activeProject.name} source code and deploy instructions`}
        >
          <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-lg border border-[#232A36] bg-[#10141A] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#232A36] flex items-center justify-between gap-4 bg-[#0C0F14]">
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-[#EDF1F5] truncate">
                  {activeProject.name}
                </h2>
                <p className="text-xs font-mono text-[#9AA5B4] truncate">
                  github.com/{handle}/{activeProject.slug} · {activeProject.files.length} files included
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close code viewer"
                className="p-2 rounded hover:bg-[#1A212C] text-[#9AA5B4] hover:text-[#EDF1F5] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 flex-1">
              {/* Deploy command */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-[#EDF1F5]">
                    Quick Deploy Command (GitHub CLI)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        deployCommand(activeProject.slug),
                        `cmd-${activeProject.id}`,
                        'Deploy command copied.'
                      )
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-[#22C55E] hover:underline cursor-pointer"
                  >
                    {copiedKey === `cmd-${activeProject.id}` ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedKey === `cmd-${activeProject.id}` ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="rounded-md border border-[#232A36] bg-[#090B0E] p-3 font-mono text-xs text-[#CBD5E1] overflow-x-auto whitespace-pre-wrap break-all">
                  {deployCommand(activeProject.slug)}
                </pre>
              </div>

              {/* Highlights */}
              <ul className="space-y-1 text-xs text-[#9AA5B4] list-disc pl-5">
                {activeProject.deployHighlights.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>

              {/* File tabs + code preview */}
              <div className="rounded-md border border-[#232A36] bg-[#090B0E] overflow-hidden">
                <div className="px-3 py-2 border-b border-[#232A36] bg-[#0C0F14] flex items-center justify-between gap-3 overflow-x-auto">
                  <div className="flex items-center gap-1">
                    {activeProject.files.map((file, idx) => (
                      <button
                        key={file.path}
                        type="button"
                        onClick={() => setActiveFileIdx(idx)}
                        className={`px-3 py-1.5 text-xs font-mono rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          activeFileIdx === idx
                            ? 'bg-[#1A212C] text-[#22C55E]'
                            : 'text-[#9AA5B4] hover:text-[#EDF1F5]'
                        }`}
                      >
                        {file.path}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const f = activeProject.files[activeFileIdx];
                      if (f) {
                        copyText(f.content, `file-${f.path}`, `Copied ${f.path}`);
                      }
                    }}
                    className="inline-flex items-center gap-1 text-xs font-mono text-[#9AA5B4] hover:text-[#EDF1F5] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedKey === `file-${activeProject.files[activeFileIdx]?.path}` ? (
                      <Check className="w-3.5 h-3.5 text-[#22C55E]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>Copy file</span>
                  </button>
                </div>
                <pre className="p-4 font-mono text-xs text-[#CBD5E1] leading-relaxed overflow-x-auto max-h-[340px] overflow-y-auto whitespace-pre">
                  {activeProject.files[activeFileIdx]?.content ?? ''}
                </pre>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#232A36] bg-[#0C0F14] flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => onTogglePin(activeProject.id)}
                className="text-xs font-medium text-[#9AA5B4] hover:text-[#EDF1F5] cursor-pointer"
              >
                {activeProject.pinnedInReadme ? 'Unpin from Profile README' : 'Pin to Profile README'}
              </button>
              <button
                type="button"
                onClick={() => handleDownloadProject(activeProject)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md bg-[#22C55E] text-[#05130A] hover:bg-[#16A34A] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download {activeProject.slug}.zip</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
