import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { RotateCcw } from 'lucide-react';
import type { Severity, SkillItem, VulnerabilityAdvisory } from '../types';
import { severityColor } from '../utils/security';

interface SkillGraphsProps {
  skills: SkillItem[];
  advisories: VulnerabilityAdvisory[];
  onUpdateSkillLevel: (id: string, level: number) => void;
  onResetSkills: () => void;
}

type DomainFilter = 'all' | 'pentest' | 'threat';

export function SkillGraphs({
  skills,
  advisories,
  onUpdateSkillLevel,
  onResetSkills,
}: SkillGraphsProps) {
  const [filter, setFilter] = useState<DomainFilter>('all');

  const filteredSkills = useMemo(() => {
    if (filter === 'all') return skills;
    return skills.filter((s) => s.domain === filter);
  }, [skills, filter]);

  const radarData = useMemo(() => {
    const avg = (ids: string[]) => {
      const subset = skills.filter((s) => ids.includes(s.id));
      if (subset.length === 0) return 0;
      return Math.round(subset.reduce((sum, s) => sum + s.level, 0) / subset.length);
    };

    return [
      { axis: 'Web & API', score: avg(['web-pentest', 'auth-review']) },
      { axis: 'Network & AD', score: avg(['network-pentest', 'packet-forensics']) },
      { axis: 'Cloud & K8s', score: avg(['cloud-audit']) },
      { axis: 'Threat Hunt', score: avg(['threat-hunting', 'threat-modeling']) },
      { axis: 'Detection / IR', score: avg(['siem-engineering', 'incident-response']) },
      { axis: 'Scripting / Report', score: avg(['exploit-dev', 'reporting', 'malware-triage']) },
    ];
  }, [skills]);

  const barData = useMemo(
    () =>
      filteredSkills.map((s) => ({
        name: s.name.length > 22 ? s.name.slice(0, 21) + '…' : s.name,
        fullName: s.name,
        level: s.level,
        domain: s.domain,
        tools: s.tools,
      })),
    [filteredSkills]
  );

  const severityData = useMemo(() => {
    const order: Severity[] = ['Critical', 'High', 'Medium', 'Low'];
    return order.map((sev) => ({
      severity: sev,
      count: advisories.filter((a) => a.severity === sev).length,
      color: severityColor(sev),
    }));
  }, [advisories]);

  return (
    <section aria-labelledby="skill-graphs-heading" className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#232A36] pb-5">
        <div>
          <h2 id="skill-graphs-heading" className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#EDF1F5]">
            Interactive Skill Graphs
          </h2>
          <p className="mt-1.5 text-sm text-[#9AA5B4] max-w-2xl">
            Adjust proficiency sliders below to update your charts, README ASCII skill bars, and exported capability report in real time.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <div className="inline-flex items-center gap-1 p-1 rounded-md bg-[#10141A] border border-[#232A36]">
            {([
              { id: 'all', label: 'All' },
              { id: 'pentest', label: 'Pentest' },
              { id: 'threat', label: 'Threat Analysis' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === tab.id
                    ? 'bg-[#22C55E] text-[#05130A]'
                    : 'text-[#9AA5B4] hover:text-[#EDF1F5]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onResetSkills}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#232A36] text-[#9AA5B4] hover:text-[#EDF1F5] hover:bg-[#161B23] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Primary Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Radar Capability Chart */}
        <div className="lg:col-span-5 rounded-lg border border-[#232A36] bg-[#10141A] p-5 flex flex-col">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-[#EDF1F5]">Security Coverage Radar</h3>
            <p className="text-xs text-[#9AA5B4] mt-0.5">
              Composite strength across offensive and defensive disciplines
            </p>
          </div>
          <div className="w-full h-[300px] min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                <PolarGrid stroke="#232A36" />
                <PolarAngleAxis
                  dataKey="axis"
                  tick={{ fill: '#9AA5B4', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tick={{ fill: '#6E7B8C', fontSize: 10 }}
                  axisLine={false}
                />
                <Radar
                  name="Proficiency"
                  dataKey="score"
                  stroke="#22C55E"
                  strokeWidth={2}
                  fill="#22C55E"
                  fillOpacity={0.22}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0C0F14',
                    borderColor: '#232A36',
                    borderRadius: 6,
                    fontSize: 12,
                    color: '#EDF1F5',
                    fontFamily: 'JetBrains Mono, monospace',
                  }}
                  formatter={(value) => [`${value}%`, 'Proficiency']}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Horizontal Proficiency Bar Chart */}
        <div className="lg:col-span-7 rounded-lg border border-[#232A36] bg-[#10141A] p-5 flex flex-col">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <div>
              <h3 className="text-base font-semibold text-[#EDF1F5]">Capability Proficiency</h3>
              <p className="text-xs text-[#9AA5B4] mt-0.5">
                Emerald marks Penetration Testing · Sky marks Threat Analysis
              </p>
            </div>
            <span className="font-mono text-xs text-[#6E7B8C] tabular-nums">
              {filteredSkills.length} metrics
            </span>
          </div>
          <div className="w-full h-[300px] min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
              >
                <CartesianGrid stroke="#1C222D" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fill: '#6E7B8C', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                  axisLine={{ stroke: '#232A36' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={155}
                  tick={{ fill: '#CBD5E1', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  contentStyle={{
                    backgroundColor: '#0C0F14',
                    borderColor: '#232A36',
                    borderRadius: 6,
                    fontSize: 12,
                    color: '#EDF1F5',
                  }}
                  formatter={(value, _name, item) => [
                    `${value}% · ${(item.payload as { tools?: string }).tools ?? ''}`,
                    (item.payload as { fullName?: string }).fullName ?? 'Score',
                  ]}
                />
                <Bar dataKey="level" radius={[0, 4, 4, 0]} barSize={16}>
                  {barData.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={entry.domain === 'pentest' ? '#22C55E' : '#38BDF8'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Live Sliders + Research Severity Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 rounded-lg border border-[#232A36] bg-[#10141A] p-5">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h3 className="text-base font-semibold text-[#EDF1F5]">Tune Skill Levels</h3>
            <span className="text-xs text-[#6E7B8C]">Changes sync automatically to README &amp; exports</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
            {filteredSkills.map((skill) => (
              <div key={skill.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor={`slider-${skill.id}`}
                    className="text-xs font-medium text-[#EDF1F5] truncate"
                  >
                    {skill.name}
                  </label>
                  <span className="font-mono text-xs text-[#9AA5B4] tabular-nums shrink-0">
                    {skill.level}%
                  </span>
                </div>
                <input
                  id={`slider-${skill.id}`}
                  type="range"
                  min={10}
                  max={100}
                  step={1}
                  value={skill.level}
                  onChange={(e) => onUpdateSkillLevel(skill.id, Number(e.target.value))}
                  className="w-full sec-slider"
                />
                <p className="text-[11px] text-[#6E7B8C] truncate">
                  {skill.domain === 'pentest' ? 'Penetration Testing' : 'Threat Analysis'} · {skill.tools}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-lg border border-[#232A36] bg-[#10141A] p-5">
          <h3 className="text-base font-semibold text-[#EDF1F5]">Research Severity Breakdown</h3>
          <p className="text-xs text-[#9AA5B4] mt-0.5 mb-4">
            Synced to your {advisories.length} advisory entries
          </p>
          <div className="w-full h-[210px] min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={severityData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="#1C222D" vertical={false} />
                <XAxis
                  dataKey="severity"
                  tick={{ fill: '#9AA5B4', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                  axisLine={{ stroke: '#232A36' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#6E7B8C', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  contentStyle={{
                    backgroundColor: '#0C0F14',
                    borderColor: '#232A36',
                    borderRadius: 6,
                    fontSize: 12,
                    color: '#EDF1F5',
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={32}>
                  {severityData.map((item) => (
                    <Cell key={item.severity} fill={item.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 pt-3 border-t border-[#232A36] grid grid-cols-2 gap-2 text-xs font-mono text-[#9AA5B4] tabular-nums">
            {severityData.map((item) => (
              <div key={item.severity} className="flex items-center justify-between">
                <span>{item.severity}</span>
                <span className="text-[#EDF1F5]">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
