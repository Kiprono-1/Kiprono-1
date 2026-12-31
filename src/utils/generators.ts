import JSZip from 'jszip';
import type {
  DeployableProject,
  ProfileConfig,
  VulnerabilityAdvisory,
  WorkspaceState,
} from '../types';
import { escapeHtml, escapeMdCell, sanitizeHandle, sanitizeUrl } from './security';

function asciiBar(level: number, width = 16): string {
  const clamped = Math.max(0, Math.min(100, level));
  const filled = Math.round((clamped / 100) * width);
  return '█'.repeat(filled) + '░'.repeat(width - filled);
}

export function generateProfileReadme(state: WorkspaceState): string {
  const { profile, readmeSections, badges, skills, advisories, projects } = state;
  const handle = sanitizeHandle(profile.githubHandle);
  const selectedBadges = badges.filter((b) => b.selected);
  const includedAdvisories = advisories.filter((a) => a.includeInReadme);
  const pinnedProjects = projects.filter((p) => p.pinnedInReadme);
  const pentestSkills = skills.filter((s) => s.domain === 'pentest');
  const threatSkills = skills.filter((s) => s.domain === 'threat');
  const safeWebsite = sanitizeUrl(profile.website);
  const safeLinkedin = sanitizeUrl(profile.linkedin);

  const parts: string[] = [];

  if (readmeSections.showBanner) {
    parts.push(
      `# ${profile.fullName}\n\n**${profile.roleTitle}** — ${profile.terminalBannerLine}\n\n${profile.location} · ${profile.availability}`
    );
  } else {
    parts.push(`# ${profile.fullName}\n\n${profile.roleTitle}`);
  }

  if (readmeSections.showTerminalIntro) {
    parts.push(
      `\`\`\`text\n$ whoami\n${handle} — ${profile.roleTitle}\n\n$ cat focus.txt\n${profile.bio}\n\n$ cat contact.txt\nEmail: ${profile.email}\nGitHub: https://github.com/${handle}${safeWebsite ? `\nWeb: ${safeWebsite}` : ''}${safeLinkedin ? `\nLinkedIn: ${safeLinkedin}` : ''}\n\`\`\``
    );
  } else {
    parts.push(profile.bio);
  }

  if (readmeSections.showFocusAreas) {
    parts.push(
      `## Core Security Focus\n\n| Domain | Capabilities |\n| --- | --- |\n| **Penetration Testing** | Web & API assessments, OWASP ASVS reviews, authentication testing, network & AD auditing, executive reporting |\n| **Threat Analysis** | Threat hunting, Sigma detection engineering, MITRE ATT&CK mapping, PCAP triage, incident response containment |\n| **Cloud & Automation** | Kubernetes RBAC review, Python security tooling, CI policy checks, responsible disclosure workflows |`
    );
  }

  if (readmeSections.showSkillBars) {
    const pentestRows = pentestSkills
      .map((s) => `${s.name.padEnd(36, ' ')} ${asciiBar(s.level)}  ${String(s.level).padStart(3, ' ')}%`)
      .join('\n');
    const threatRows = threatSkills
      .map((s) => `${s.name.padEnd(36, ' ')} ${asciiBar(s.level)}  ${String(s.level).padStart(3, ' ')}%`)
      .join('\n');

    parts.push(
      `## Skill Matrix\n\n\`\`\`text\n[Offensive / Penetration Testing]\n${pentestRows}\n\n[Defensive / Threat Analysis]\n${threatRows}\n\`\`\``
    );
  }

  if (readmeSections.showBadges && selectedBadges.length > 0) {
    const badgeLines = selectedBadges
      .map((b) => `![${b.label}](${b.shieldsUrl})`)
      .join('\n');
    parts.push(`## Certifications, Frameworks & Tooling\n\n${badgeLines}`);
  }

  if (readmeSections.showResearch && includedAdvisories.length > 0) {
    const rows = includedAdvisories
      .map(
        (a) =>
          `| \`${escapeMdCell(a.referenceId)}\` | ${escapeMdCell(a.title)} | **${a.severity}** (${a.cvssScore.toFixed(1)}) | ${escapeMdCell(a.category)} | ${escapeMdCell(a.status)} |`
      )
      .join('\n');
    parts.push(
      `## Recent Vulnerability Research\n\n| ID | Research Advisory | Severity | Domain | Status |\n| --- | --- | --- | --- | --- |\n${rows}`
    );
  }

  if (readmeSections.showProjects && pinnedProjects.length > 0) {
    const projectRows = pinnedProjects
      .map(
        (p) =>
          `| [${escapeMdCell(p.name)}](https://github.com/${handle}/${p.slug}) | ${escapeMdCell(p.tagline)} | ${escapeMdCell(p.primaryLanguage)} | ${escapeMdCell(p.category)} |`
      )
      .join('\n');
    parts.push(
      `## Featured Security Repositories\n\n| Repository | Summary | Language | Focus |\n| --- | --- | --- | --- |\n${projectRows}`
    );
  }

  if (readmeSections.showGithubStats) {
    parts.push(
      `## GitHub Activity\n\n![GitHub Stats](https://github-readme-stats.vercel.app/api?username=${handle}&show_icons=true&theme=github_dark&hide_border=true&bg_color=090B0E&title_color=22C55E&icon_color=22C55E&text_color=EDF1F5)`
    );
  }

  if (readmeSections.showDisclosure) {
    parts.push(
      `## Responsible Disclosure\n\nIf you discover a security issue in any of my public repositories, please report it privately before opening a public issue.\n\n- **Security Contact:** \`${profile.email}\`\n- **PGP Fingerprint:** \`${profile.pgpFingerprint}\`\n- **Policy:** See [SECURITY.md](./SECURITY.md) for scope and response timelines.\n\n*All research and tooling in this profile are intended strictly for authorized testing and defensive education.*`
    );
  }

  return parts.join('\n\n---\n\n') + '\n';
}

