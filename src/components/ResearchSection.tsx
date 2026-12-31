import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Download,
  Edit3,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {
  ProfileConfig,
  ResearchCategory,
  Severity,
  VulnerabilityAdvisory,
} from '../types';
import { downloadTextFile, generateAdvisoryMarkdown } from '../utils/generators';
import { severityTextClass } from '../utils/security';

interface ResearchSectionProps {
  advisories: VulnerabilityAdvisory[];
  profile: ProfileConfig;
  onSaveAdvisory: (advisory: VulnerabilityAdvisory) => void;
  onDeleteAdvisory: (id: string) => void;
  onToggleIncludeInReadme: (id: string) => void;
  onNotify: (msg: string) => void;
}

const SEVERITIES: Array<Severity | 'All'> = ['All', 'Critical', 'High', 'Medium', 'Low'];
const CATEGORIES: Array<ResearchCategory | 'All'> = [
  'All',
  'Web Pentest',
  'API Security',
  'Cloud Security',
  'Network',
  'Threat Analysis',
];

function emptyAdvisory(nextIndex: number): VulnerabilityAdvisory {
  const num = String(nextIndex).padStart(2, '0');
  return {
    id: `adv-${Date.now()}`,
    referenceId: `ADV-2026-${num}`,
    title: '',
    severity: 'High',
    cvssScore: 7.5,
    cvssVector: 'CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:N/A:N',
    category: 'Web Pentest',
    status: 'Lab Research',
    date: new Date().toISOString().slice(0, 10),
    affectedTarget: '',
    summary: '',
    impact: '',
    remediation: '',
    detectionNote: '',
    mitreTechnique: '',
    includeInReadme: true,
    isDraftTemplate: false,
  };
}

