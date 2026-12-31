import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import {
  Download,
  FileArchive,
  FileJson,
  FileText,
  Printer,
  RotateCcw,
  Shield,
  Upload,
} from 'lucide-react';
import type { WorkspaceState } from '../types';
import {
  downloadTextFile,
  generateExecutiveReportHtml,
  generateFullBundleZip,
  generateProfileReadme,
  generateResearchCompendiumMarkdown,
  generateSecurityPolicy,
  triggerDownload,
} from '../utils/generators';
import type { BundleOptions } from '../utils/generators';
import { sanitizeHandle, validateWorkspaceImport } from '../utils/security';

interface ReportsSectionProps {
  state: WorkspaceState;
  onImportWorkspace: (next: WorkspaceState) => void;
  onResetWorkspace: () => void;
  onNotify: (msg: string) => void;
}

export function ReportsSection({
  state,
  onImportWorkspace,
  onResetWorkspace,
  onNotify,
}: ReportsSectionProps) {
  const [bundleOptions, setBundleOptions] = useState<BundleOptions>({
    includeReadme: true,
    includeSecurityPolicy: true,
    includeWorkflow: true,
    includeReports: true,
    includeProjects: true,
  });
  const [isBundling, setIsBundling] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handle = sanitizeHandle(state.profile.githubHandle);

  const handleDownloadBundle = async () => {
    try {
      setIsBundling(true);
      const blob = await generateFullBundleZip(state, bundleOptions);
      triggerDownload(blob, `${handle}-github-profile.zip`);
      onNotify(`Downloaded ${handle}-github-profile.zip`);
    } catch {
      onNotify('Failed to generate bundle archive.');
    } finally {
      setIsBundling(false);
    }
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      if (!validateWorkspaceImport(parsed)) {
        onNotify('Invalid backup file format.');
        return;
      }
      onImportWorkspace(parsed);
      onNotify('Workspace imported from JSON backup.');
    } catch {
      onNotify('Could not read JSON backup file.');
    } finally {
      e.target.value = '';
    }
  };

  const handlePrintBrief = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#232A36] pb-5">
        <h1 className="text-3xl font-bold tracking-tight text-[#EDF1F5]">
          Exportable Reports &amp; Bundles
        </h1>
        <p className="mt-1.5 text-sm text-[#9AA5B4] max-w-2xl">
          Download executive-ready capability briefs, full vulnerability research compendiums, responsible disclosure policies, or a complete GitHub profile repository archive. Every file is generated locally in your browser.
        </p>
      </div>

      {/* Primary Bundle Builder */}
      <section className="rounded-lg border border-[#232A36] bg-[#10141A] p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2.5">
            <FileArchive className="w-5 h-5 text-[#22C55E]" />
            <h2 className="text-xl font-semibold text-[#EDF1F5]">
              Complete GitHub Profile Bundle (.zip)
            </h2>
          </div>
          <p className="text-sm text-[#9AA5B4] leading-relaxed">
            Packages your customized profile into a clean directory ready to initialize and push to <span className="font-mono text-[#EDF1F5]">github.com/{handle}/{handle}</span>. Includes a step-by-step <span className="font-mono">QUICK_DEPLOY.md</span> checklist.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {([
              { key: 'includeReadme', label: 'README.md', desc: 'Customized profile & badges' },
              { key: 'includeSecurityPolicy', label: 'SECURITY.md', desc: 'Disclosure policy & PGP' },
              { key: 'includeWorkflow', label: 'GitHub Actions Workflow', desc: 'Hygiene verification YAML' },
              { key: 'includeReports', label: 'Research Reports', desc: 'HTML, Markdown & JSON' },
              { key: 'includeProjects', label: 'Pinned Starter Projects', desc: `${state.projects.filter((p) => p.pinnedInReadme).length} repositories bundled` },
            ] as const).map((item) => (
              <label
                key={item.key}
                className="flex items-start gap-3 p-3 rounded-md border border-[#232A36] bg-[#090B0E] cursor-pointer hover:border-[#333E4F] transition-colors"
              >
                <input
                  type="checkbox"
                  checked={bundleOptions[item.key]}
                  onChange={() =>
                    setBundleOptions((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                  }
                  className="accent-[#22C55E] w-4 h-4 mt-0.5 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#EDF1F5]">{item.label}</div>
                  <div className="text-[11px] text-[#6E7B8C]">{item.desc}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-md border border-[#232A36] bg-[#090B0E] p-5 space-y-4">
          <h3 className="text-sm font-semibold text-[#EDF1F5]">Deployment Steps</h3>
          <ol className="text-xs text-[#9AA5B4] space-y-2 list-decimal pl-4 leading-relaxed">
            <li>Create a public GitHub repo named <span className="font-mono text-[#EDF1F5]">{handle}</span>.</li>
            <li>Download and unzip the bundle below.</li>
            <li>Push <span className="font-mono text-[#EDF1F5]">README.md</span>, <span className="font-mono text-[#EDF1F5]">SECURITY.md</span>, and <span className="font-mono text-[#EDF1F5]">.github/</span> to <span className="font-mono">main</span>.</li>
            <li>Optionally deploy each folder in <span className="font-mono">projects/</span> as its own public repo.</li>
          </ol>
          <button
            type="button"
            onClick={handleDownloadBundle}
            disabled={isBundling}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-md bg-[#22C55E] text-[#05130A] hover:bg-[#16A34A] transition-colors cursor-pointer disabled:opacity-60 min-h-[42px]"
          >
            <Download className="w-4 h-4" />
            <span>{isBundling ? 'Generating Archive...' : 'Download Profile Bundle'}</span>
          </button>
        </div>
      </section>

      {/* Individual Export Formats */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="rounded-lg border border-[#232A36] bg-[#10141A] p-5 flex flex-col gap-3">
          <FileText className="w-5 h-5 text-[#22C55E]" />
          <h3 className="text-base font-semibold text-[#EDF1F5]">Executive HTML Report</h3>
          <p className="text-xs text-[#9AA5B4] leading-relaxed flex-1">
            Standalone, XSS-escaped capability brief with skill matrix, advisories, and print-to-PDF stylesheet.
          </p>
          <button
            type="button"
            onClick={() => {
              downloadTextFile(
                generateExecutiveReportHtml(state),
                `${handle}-security-report.html`,
                'text/html;charset=utf-8'
              );
              onNotify('Downloaded standalone HTML report.');
            }}
            className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-md border border-[#232A36] text-[#EDF1F5] hover:bg-[#161B23] cursor-pointer min-h-[40px]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download HTML</span>
          </button>
        </div>

        <div className="rounded-lg border border-[#232A36] bg-[#10141A] p-5 flex flex-col gap-3">
          <FileText className="w-5 h-5 text-[#38BDF8]" />
          <h3 className="text-base font-semibold text-[#EDF1F5]">Research Compendium</h3>
          <p className="text-xs text-[#9AA5B4] leading-relaxed flex-1">
            All {state.advisories.length} vulnerability research advisories consolidated into a single Markdown report.
          </p>
          <button
            type="button"
            onClick={() => {
              downloadTextFile(
                generateResearchCompendiumMarkdown(state),
                `${handle}-vulnerability-research.md`,
                'text/markdown;charset=utf-8'
              );
              onNotify('Downloaded vulnerability research Markdown.');
            }}
            className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-md border border-[#232A36] text-[#EDF1F5] hover:bg-[#161B23] cursor-pointer min-h-[40px]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Markdown</span>
          </button>
        </div>

        <div className="rounded-lg border border-[#232A36] bg-[#10141A] p-5 flex flex-col gap-3">
          <Shield className="w-5 h-5 text-[#FBBF24]" />
          <h3 className="text-base font-semibold text-[#EDF1F5]">SECURITY.md Policy</h3>
          <p className="text-xs text-[#9AA5B4] leading-relaxed flex-1">
            Responsible disclosure policy pre-filled with your email, PGP fingerprint, and safe harbor terms.
          </p>
          <button
            type="button"
            onClick={() => {
              downloadTextFile(
                generateSecurityPolicy(state.profile),
                'SECURITY.md',
                'text/markdown;charset=utf-8'
              );
              onNotify('Downloaded SECURITY.md');
            }}
            className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-md border border-[#232A36] text-[#EDF1F5] hover:bg-[#161B23] cursor-pointer min-h-[40px]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Policy</span>
          </button>
        </div>

        <div className="rounded-lg border border-[#232A36] bg-[#10141A] p-5 flex flex-col gap-3">
          <Printer className="w-5 h-5 text-[#9AA5B4]" />
          <h3 className="text-base font-semibold text-[#EDF1F5]">README &amp; Print View</h3>
          <p className="text-xs text-[#9AA5B4] leading-relaxed flex-1">
            Export only your profile README.md or open the browser print dialog for a PDF snapshot.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                downloadTextFile(
                  generateProfileReadme(state),
                  'README.md',
                  'text/markdown;charset=utf-8'
                );
                onNotify('Downloaded README.md');
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#232A36] text-[#EDF1F5] hover:bg-[#161B23] cursor-pointer min-h-[40px]"
            >
              <span>README</span>
            </button>
            <button
              type="button"
              onClick={handlePrintBrief}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#232A36] text-[#EDF1F5] hover:bg-[#161B23] cursor-pointer min-h-[40px]"
            >
              <span>Print</span>
            </button>
          </div>
        </div>
      </section>

      {/* Workspace Backup & Restore */}
      <section className="rounded-lg border border-[#232A36] bg-[#10141A] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FileJson className="w-4 h-4 text-[#22C55E]" />
            <h2 className="text-base font-semibold text-[#EDF1F5]">Local Workspace Backup</h2>
          </div>
          <p className="text-xs text-[#9AA5B4]">
            All customizations are stored locally in your browser. Export a validated JSON snapshot to move between devices or reset to defaults.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => {
              downloadTextFile(
                JSON.stringify(state, null, 2),
                `secforge-backup-${handle}.json`,
                'application/json;charset=utf-8'
              );
              onNotify('Exported workspace JSON backup.');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#232A36] text-[#EDF1F5] hover:bg-[#161B23] cursor-pointer min-h-[40px]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#232A36] text-[#EDF1F5] hover:bg-[#161B23] cursor-pointer min-h-[40px]"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
          </button>
          <button
            type="button"
            onClick={onResetWorkspace}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#232A36] text-[#F87171] hover:bg-[#EF4444]/10 cursor-pointer min-h-[40px]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </section>
    </div>
  );
}