export function generateSecurityPolicy(profile: ProfileConfig): string {
  const handle = sanitizeHandle(profile.githubHandle);
  return `# Security Policy

## Reporting a Vulnerability

I take the security of all open-source tools under \`@${handle}\` seriously. If you discover a vulnerability, please report it privately.

- **Email:** ${profile.email}
- **PGP Fingerprint:** \`${profile.pgpFingerprint}\`
- **Preferred Format:** Brief summary, affected repository/commit, reproduction steps, and suggested remediation.

## Response Expectations

- Initial acknowledgment within **48 hours**
- Triage and severity assessment within **5 business days**
- Coordinated fix and disclosure timeline agreed upon with the reporter

## Safe Harbor

Good-faith security research conducted within authorized scope will be treated constructively. Please avoid accessing or modifying data that does not belong to you.
`;
}

export function generateAdvisoryMarkdown(
  advisory: VulnerabilityAdvisory,
  profile: ProfileConfig
): string {
  return `# ${advisory.referenceId}: ${advisory.title}

- **Author:** ${profile.fullName} (@${sanitizeHandle(profile.githubHandle)})
- **Severity:** ${advisory.severity} (CVSS ${advisory.cvssScore.toFixed(1)})
- **Vector:** \`${advisory.cvssVector}\`
- **Category:** ${advisory.category}
- **Status:** ${advisory.status}
- **Date:** ${advisory.date}
- **MITRE ATT&CK:** ${advisory.mitreTechnique}
- **Affected Target:** ${advisory.affectedTarget}

## Summary
${advisory.summary}

## Impact
${advisory.impact}

## Remediation
${advisory.remediation}

## Detection Engineering Note
${advisory.detectionNote}
`;
}

export function generateResearchCompendiumMarkdown(state: WorkspaceState): string {
  const header = `# Vulnerability Research Compendium\n\nPrepared for **${state.profile.fullName}** (@${sanitizeHandle(state.profile.githubHandle)})\nRole: ${state.profile.roleTitle} — ${state.profile.specialization}\nGenerated: ${new Date().toISOString().slice(0, 10)}\n\n---\n`;
  const body = state.advisories
    .map((adv) => generateAdvisoryMarkdown(adv, state.profile))
    .join('\n---\n\n');
  return header + '\n' + body;
}