export function ResearchSection({
  advisories,
  profile,
  onSaveAdvisory,
  onDeleteAdvisory,
  onToggleIncludeInReadme,
  onNotify,
}: ResearchSectionProps) {
  const [query, setQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<Severity | 'All'>('All');
  const [categoryFilter, setCategoryFilter] = useState<ResearchCategory | 'All'>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<VulnerabilityAdvisory | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return advisories.filter((a) => {
      if (severityFilter !== 'All' && a.severity !== severityFilter) return false;
      if (categoryFilter !== 'All' && a.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        a.referenceId.toLowerCase().includes(q) ||
        a.title.toLowerCase().includes(q) ||
        a.affectedTarget.toLowerCase().includes(q) ||
        a.mitreTechnique.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q)
      );
    });
  }, [advisories, query, severityFilter, categoryFilter]);

  const selected = advisories.find((a) => a.id === selectedId) ?? null;

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    onSaveAdvisory({
      ...editing,
      referenceId: editing.referenceId.trim() || 'ADV-CUSTOM',
      title: editing.title.trim(),
      cvssScore: Math.max(0, Math.min(10, Number(editing.cvssScore) || 0)),
    });
    setSelectedId(editing.id);
    setEditing(null);
  };

  const handleExportMd = (adv: VulnerabilityAdvisory) => {
    downloadTextFile(
      generateAdvisoryMarkdown(adv, profile),
      `${adv.referenceId.toLowerCase()}.md`,
      'text/markdown;charset=utf-8'
    );
    onNotify(`Exported ${adv.referenceId}.md`);
  };

  const handleExportJson = (adv: VulnerabilityAdvisory) => {
    downloadTextFile(
      JSON.stringify(adv, null, 2),
      `${adv.referenceId.toLowerCase()}.json`,
      'application/json;charset=utf-8'
    );
    onNotify(`Exported ${adv.referenceId}.json`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#232A36] pb-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#EDF1F5]">
            Vulnerability Research
          </h1>
          <p className="mt-1.5 text-sm text-[#9AA5B4] max-w-2xl">
            Manage lab findings, coordinated disclosures, and threat analysis write-ups. Entries below start as editable sample templates—replace them with your own verified research before publishing.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setEditing(emptyAdvisory(advisories.length + 1))}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md bg-[#22C55E] text-[#05130A] hover:bg-[#16A34A] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
        >
          <Plus className="w-4 h-4" />
          <span>Add Advisory</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#6E7B8C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ID, title, target, or ATT&CK technique"
            className="w-full rounded-md border border-[#232A36] bg-[#10141A] pl-9 pr-3 py-2 text-sm text-[#EDF1F5] placeholder:text-[#6E7B8C] focus:border-[#22C55E] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 p-1 rounded-md bg-[#10141A] border border-[#232A36]">
            {SEVERITIES.map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  severityFilter === sev
                    ? 'bg-[#22C55E] text-[#05130A]'
                    : 'text-[#9AA5B4] hover:text-[#EDF1F5]'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as ResearchCategory | 'All')}
            className="rounded-md border border-[#232A36] bg-[#10141A] px-3 py-2 text-xs text-[#EDF1F5] focus:border-[#22C55E] focus:outline-none cursor-pointer"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table + Side Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className={`${selected ? 'lg:col-span-7' : 'lg:col-span-12'} rounded-lg border border-[#232A36] bg-[#10141A] overflow-hidden`}>
          {filtered.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm text-[#9AA5B4]">No advisories match your current filters.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSeverityFilter('All');
                  setCategoryFilter('All');
                }}
                className="px-4 py-2 text-xs font-medium rounded-md border border-[#232A36] text-[#EDF1F5] hover:bg-[#161B23] cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[#232A36] text-left text-xs text-[#9AA5B4] bg-[#0C0F14]">
                    <th className="py-3 px-4 font-semibold">ID</th>
                    <th className="py-3 px-4 font-semibold">Advisory</th>
                    <th className="py-3 px-4 font-semibold">Severity</th>
                    <th className="py-3 px-4 font-semibold">README</th>
                    <th className="py-3 px-4 font-semibold text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1C222D]">
                  {filtered.map((adv) => {
                    const active = adv.id === selectedId;
                    return (
                      <tr
                        key={adv.id}
                        onClick={() => setSelectedId(adv.id)}
                        className={`transition-colors cursor-pointer ${
                          active ? 'bg-[#161D26]' : 'hover:bg-[#141922]'
                        }`}
                      >
                        <td className="py-3 px-4 font-mono text-xs text-[#9AA5B4] whitespace-nowrap">
                          {adv.referenceId}
                        </td>
                        <td className="py-3 px-4 min-w-[220px]">
                          <div className="text-sm font-medium text-[#EDF1F5] line-clamp-1">
                            {adv.title}
                          </div>
                          <div className="text-xs text-[#6E7B8C] mt-0.5">
                            {adv.category} · {adv.status}
                            {adv.isDraftTemplate ? ' · Sample template' : ''}
                          </div>
                        </td>
                        <td className={`py-3 px-4 font-mono text-xs whitespace-nowrap tabular-nums ${severityTextClass(adv.severity)}`}>
                          {adv.severity} · {adv.cvssScore.toFixed(1)}
                        </td>
                        <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => onToggleIncludeInReadme(adv.id)}
                            className={`text-xs font-mono cursor-pointer hover:underline ${
                              adv.includeInReadme ? 'text-[#22C55E]' : 'text-[#6E7B8C]'
                            }`}
                          >
                            {adv.includeInReadme ? 'Included' : 'Hidden'}
                          </button>
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-[#9AA5B4] text-right whitespace-nowrap tabular-nums">
                          {adv.date}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Detail Drawer */}
        {selected ? (
          <aside className="lg:col-span-5 rounded-lg border border-[#232A36] bg-[#10141A] p-5 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-[#232A36] pb-4">
              <div className="space-y-1 min-w-0">
                <div className="text-xs font-mono text-[#9AA5B4]">
                  {selected.referenceId} ·{' '}
                  <span className={severityTextClass(selected.severity)}>
                    {selected.severity} ({selected.cvssScore.toFixed(1)})
                  </span>
                </div>
                <h2 className="text-lg font-semibold text-[#EDF1F5] leading-snug">
                  {selected.title}
                </h2>
                <p className="text-xs text-[#6E7B8C]">
                  {selected.category} · {selected.status} · {selected.date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close advisory details"
                className="p-1.5 rounded hover:bg-[#1A212C] text-[#9AA5B4] hover:text-[#EDF1F5] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-sm leading-relaxed">
              <div>
                <div className="text-xs text-[#6E7B8C] mb-1">Affected Target</div>
                <div className="text-[#EDF1F5] font-mono text-xs">{selected.affectedTarget}</div>
              </div>
              <div>
                <div className="text-xs text-[#6E7B8C] mb-1">CVSS v3.1 Vector</div>
                <div className="text-[#CBD5E1] font-mono text-xs break-all">{selected.cvssVector}</div>
              </div>
              {selected.mitreTechnique ? (
                <div>
                  <div className="text-xs text-[#6E7B8C] mb-1">MITRE ATT&amp;CK Mapping</div>
                  <div className="text-[#CBD5E1] text-xs font-mono">{selected.mitreTechnique}</div>
                </div>
              ) : null}
              <div>
                <div className="text-xs text-[#6E7B8C] mb-1">Summary</div>
                <p className="text-[#CBD5E1]">{selected.summary}</p>
              </div>
              <div>
                <div className="text-xs text-[#6E7B8C] mb-1">Impact</div>
                <p className="text-[#CBD5E1]">{selected.impact}</p>
              </div>
              <div>
                <div className="text-xs text-[#6E7B8C] mb-1">Remediation</div>
                <p className="text-[#CBD5E1]">{selected.remediation}</p>
              </div>
              <div>
                <div className="text-xs text-[#6E7B8C] mb-1">Detection Engineering Note</div>
                <p className="text-[#CBD5E1]">{selected.detectionNote}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#232A36] flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleExportMd(selected)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md bg-[#22C55E] text-[#05130A] hover:bg-[#16A34A] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Markdown</span>
              </button>
              <button
                type="button"
                onClick={() => handleExportJson(selected)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#232A36] text-[#EDF1F5] hover:bg-[#161B23] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>JSON</span>
              </button>
              <button
                type="button"
                onClick={() => setEditing({ ...selected })}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#232A36] text-[#EDF1F5] hover:bg-[#161B23] cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteAdvisory(selected.id);
                  setSelectedId(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#232A36] text-[#F87171] hover:bg-[#EF4444]/10 cursor-pointer ml-auto"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </aside>
        ) : null}
      </div>

      {/* Add / Edit Advisory Modal */}
      {editing ? (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Edit vulnerability advisory"
        >
          <form
            onSubmit={handleFormSubmit}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg border border-[#232A36] bg-[#10141A] p-6 space-y-5"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#232A36] pb-3">
              <h2 className="text-lg font-semibold text-[#EDF1F5]">
                {advisories.some((a) => a.id === editing.id)
                  ? 'Edit Advisory'
                  : 'New Research Advisory'}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Cancel editing"
                className="p-1.5 rounded hover:bg-[#1A212C] text-[#9AA5B4] hover:text-[#EDF1F5] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="adv-ref" className="block text-xs text-[#9AA5B4] mb-1">
                  Reference ID
                </label>
                <input
                  id="adv-ref"
                  type="text"
                  required
                  value={editing.referenceId}
                  onChange={(e) => setEditing({ ...editing, referenceId: e.target.value })}
                  className="w-full rounded-md border border-[#232A36] bg-[#090B0E] px-3 py-2 text-sm font-mono text-[#EDF1F5] focus:border-[#22C55E] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="adv-date" className="block text-xs text-[#9AA5B4] mb-1">
                  Date
                </label>
                <input
                  id="adv-date"
                  type="date"
                  value={editing.date}
                  onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                  className="w-full rounded-md border border-[#232A36] bg-[#090B0E] px-3 py-2 text-sm font-mono text-[#EDF1F5] focus:border-[#22C55E] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="adv-title" className="block text-xs text-[#9AA5B4] mb-1">
                  Title
                </label>
                <input
                  id="adv-title"
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="Concise vulnerability or threat research title"
                  className="w-full rounded-md border border-[#232A36] bg-[#090B0E] px-3 py-2 text-sm text-[#EDF1F5] focus:border-[#22C55E] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="adv-sev" className="block text-xs text-[#9AA5B4] mb-1">
                  Severity
                </label>
                <select
                  id="adv-sev"
                  value={editing.severity}
                  onChange={(e) => setEditing({ ...editing, severity: e.target.value as Severity })}
                  className="w-full rounded-md border border-[#232A36] bg-[#090B0E] px-3 py-2 text-sm text-[#EDF1F5] focus:border-[#22C55E] focus:outline-none"
                >
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
              <div>
                <label htmlFor="adv-cvss" className="block text-xs text-[#9AA5B4] mb-1">
                  CVSS Score (0.0 – 10.0)
                </label>
                <input
                  id="adv-cvss"
                  type="number"
                  min={0}
                  max={10}
                  step={0.1}
                  value={editing.cvssScore}
                  onChange={(e) => setEditing({ ...editing, cvssScore: Number(e.target.value) })}
                  className="w-full rounded-md border border-[#232A36] bg-[#090B0E] px-3 py-2 text-sm font-mono text-[#EDF1F5] focus:border-[#22C55E] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="adv-cat" className="block text-xs text-[#9AA5B4] mb-1">
                  Category
                </label>
                <select
                  id="adv-cat"
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value as ResearchCategory })
                  }
                  className="w-full rounded-md border border-[#232A36] bg-[#090B0E] px-3 py-2 text-sm text-[#EDF1F5] focus:border-[#22C55E] focus:outline-none"
                >
                  <option value="Web Pentest">Web Pentest</option>
                  <option value="API Security">API Security</option>
                  <option value="Cloud Security">Cloud Security</option>
                  <option value="Network">Network</option>
                  <option value="Threat Analysis">Threat Analysis</option>
                </select>
              </div>
              <div>
                <label htmlFor="adv-status" className="block text-xs text-[#9AA5B4] mb-1">
                  Status
                </label>
                <select
                  id="adv-status"
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      status: e.target.value as VulnerabilityAdvisory['status'],
                    })
                  }
                  className="w-full rounded-md border border-[#232A36] bg-[#090B0E] px-3 py-2 text-sm text-[#EDF1F5] focus:border-[#22C55E] focus:outline-none"
                >
                  <option value="Lab Research">Lab Research</option>
                  <option value="Coordinated">Coordinated</option>
                  <option value="Disclosed">Disclosed</option>
                  <option value="Patched">Patched</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="adv-target" className="block text-xs text-[#9AA5B4] mb-1">
                  Affected Target / Scope
                </label>
                <input
                  id="adv-target"
                  type="text"
                  value={editing.affectedTarget}
                  onChange={(e) => setEditing({ ...editing, affectedTarget: e.target.value })}
                  className="w-full rounded-md border border-[#232A36] bg-[#090B0E] px-3 py-2 text-sm text-[#EDF1F5] focus:border-[#22C55E] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="adv-mitre" className="block text-xs text-[#9AA5B4] mb-1">
                  MITRE ATT&amp;CK Technique
                </label>
                <input
                  id="adv-mitre"
                  type="text"
                  value={editing.mitreTechnique}
                  onChange={(e) => setEditing({ ...editing, mitreTechnique: e.target.value })}
                  placeholder="e.g., T1190 — Exploit Public-Facing Application"
                  className="w-full rounded-md border border-[#232A36] bg-[#090B0E] px-3 py-2 text-sm font-mono text-[#EDF1F5] focus:border-[#22C55E] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="adv-summary" className="block text-xs text-[#9AA5B4] mb-1">
                  Summary
                </label>
                <textarea
                  id="adv-summary"
                  rows={2}
                  value={editing.summary}
                  onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                  className="w-full rounded-md border border-[#232A36] bg-[#090B0E] px-3 py-2 text-sm text-[#EDF1F5] focus:border-[#22C55E] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="adv-impact" className="block text-xs text-[#9AA5B4] mb-1">
                  Impact
                </label>
                <textarea
                  id="adv-impact"
                  rows={2}
                  value={editing.impact}
                  onChange={(e) => setEditing({ ...editing, impact: e.target.value })}
                  className="w-full rounded-md border border-[#232A36] bg-[#090B0E] px-3 py-2 text-sm text-[#EDF1F5] focus:border-[#22C55E] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="adv-rem" className="block text-xs text-[#9AA5B4] mb-1">
                  Remediation
                </label>
                <textarea
                  id="adv-rem"
                  rows={2}
                  value={editing.remediation}
                  onChange={(e) => setEditing({ ...editing, remediation: e.target.value })}
                  className="w-full rounded-md border border-[#232A36] bg-[#090B0E] px-3 py-2 text-sm text-[#EDF1F5] focus:border-[#22C55E] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="adv-det" className="block text-xs text-[#9AA5B4] mb-1">
                  Detection Engineering Note
                </label>
                <textarea
                  id="adv-det"
                  rows={2}
                  value={editing.detectionNote}
                  onChange={(e) => setEditing({ ...editing, detectionNote: e.target.value })}
                  className="w-full rounded-md border border-[#232A36] bg-[#090B0E] px-3 py-2 text-sm text-[#EDF1F5] focus:border-[#22C55E] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#232A36]">
              <label className="flex items-center gap-2 text-xs text-[#9AA5B4] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.includeInReadme}
                  onChange={(e) => setEditing({ ...editing, includeInReadme: e.target.checked })}
                  className="accent-[#22C55E] w-4 h-4"
                />
                <span>Include in README</span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 text-xs font-medium rounded-md border border-[#232A36] text-[#9AA5B4] hover:text-[#EDF1F5] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-md bg-[#22C55E] text-[#05130A] hover:bg-[#16A34A] cursor-pointer"
                >
                  Save Advisory
                </button>
              </div>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
