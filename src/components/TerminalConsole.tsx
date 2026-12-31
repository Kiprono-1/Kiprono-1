import { useEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import type { TabId, WorkspaceState } from '../types';
import { sanitizeHandle } from '../utils/security';

interface TerminalConsoleProps {
  state: WorkspaceState;
  onNavigate: (tab: TabId) => void;
  onExportBundle: () => void;
}

interface LogEntry {
  id: number;
  command: string;
  lines: string[];
  tone?: 'default' | 'accent' | 'error';
}

const QUICK_COMMANDS = ['whoami', 'skills', 'advisories', 'projects', 'badges', 'help'];

export function TerminalConsole({
  state,
  onNavigate,
  onExportBundle,
}: TerminalConsoleProps) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [entries, setEntries] = useState<LogEntry[]>([
    {
      id: 1,
      command: 'whoami',
      lines: [
        `${state.profile.fullName} (@${sanitizeHandle(state.profile.githubHandle)})`,
        `${state.profile.roleTitle} — ${state.profile.specialization}`,
        `Contact: ${state.profile.email}`,
      ],
      tone: 'accent',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(2);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries]);

  const execute = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;

    const lower = trimmed.toLowerCase();
    const [cmd, arg] = lower.split(/\s+/);
    setHistory((prev) => [trimmed, ...prev.slice(0, 24)]);
    setHistoryIdx(-1);

    if (cmd === 'clear') {
      setEntries([]);
      setInput('');
      return;
    }

    let lines: string[] = [];
    let tone: LogEntry['tone'] = 'default';

    switch (cmd) {
      case 'help':
        lines = [
          'Available commands:',
          '  whoami             Display current GitHub profile identity',
          '  skills             Summarize top penetration testing & threat skills',
          '  advisories         List vulnerability research entries',
          '  projects           Show deployable GitHub repositories',
          '  badges             List selected security certifications & frameworks',
          '  goto <section>     Jump to overview | readme | research | projects | reports',
          '  export             Download complete GitHub profile ZIP bundle',
          '  clear              Clear terminal output',
        ];
        break;

      case 'whoami':
        lines = [
          `${state.profile.fullName} (@${sanitizeHandle(state.profile.githubHandle)})`,
          `${state.profile.roleTitle} — ${state.profile.specialization}`,
          `Location: ${state.profile.location}`,
          `Availability: ${state.profile.availability}`,
        ];
        tone = 'accent';
        break;

      case 'skills': {
        const pentest = state.skills.filter((s) => s.domain === 'pentest');
        const threat = state.skills.filter((s) => s.domain === 'threat');
        const avgPentest = Math.round(
          pentest.reduce((acc, s) => acc + s.level, 0) / Math.max(1, pentest.length)
        );
        const avgThreat = Math.round(
          threat.reduce((acc, s) => acc + s.level, 0) / Math.max(1, threat.length)
        );
        lines = [
          `Penetration Testing average: ${avgPentest}% (${pentest.length} capabilities)`,
          `Threat Analysis average:     ${avgThreat}% (${threat.length} capabilities)`,
          ...state.skills
            .slice()
            .sort((a, b) => b.level - a.level)
            .slice(0, 4)
            .map((s) => `  - ${s.name}: ${s.level}%`),
        ];
        break;
      }

      case 'advisories':
      case 'cve':
        lines =
          state.advisories.length === 0
            ? ['No research entries logged yet. Open Research to add one.']
            : state.advisories.map(
                (a) =>
                  `${a.referenceId}  [${a.severity.padEnd(8, ' ')} ${a.cvssScore.toFixed(1)}]  ${a.title}`
              );
        break;

      case 'projects':
        lines = state.projects.map(
          (p) =>
            `${p.pinnedInReadme ? '[pinned]' : '[draft ]'} ${p.slug} — ${p.tagline}`
        );
        break;

      case 'badges': {
        const selected = state.badges.filter((b) => b.selected);
        lines =
          selected.length > 0
            ? [`Selected badges (${selected.length}): ${selected.map((b) => b.label).join(', ')}`]
            : ['No badges selected yet. Open README Studio to enable badges.'];
        break;
      }

      case 'goto': {
        const valid: TabId[] = ['overview', 'readme', 'research', 'projects', 'reports'];
        if (arg && valid.includes(arg as TabId)) {
          onNavigate(arg as TabId);
          lines = [`Navigated to ${arg}.`];
          tone = 'accent';
        } else {
          lines = [`Unknown section. Use: ${valid.join(' | ')}`];
          tone = 'error';
        }
        break;
      }

      case 'export':
        onExportBundle();
        lines = ['Triggered full GitHub profile bundle download (.zip).'];
        tone = 'accent';
        break;

      default:
        lines = [`Command not recognized: ${cmd}. Type "help" for available commands.`];
        tone = 'error';
        break;
    }

    setEntries((prev) => [
      ...prev.slice(-14),
      { id: nextId.current++, command: trimmed, lines, tone },
    ]);
    setInput('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    execute(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const next = Math.min(history.length - 1, historyIdx + 1);
      setHistoryIdx(next);
      setInput(history[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInput('');
      } else {
        const next = historyIdx - 1;
        setHistoryIdx(next);
        setInput(history[next]);
      }
    }
  };

  return (
    <div className="rounded-lg border border-[#232A36] bg-[#0C0F14] overflow-hidden">
      <div className="px-4 py-2.5 border-b border-[#232A36] flex items-center justify-between gap-4 bg-[#10141A]">
        <span className="font-mono text-xs text-[#9AA5B4] truncate">
          {sanitizeHandle(state.profile.githubHandle)}@profile:~
        </span>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => execute(cmd)}
              className="px-2 py-1 text-[11px] font-mono text-[#9AA5B4] hover:text-[#EDF1F5] hover:bg-[#1A212C] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={scrollRef}
        className="p-4 h-52 overflow-y-auto font-mono text-xs leading-relaxed space-y-3"
        aria-live="polite"
      >
        {entries.length === 0 ? (
          <p className="text-[#6E7B8C]">Terminal cleared. Type &quot;help&quot; to inspect commands.</p>
        ) : (
          entries.map((entry) => (
            <div key={entry.id} className="space-y-1">
              <div className="flex items-center gap-2 text-[#EDF1F5]">
                <span className="text-[#22C55E] select-none">$</span>
                <span>{entry.command}</span>
              </div>
              <div
                className={`pl-4 space-y-0.5 whitespace-pre-wrap break-words ${
                  entry.tone === 'error'
                    ? 'text-[#F87171]'
                    : entry.tone === 'accent'
                      ? 'text-[#D1FAE5]'
                      : 'text-[#9AA5B4]'
                }`}
              >
                {entry.lines.map((line, i) => (
                  <div key={i}>{line}</div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="px-4 py-2.5 border-t border-[#232A36] bg-[#10141A] flex items-center gap-2"
      >
        <label htmlFor="terminal-input" className="font-mono text-xs text-[#22C55E] select-none">
          $
        </label>
        <input
          id="terminal-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type help, skills, advisories, projects, or export"
          autoComplete="off"
          spellCheck={false}
          className="flex-1 bg-transparent text-xs font-mono text-[#EDF1F5] placeholder:text-[#6E7B8C] focus:outline-none min-w-0"
        />
        <button
          type="submit"
          aria-label="Run command"
          className="inline-flex items-center justify-center w-7 h-7 rounded text-[#9AA5B4] hover:text-[#22C55E] hover:bg-[#1A212C] transition-colors shrink-0 cursor-pointer"
        >
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