export function generateExecutiveReportHtml(state: WorkspaceState): string {
  const { profile, skills, advisories, projects, badges } = state;
  const handle = sanitizeHandle(profile.githubHandle);
  const selectedBadges = badges.filter((b) => b.selected);
  const safeEmail = escapeHtml(profile.email);
  const safeDate = escapeHtml(new Date().toISOString().slice(0, 10));

  const skillRows = skills
    .map(
      (s) => `
      <tr>
        <td>${escapeHtml(s.name)}</td>
        <td>${s.domain === 'pentest' ? 'Penetration Testing' : 'Threat Analysis'}</td>
        <td class="num">${s.level}%</td>
        <td>${escapeHtml(s.tools)}</td>
      </tr>`
    )
    .join('');

  const advisoryCards = advisories
    .map(
      (a) => `
      <div class="advisory">
        <div class="advisory-head">
          <strong>${escapeHtml(a.referenceId)} — ${escapeHtml(a.title)}</strong>
          <span class="sev sev-${escapeHtml(a.severity.toLowerCase())}">${escapeHtml(a.severity)} · ${a.cvssScore.toFixed(1)}</span>
        </div>
        <div class="meta">${escapeHtml(a.category)} · ${escapeHtml(a.status)} · ${escapeHtml(a.date)} · ${escapeHtml(a.mitreTechnique)}</div>
        <p><strong>Summary:</strong> ${escapeHtml(a.summary)}</p>
        <p><strong>Impact:</strong> ${escapeHtml(a.impact)}</p>
        <p><strong>Remediation:</strong> ${escapeHtml(a.remediation)}</p>
        <p><strong>Detection:</strong> ${escapeHtml(a.detectionNote)}</p>
      </div>`
    )
    .join('');

  const projectRows = projects
    .filter((p) => p.pinnedInReadme)
    .map(
      (p) => `
      <tr>
        <td><strong>${escapeHtml(p.name)}</strong><br /><span class="muted">github.com/${escapeHtml(handle)}/${escapeHtml(p.slug)}</span></td>
        <td>${escapeHtml(p.tagline)}</td>
        <td>${escapeHtml(p.primaryLanguage)}</td>
        <td>${escapeHtml(p.category)}</td>
      </tr>`
    )
    .join('');

  const badgeText = selectedBadges.map((b) => escapeHtml(b.label)).join(' · ');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(profile.fullName)} — Cybersecurity Capability & Research Report</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #090B0E; color: #EDF1F5; margin: 0; padding: 40px 24px; line-height: 1.55; }
    .container { max-width: 900px; margin: 0 auto; }
    header { border-bottom: 1px solid #232A36; padding-bottom: 24px; margin-bottom: 32px; }
    h1 { font-size: 32px; margin: 0 0 8px; }
    h2 { font-size: 20px; margin: 36px 0 12px; border-bottom: 1px solid #232A36; padding-bottom: 8px; }
    .meta { font-size: 13px; color: #9AA5B4; }
    .muted { font-size: 12px; color: #9AA5B4; }
    .lead { color: #CBD5E1; max-width: 72ch; margin-top: 16px; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
    th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #232A36; vertical-align: top; }
    th { color: #9AA5B4; font-weight: 600; }
    .num { font-variant-numeric: tabular-nums; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    .advisory { border: 1px solid #232A36; background: #10141A; border-radius: 8px; padding: 16px; margin-bottom: 16px; break-inside: avoid; }
    .advisory-head { display: flex; justify-content: space-between; gap: 16px; align-items: baseline; flex-wrap: wrap; margin-bottom: 6px; }
    .sev { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; font-weight: 600; }
    .sev-critical { color: #F87171; }
    .sev-high { color: #FBBF24; }
    .sev-medium { color: #7DD3FC; }
    .sev-low { color: #9AA5B4; }
    footer { margin-top: 48px; padding-top: 16px; border-top: 1px solid #232A36; font-size: 12px; color: #9AA5B4; }
    @media print {
      body { background: #FFFFFF; color: #111827; padding: 12px; }
      header, h2, th, td, footer, .advisory { border-color: #E2E8F0; }
      .advisory { background: #F8FAFC; }
      .lead { color: #1E293B; }
      .meta, .muted, th, footer { color: #475569; }
      .sev-critical { color: #B91C1C; }
      .sev-high { color: #B45309; }
      .sev-medium { color: #0369A1; }
      .sev-low { color: #475569; }
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>${escapeHtml(profile.fullName)}</h1>
      <div class="meta">${escapeHtml(profile.roleTitle)} · ${escapeHtml(profile.specialization)} · github.com/${escapeHtml(handle)} · ${safeEmail}</div>
      <div class="meta" style="margin-top:6px;">Report generated ${safeDate} · ${escapeHtml(profile.location)}</div>
      <p class="lead">${escapeHtml(profile.bio)}</p>
      <p class="meta"><strong>Selected Credentials &amp; Frameworks:</strong> ${badgeText || 'None selected'}</p>
    </header>

    <section>
      <h2>Technical Skill Matrix</h2>
      <table>
        <thead>
          <tr><th>Capability</th><th>Domain</th><th>Proficiency</th><th>Primary Tools</th></tr>
        </thead>
        <tbody>${skillRows}</tbody>
      </table>
    </section>

    <section>
      <h2>Vulnerability Research &amp; Advisories (${advisories.length})</h2>
      ${advisoryCards}
    </section>

    <section>
      <h2>Featured Security Repositories</h2>
      <table>
        <thead>
          <tr><th>Repository</th><th>Summary</th><th>Language</th><th>Focus</th></tr>
        </thead>
        <tbody>${projectRows || '<tr><td colspan="4" class="muted">No repositories pinned.</td></tr>'}</tbody>
      </table>
    </section>

    <footer>
      Responsible Disclosure: ${safeEmail} · PGP: ${escapeHtml(profile.pgpFingerprint)}<br />
      All testing references and sample templates are intended strictly for authorized security assessments and defensive education.
    </footer>
  </div>
</body>
</html>`;
}

export function generateWorkflowYaml(): string {
  return `name: Security Profile Hygiene

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

permissions:
  contents: read

jobs:
  check-readme:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Verify README and SECURITY policy exist
        run: |
          test -f README.md
          test -f SECURITY.md
          echo "Profile documentation checks passed."
`;
}

export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadTextFile(content: string, filename: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  triggerDownload(blob, filename);
}

export async function generateProjectZip(
  project: DeployableProject,
  profile: ProfileConfig
): Promise<Blob> {
  const zip = new JSZip();
  const root = zip.folder(project.slug);
  if (!root) throw new Error('Failed to create zip folder');

  for (const file of project.files) {
    root.file(file.path, file.content);
  }

  root.file(
    'LICENSE',
    `MIT License\n\nCopyright (c) ${new Date().getFullYear()} ${profile.fullName}\n\nPermission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software.\n`
  );

  root.file(
    'DEPLOY.md',
    `# Deploying ${project.name} to GitHub\n\n\`\`\`bash\ncd ${project.slug}\ngit init -b main\ngit add .\ngit commit -m "feat: initial ${project.slug} release"\ngit remote add origin https://github.com/${sanitizeHandle(profile.githubHandle)}/${project.slug}.git\ngit push -u origin main\n\`\`\`\n`
  );

  return zip.generateAsync({ type: 'blob' });
}

export interface BundleOptions {
  includeReadme: boolean;
  includeSecurityPolicy: boolean;
  includeWorkflow: boolean;
  includeReports: boolean;
  includeProjects: boolean;
}

export async function generateFullBundleZip(
  state: WorkspaceState,
  options: BundleOptions
): Promise<Blob> {
  const zip = new JSZip();
  const handle = sanitizeHandle(state.profile.githubHandle);
  const root = zip.folder(`${handle}-github-profile`);
  if (!root) throw new Error('Failed to initialize bundle');

  if (options.includeReadme) {
    root.file('README.md', generateProfileReadme(state));
  }

  if (options.includeSecurityPolicy) {
    root.file('SECURITY.md', generateSecurityPolicy(state.profile));
  }

  if (options.includeWorkflow) {
    root.file('.github/workflows/profile-hygiene.yml', generateWorkflowYaml());
  }

  if (options.includeReports) {
    root.file('reports/vulnerability-research.md', generateResearchCompendiumMarkdown(state));
    root.file('reports/executive-capability-report.html', generateExecutiveReportHtml(state));
    root.file('reports/workspace-backup.json', JSON.stringify(state, null, 2));
  }

  if (options.includeProjects) {
    const pinned = state.projects.filter((p) => p.pinnedInReadme);
    const list = pinned.length > 0 ? pinned : state.projects;
    for (const proj of list) {
      for (const file of proj.files) {
        root.file(`projects/${proj.slug}/${file.path}`, file.content);
      }
    }
  }

  root.file(
    'QUICK_DEPLOY.md',
    `# Quick GitHub Profile Deployment\n\n1. Create a public GitHub repository named **${handle}** (matching your exact GitHub username).\n2. Copy \`README.md\`, \`SECURITY.md\`, and \`.github/\` into that repository.\n3. Push to \`main\` — GitHub automatically renders your profile README on \`https://github.com/${handle}\`.\n\n\`\`\`bash\ngit init -b main\ngit add README.md SECURITY.md .github/\ngit commit -m "chore: publish security profile README"\ngit remote add origin https://github.com/${handle}/${handle}.git\ngit push -u origin main\n\`\`\`\n`
  );

  return zip.generateAsync({ type: 'blob' });
}
