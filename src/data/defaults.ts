import type {
  DeployableProject,
  SecurityBadge,
  SkillItem,
  VulnerabilityAdvisory,
  WorkspaceState,
} from '../types';

export const ASSET_PATHS = {
  heroTerminal: '/src/assets/images/hero_security_terminal_1798712035715.jpg',
  networkGraph: '/src/assets/images/research_network_graph_1798712036371.jpg',
  pentestKit: '/src/assets/images/project_pentest_kit_1798712036709.jpg',
  analystAvatar: '/src/assets/images/avatar_sec_analyst_1798712036499.jpg',
} as const;

export const DEFAULT_BADGES: SecurityBadge[] = [
  {
    id: 'oscp',
    label: 'OSCP',
    sublabel: 'Target / Certified',
    group: 'certifications',
    color: 'dc2626',
    shieldsUrl: 'https://img.shields.io/badge/OSCP-Offensive_Security-DC2626?style=for-the-badge&logo=kalilinux&logoColor=white',
    selected: true,
  },
  {
    id: 'pnpt',
    label: 'PNPT',
    sublabel: 'Practical Pentester',
    group: 'certifications',
    color: '16a34a',
    shieldsUrl: 'https://img.shields.io/badge/PNPT-TCM_Security-16A34A?style=for-the-badge',
    selected: true,
  },
  {
    id: 'secplus',
    label: 'Security+',
    sublabel: 'CompTIA',
    group: 'certifications',
    color: 'e11d48',
    shieldsUrl: 'https://img.shields.io/badge/CompTIA-Security%2B-E11D48?style=for-the-badge',
    selected: true,
  },
  {
    id: 'ewptx',
    label: 'eWPTX',
    sublabel: 'Web App Pentest',
    group: 'certifications',
    color: 'd97706',
    shieldsUrl: 'https://img.shields.io/badge/eWPTX-Web_Exploitation-D97706?style=for-the-badge',
    selected: false,
  },
  {
    id: 'gcih',
    label: 'GCIH',
    sublabel: 'Incident Handler',
    group: 'certifications',
    color: '0284c7',
    shieldsUrl: 'https://img.shields.io/badge/GIAC-GCIH-0284C7?style=for-the-badge',
    selected: false,
  },
  {
    id: 'crto',
    label: 'CRTO',
    sublabel: 'Red Team Ops',
    group: 'certifications',
    color: 'b91c1c',
    shieldsUrl: 'https://img.shields.io/badge/CRTO-Zero_Point-B91C1C?style=for-the-badge',
    selected: false,
  },
  {
    id: 'owasp',
    label: 'OWASP',
    sublabel: 'Top 10 & ASVS',
    group: 'frameworks',
    color: '334155',
    shieldsUrl: 'https://img.shields.io/badge/OWASP-ASVS_%26_Top_10-334155?style=for-the-badge&logo=owasp&logoColor=white',
    selected: true,
  },
  {
    id: 'mitre',
    label: 'MITRE ATT&CK',
    sublabel: 'Threat Mapping',
    group: 'frameworks',
    color: '0f766e',
    shieldsUrl: 'https://img.shields.io/badge/MITRE-ATT%26CK-0F766E?style=for-the-badge',
    selected: true,
  },
  {
    id: 'nist',
    label: 'NIST CSF',
    sublabel: 'Risk Framework',
    group: 'frameworks',
    color: '1e40af',
    shieldsUrl: 'https://img.shields.io/badge/NIST-CSF_2.0-1E40AF?style=for-the-badge',
    selected: false,
  },
  {
    id: 'cvss',
    label: 'CVSS v3.1',
    sublabel: 'Severity Scoring',
    group: 'frameworks',
    color: '475569',
    shieldsUrl: 'https://img.shields.io/badge/CVSS-v3.1_Scoring-475569?style=for-the-badge',
    selected: true,
  },
  {
    id: 'burp',
    label: 'Burp Suite',
    sublabel: 'Web Proxy',
    group: 'tooling',
    color: 'ea580c',
    shieldsUrl: 'https://img.shields.io/badge/Burp_Suite-Pro-EA580C?style=for-the-badge&logo=burpsuite&logoColor=white',
    selected: true,
  },
  {
    id: 'python',
    label: 'Python',
    sublabel: 'Security Automation',
    group: 'tooling',
    color: '2563eb',
    shieldsUrl: 'https://img.shields.io/badge/Python-3.12-2563EB?style=for-the-badge&logo=python&logoColor=white',
    selected: true,
  },
  {
    id: 'nmap',
    label: 'Nmap',
    sublabel: 'Network Recon',
    group: 'tooling',
    color: '0f172a',
    shieldsUrl: 'https://img.shields.io/badge/Nmap-Network_Audit-0F172A?style=for-the-badge',
    selected: true,
  },
  {
    id: 'wireshark',
    label: 'Wireshark',
    sublabel: 'Packet Analysis',
    group: 'tooling',
    color: '0369a1',
    shieldsUrl: 'https://img.shields.io/badge/Wireshark-PCAP_Analysis-0369A1?style=for-the-badge&logo=wireshark&logoColor=white',
    selected: true,
  },
  {
    id: 'sigma',
    label: 'Sigma Rules',
    sublabel: 'Detection Engineering',
    group: 'tooling',
    color: '15803d',
    shieldsUrl: 'https://img.shields.io/badge/Sigma-Detection_Rules-15803D?style=for-the-badge',
    selected: true,
  },
  {
    id: 'metasploit',
    label: 'Metasploit',
    sublabel: 'Validation Lab',
    group: 'tooling',
    color: '1d4ed8',
    shieldsUrl: 'https://img.shields.io/badge/Metasploit-Authorized_Testing-1D4ED8?style=for-the-badge&logo=metasploit&logoColor=white',
    selected: false,
  },
  {
    id: 'k8s',
    label: 'Kubernetes',
    sublabel: 'Cluster Hardening',
    group: 'tooling',
    color: '3b82f6',
    shieldsUrl: 'https://img.shields.io/badge/Kubernetes-RBAC_Audit-3B82F6?style=for-the-badge&logo=kubernetes&logoColor=white',
    selected: true,
  },
  {
    id: 'linux',
    label: 'Linux',
    sublabel: 'Hardening & CLI',
    group: 'tooling',
    color: '3f3f46',
    shieldsUrl: 'https://img.shields.io/badge/Linux-Hardening-3F3F46?style=for-the-badge&logo=linux&logoColor=white',
    selected: true,
  },
];

export const DEFAULT_SKILLS: SkillItem[] = [
  {
    id: 'web-pentest',
    name: 'Web & API Penetration Testing',
    domain: 'pentest',
    level: 92,
    tools: 'Burp Suite, OWASP ZAP, ffuf, Postman',
  },
  {
    id: 'network-pentest',
    name: 'Network & Active Directory Audit',
    domain: 'pentest',
    level: 85,
    tools: 'Nmap, BloodHound, Impacket, NetExec',
  },
  {
    id: 'cloud-audit',
    name: 'Cloud & Kubernetes Security',
    domain: 'pentest',
    level: 78,
    tools: 'ScoutSuite, Trivy, kube-bench, Terraform',
  },
  {
    id: 'exploit-dev',
    name: 'PoC Scripting & Automation',
    domain: 'pentest',
    level: 84,
    tools: 'Python, Bash, Go, curl',
  },
  {
    id: 'auth-review',
    name: 'Auth, OAuth & JWT Review',
    domain: 'pentest',
    level: 88,
    tools: 'jwt_tool, Burp Repeater, OpenID Inspector',
  },
  {
    id: 'reporting',
    name: 'Executive Pentest Reporting',
    domain: 'pentest',
    level: 94,
    tools: 'CVSS v3.1, Markdown, Remediation Playbooks',
  },
  {
    id: 'threat-hunting',
    name: 'Threat Hunting & IOC Analysis',
    domain: 'threat',
    level: 90,
    tools: 'Sigma, YARA, MISP, OpenCTI',
  },
  {
    id: 'siem-engineering',
    name: 'SIEM Detection Engineering',
    domain: 'threat',
    level: 86,
    tools: 'Elastic, Splunk SPL, KQL, Sysmon',
  },
  {
    id: 'packet-forensics',
    name: 'Network Traffic & PCAP Triage',
    domain: 'threat',
    level: 83,
    tools: 'Wireshark, Zeek, tcpdump, Suricata',
  },
  {
    id: 'incident-response',
    name: 'Incident Response & Containment',
    domain: 'threat',
    level: 81,
    tools: 'Velociraptor, Volatility, Timeline Explorer',
  },
  {
    id: 'threat-modeling',
    name: 'Threat Modeling & ATT&CK Mapping',
    domain: 'threat',
    level: 89,
    tools: 'MITRE ATT&CK, STRIDE, Attack Trees',
  },
  {
    id: 'malware-triage',
    name: 'Static Malware Triage',
    domain: 'threat',
    level: 74,
    tools: 'Ghidra, pestudio, strings, FLARE VM',
  },
];

export const DEFAULT_ADVISORIES: VulnerabilityAdvisory[] = [
  {
    id: 'adv-1',
    referenceId: 'ADV-2026-01',
    title: 'JWT Algorithm Confusion in Custom API Gateway Middleware',
    severity: 'Critical',
    cvssScore: 9.1,
    cvssVector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:N',
    category: 'API Security',
    status: 'Lab Research',
    date: '2026-11-18',
    affectedTarget: 'Custom Reverse-Proxy Auth Layer (Lab Build)',
    summary:
      'Sample advisory template demonstrating an authentication bypass when verification logic accepts symmetric HS256 tokens signed using an exposed RSA public key.',
    impact:
      'An unauthenticated attacker could forge arbitrary role claims and gain administrative access across downstream microservices.',
    remediation:
      'Explicitly enforce an allow-list of expected asymmetric signing algorithms (`RS256` / `ES256`), reject `none`, and isolate verification keys per service.',
    detectionNote:
      'Alert on JWT headers containing `alg: HS256` or `alg: none` targeting routes provisioned for asymmetric OIDC tokens.',
    mitreTechnique: 'T1550.001 — Use Alternate Authentication Material',
    includeInReadme: true,
    isDraftTemplate: true,
  },
  {
    id: 'adv-2',
    referenceId: 'ADV-2026-02',
    title: 'Blind SSRF via Webhook Preview Renderer',
    severity: 'High',
    cvssScore: 8.2,
    cvssVector: 'CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:C/C:H/I:L/A:N',
    category: 'Web Pentest',
    status: 'Coordinated',
    date: '2026-10-04',
    affectedTarget: 'Webhook Integration Microservice (Template Entry)',
    summary:
      'URL preview fetcher followed HTTP redirects without re-validating resolved destination IP addresses against RFC 1918 and link-local metadata ranges.',
    impact:
      'Authenticated users could probe internal service endpoints and attempt access to cloud instance metadata endpoints.',
    remediation:
      'Validate resolved IPs post-DNS lookup, block private and link-local CIDRs, disable automatic redirects, and require IMDSv2 hop limit enforcement.',
    detectionNote:
      'Monitor egress proxy logs for HTTP requests originating from application worker pools toward 169.254.169.254 or internal RFC 1918 subnets.',
    mitreTechnique: 'T1190 — Exploit Public-Facing Application',
    includeInReadme: true,
    isDraftTemplate: true,
  },
  {
    id: 'adv-3',
    referenceId: 'ADV-2026-03',
    title: 'Over-Permissive ClusterRoleBinding Exposing Namespace Secrets',
    severity: 'High',
    cvssScore: 7.8,
    cvssVector: 'CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:N',
    category: 'Cloud Security',
    status: 'Patched',
    date: '2026-08-29',
    affectedTarget: 'Kubernetes CI Runner ServiceAccount (Lab Cluster)',
    summary:
      'Deployment pipeline reused a wildcard `secrets` read/list ClusterRoleBinding across staging namespaces, widening blast radius after any pod compromise.',
    impact:
      'Compromise of a single build job yielded credentials and signing tokens belonging to unrelated workloads across the cluster.',
    remediation:
      'Replace ClusterRoleBindings with namespace-scoped Roles, grant least-privilege verb access by `resourceNames`, and audit bindings automatically in CI.',
    detectionNote:
      'Inspect Kubernetes audit logs for anomalous `list` calls on `/api/v1/secrets` from CI service accounts outside deployment windows.',
    mitreTechnique: 'T1552.007 — Container API',
    includeInReadme: true,
    isDraftTemplate: true,
  },
  {
    id: 'adv-4',
    referenceId: 'ADV-2026-04',
    title: 'Kerberoasting Telemetry Gaps in Legacy Windows Domain Lab',
    severity: 'Medium',
    cvssScore: 6.4,
    cvssVector: 'CVSS:3.1/AV:N/AC:H/PR:L/UI:N/S:U/C:H/I:N/A:N',
    category: 'Threat Analysis',
    status: 'Disclosed',
    date: '2026-07-12',
    affectedTarget: 'Active Directory Detection Pipeline (Sample Research)',
    summary:
      'Event ID 4769 RC4 ticket requests lacked alert correlation against abnormal service principal counts, allowing slow-and-low harvesting to evade SIEM thresholds.',
    impact:
      'Delayed detection of credential access activity targeting service accounts with weak, non-rotating passwords.',
    remediation:
      'Deploy Sigma correlation rules filtering Event ID 4769 with ticket encryption type `0x17`, migrate service accounts to gMSA, and enforce AES-256 Kerberos.',
    detectionNote:
      'Correlate multiple 4769 events with `TicketEncryptionType: 0x17` excluding machine accounts (`$`) inside a 15-minute rolling window.',
    mitreTechnique: 'T1558.003 — Kerberoasting',
    includeInReadme: true,
    isDraftTemplate: true,
  },
  {
    id: 'adv-5',
    referenceId: 'ADV-2026-05',
    title: 'Missing Rate Limiting & Weak Security Headers on Public Portal',
    severity: 'Low',
    cvssScore: 3.7,
    cvssVector: 'CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:L/I:N/A:N',
    category: 'Network',
    status: 'Patched',
    date: '2026-05-20',
    affectedTarget: 'Perimeter Reverse Proxy Configuration (Template Entry)',
    summary:
      'TLS termination gateway omitted Content-Security-Policy, HSTS preload directives, and per-IP burst throttling on public password reset routes.',
    impact:
      'Increased exposure to automated credential stuffing and clickjacking attacks against unhardened client browsers.',
    remediation:
      'Apply strict HSTS, frame-ancestors CSP directives, and token-bucket rate limiting at the ingress proxy with exponential backoff.',
    detectionNote:
      'Track 429 vs 200 ratios on authentication endpoints and run scheduled header baseline checks via CI.',
    mitreTechnique: 'T1110 — Brute Force',
    includeInReadme: false,
    isDraftTemplate: true,
  },
];

export const DEFAULT_PROJECTS: DeployableProject[] = [
  {
    id: 'proj-recon-sweep',
    slug: 'recon-sweep',
    name: 'Recon Sweep',
    tagline: 'Authorized HTTP security header & TLS posture auditor',
    description:
      'Zero-bloat Python CLI for inspecting authorized web endpoints for missing security headers, TLS protocol details, and redirect hygiene—outputting structured JSON and Markdown reports.',
    category: 'Penetration Testing',
    primaryLanguage: 'Python',
    license: 'MIT',
    pinnedInReadme: true,
    tags: ['Python', 'Headers Audit', 'Markdown Report', 'Defensive CLI'],
    deployHighlights: [
      'Pure standard library implementation — runs without external pip packages',
      'Exports machine-readable JSON plus executive Markdown audit tables',
      'Includes scoped authorization disclaimer and unit-ready structure',
    ],
    imageKey: 'network',
    files: [
      {
        path: 'README.md',
        language: 'markdown',
        content: `# recon-sweep

Authorized HTTP security header and TLS posture auditing tool that generates clean Markdown and JSON reports.

## Responsible Use
Only scan domains and services you own or have explicit written permission to test.

## Usage
\`\`\`bash
python3 recon_sweep.py https://example.com --format markdown
python3 recon_sweep.py https://example.com --format json --out report.json
\`\`\`

## Checks Included
- \`Strict-Transport-Security\`
- \`Content-Security-Policy\`
- \`X-Frame-Options\`
- \`X-Content-Type-Options\`
- \`Referrer-Policy\`
- \`Permissions-Policy\`
`,
      },
      {
        path: 'recon_sweep.py',
        language: 'python',
        content: `#!/usr/bin/env python3
"""Authorized HTTP security header posture auditor."""
import argparse
import json
import urllib.request
from datetime import datetime, timezone

REQUIRED_HEADERS = [
    "Strict-Transport-Security",
    "Content-Security-Policy",
    "X-Frame-Options",
    "X-Content-Type-Options",
    "Referrer-Policy",
    "Permissions-Policy",
]


def audit_url(url: str, timeout: int = 10) -> dict:
    req = urllib.request.Request(url, method="HEAD", headers={"User-Agent": "ReconSweep/1.0"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        headers = {k.lower(): v for k, v in resp.headers.items()}
        findings = []
        for h in REQUIRED_HEADERS:
            present = h.lower() in headers
            findings.append({
                "header": h,
                "status": "present" if present else "missing",
                "value": headers.get(h.lower(), ""),
            })
        return {
            "target": url,
            "status_code": resp.status,
            "checked_at": datetime.now(timezone.utc).isoformat(),
            "findings": findings,
        }


def to_markdown(result: dict) -> str:
    lines = [
        f"# Security Header Report: {result['target']}",
        f"- Status: {result['status_code']}",
        f"- Checked: {result['checked_at']}",
        "",
        "| Header | Status | Value |",
        "| --- | --- | --- |",
    ]
    for f in result["findings"]:
        val = f["value"].replace("|", "\\\\|") or "—"
        lines.append(f"| {f['header']} | {f['status'].upper()} | {val} |")
    return "\\n".join(lines) + "\\n"


def main() -> None:
    parser = argparse.ArgumentParser(description="Audit HTTP security headers.")
    parser.add_argument("url", help="Authorized target URL (https://...)")
    parser.add_argument("--format", choices=["markdown", "json"], default="markdown")
    parser.add_argument("--out", help="Optional output file path")
    args = parser.parse_args()

    result = audit_url(args.url)
    output = to_markdown(result) if args.format == "markdown" else json.dumps(result, indent=2)

    if args.out:
        with open(args.out, "w", encoding="utf-8") as fh:
            fh.write(output)
        print(f"Saved report to {args.out}")
    else:
        print(output)


if __name__ == "__main__":
    main()
`,
      },
      {
        path: '.gitignore',
        language: 'text',
        content: `__pycache__/\n*.pyc\nreport.json\nreport.md\n.env\n`,
      },
    ],
  },
  {
    id: 'proj-sigma-threat-lab',
    slug: 'sigma-threat-lab',
    name: 'Sigma Threat Lab',
    tagline: 'Detection engineering rules mapped to MITRE ATT&CK',
    description:
      'Starter detection repository featuring clean Sigma YAML rules for Kerberoasting anomalies, suspicious encoded PowerShell execution, and Linux privilege escalation indicators.',
    category: 'Threat Analysis',
    primaryLanguage: 'YAML',
    license: 'MIT',
    pinnedInReadme: true,
    tags: ['Sigma', 'MITRE ATT&CK', 'SIEM', 'Blue Team'],
    deployHighlights: [
      'Ready to validate with sigma-cli and translate to Splunk, Elastic, or Sentinel',
      'Includes false-positive guidance and concrete triage checklists',
      'Organized cleanly by ATT&CK tactic for portfolio readability',
    ],
    imageKey: 'terminal',
    files: [
      {
        path: 'README.md',
        language: 'markdown',
        content: `# sigma-threat-lab

Curated Sigma detection engineering rules mapped to MITRE ATT&CK with false-positive notes and triage workflows.

## Rule Index
- \`rules/credential_access/kerberoasting_rc4.yml\` — MITRE T1558.003
- \`rules/execution/encoded_powershell.yml\` — MITRE T1059.001

## Convert to SIEM Query
\`\`\`bash
sigma convert -t splunk -p windows_logsource rules/credential_access/kerberoasting_rc4.yml
\`\`\`
`,
      },
      {
        path: 'rules/credential_access/kerberoasting_rc4.yml',
        language: 'yaml',
        content: `title: Suspicious Kerberoasting RC4 Service Ticket Request
id: 7d2f9d4a-94a3-4a62-8d5c-11026b4a9c01
status: experimental
description: Detects Kerberos TGS requests using weak RC4 encryption (0x17) targeting non-machine accounts.
author: SecForge Portfolio Template
date: 2026/11/01
tags:
  - attack.credential_access
  - attack.t1558.003
logsource:
  product: windows
  service: security
detection:
  selection:
    EventID: 4769
    TicketOptions: '0x40810000'
    TicketEncryptionType: '0x17'
  filter_machine_accounts:
    ServiceName|endswith: '$'
  filter_krbtgt:
    ServiceName: 'krbtgt'
  condition: selection and not 1 of filter_*
falsepositives:
  - Legacy applications explicitly pinned to RC4 encryption
level: high
`,
      },
      {
        path: 'rules/execution/encoded_powershell.yml',
        language: 'yaml',
        content: `title: PowerShell Encoded Command Execution
id: 8b9c1f2e-52d1-4a9b-9c33-4a120d8e7b11
status: experimental
description: Identifies PowerShell invocations using encoded command arguments for triage review.
author: SecForge Portfolio Template
date: 2026/11/01
tags:
  - attack.execution
  - attack.t1059.001
logsource:
  category: process_creation
  product: windows
detection:
  selection_img:
    Image|endswith:
      - '\\powershell.exe'
      - '\\pwsh.exe'
  selection_flags:
    CommandLine|contains:
      - ' -enc '
      - ' -encodedcommand '
      - ' -e '
  condition: selection_img and selection_flags
falsepositives:
  - Legitimate configuration management and deployment scripts
level: medium
`,
      },
    ],
  },
  {
    id: 'proj-jwt-audit-cli',
    slug: 'jwt-audit-cli',
    name: 'JWT Audit CLI',
    tagline: 'Defensive JSON Web Token header & claim checker',
    description:
      'Lightweight Python script to inspect JWT structures offline—flagging missing expiration claims, unsafe `alg: none` values, symmetric/asymmetric mismatches, and overly long lifetimes.',
    category: 'Penetration Testing',
    primaryLanguage: 'Python',
    license: 'MIT',
    pinnedInReadme: true,
    tags: ['API Security', 'JWT', 'AppSec', 'Python'],
    deployHighlights: [
      '100% offline analysis — never transmits tokens to external servers',
      'Checks expiration window, algorithm allow-lists, and critical claims',
      'Ideal showcase repo for API penetration testing competency',
    ],
    imageKey: 'kit',
    files: [
      {
        path: 'README.md',
        language: 'markdown',
        content: `# jwt-audit-cli

Offline defensive linter for inspecting JWT headers and claims during authorized API security reviews.

## Usage
\`\`\`bash
python3 jwt_audit.py "<header.payload.signature>"
\`\`\`

Note: All decoding happens locally; tokens are never logged or transmitted over the network.
`,
      },
      {
        path: 'jwt_audit.py',
        language: 'python',
        content: `#!/usr/bin/env python3
"""Offline defensive JWT header and claim reviewer."""
import base64
import json
import sys
from datetime import datetime, timezone

SAFE_ASYMMETRIC = {"RS256", "RS384", "RS512", "ES256", "ES384", "ES512", "EdDSA"}


def b64url_decode(segment: str) -> dict:
    padded = segment + "=" * (-len(segment) % 4)
    return json.loads(base64.urlsafe_b64decode(padded.encode("ascii")).decode("utf-8"))


def review_token(token: str) -> list[str]:
    parts = token.strip().split(".")
    if len(parts) != 3:
        return ["ERROR: Token does not have 3 dot-separated JWT segments."]

    header = b64url_decode(parts[0])
    payload = b64url_decode(parts[1])
    findings = []

    alg = str(header.get("alg", ""))
    if alg.lower() == "none" or not alg:
        findings.append("CRITICAL: Unsafe 'none' or missing signing algorithm.")
    elif alg not in SAFE_ASYMMETRIC:
        findings.append(f"INFO: Verify key isolation for symmetric/non-standard alg '{alg}'.")

    if "exp" not in payload:
        findings.append("HIGH: Missing 'exp' (expiration) claim.")
    else:
        exp_dt = datetime.fromtimestamp(payload["exp"], tz=timezone.utc)
        now = datetime.now(timezone.utc)
        if exp_dt < now:
            findings.append("INFO: Token is already expired.")
        elif (exp_dt - now).days > 7:
            findings.append("MEDIUM: Token lifetime exceeds 7 days.")

    for claim in ("iss", "aud", "sub"):
        if claim not in payload:
            findings.append(f"LOW: Recommended claim '{claim}' is absent.")

    if not findings:
        findings.append("PASS: No structural issues flagged in header or claims.")
    return findings


def main() -> None:
    if len(sys.argv) != 2:
        print("Usage: python3 jwt_audit.py <jwt-token>")
        sys.exit(1)
    for note in review_token(sys.argv[1]):
        print(f"- {note}")


if __name__ == "__main__":
    main()
`,
      },
    ],
  },
  {
    id: 'proj-pentest-report-kit',
    slug: 'pentest-report-kit',
    name: 'Pentest Report Kit',
    tagline: 'Executive Markdown report template & findings ledger',
    description:
      'Structured penetration testing report skeleton separating executive risk summary, scope & rules of engagement, technical findings, CVSS v3.1 scores, and remediation tracking.',
    category: 'Reporting',
    primaryLanguage: 'Markdown',
    license: 'CC-BY-4.0',
    pinnedInReadme: true,
    tags: ['Reporting', 'CVSS v3.1', 'Methodology', 'Documentation'],
    deployHighlights: [
      'Separates C-suite executive summaries from engineering reproduction notes',
      'Clean finding template mapped to OWASP & MITRE ATT&CK references',
      'Pairs seamlessly with Pandoc or GitHub Pages for PDF delivery',
    ],
    imageKey: 'kit',
    files: [
      {
        path: 'README.md',
        language: 'markdown',
        content: `# pentest-report-kit

Reusable Markdown template for executive-ready penetration test reports and remediation trackers.

## Structure
- \`templates/executive-summary.md\` — Scope, methodology, risk posture overview
- \`templates/finding-template.md\` — Individual vulnerability write-up format
`,
      },
      {
        path: 'templates/finding-template.md',
        language: 'markdown',
        content: `## [FINDING-001] Concise Vulnerability Title

- **Severity:** High
- **CVSS v3.1 Score:** 7.5 (\`CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N\`)
- **Affected Asset:** \`https://app.example.com/api/v1/resource\`
- **Reference:** OWASP A01:2021 / CWE-639
- **Status:** Open

### Summary
Provide a clear, plain-language explanation of the root cause.

### Business Impact
Describe realistic impact without exaggerating risk.

### Steps to Reproduce
1. Authenticate with a standard test account.
2. Send the scoped request showing the authorization boundary gap.
3. Capture sanitized evidence (redact all real tokens and PII).

### Remediation Recommendation
Detail the concrete architectural fix, configuration change, and validation test.
`,
      },
    ],
  },
  {
    id: 'proj-k8s-rbac-auditor',
    slug: 'k8s-rbac-auditor',
    name: 'K8s RBAC Auditor',
    tagline: 'Kubernetes privilege & wildcard secrets binding checker',
    description:
      'Audits exported Kubernetes ClusterRole and ClusterRoleBinding YAML manifests for wildcard verbs, secrets access, and cluster-admin over-grants before deployment.',
    category: 'Cloud Security',
    primaryLanguage: 'Python',
    license: 'MIT',
    pinnedInReadme: false,
    tags: ['Kubernetes', 'RBAC', 'Cloud Security', 'CI Check'],
    deployHighlights: [
      'Scans local YAML manifests safely inside GitHub Actions CI',
      'Highlights wildcard verbs (`*`) and broad `secrets` grants immediately',
      'Zero cluster credentials required for static policy auditing',
    ],
    imageKey: 'network',
    files: [
      {
        path: 'README.md',
        language: 'markdown',
        content: `# k8s-rbac-auditor

Static YAML policy checker for spotting risky Kubernetes RBAC definitions in CI/CD pipelines.

## Usage
\`\`\`bash
python3 rbac_audit.py manifests/clusterrole.json
\`\`\`
`,
      },
      {
        path: 'rbac_audit.py',
        language: 'python',
        content: `#!/usr/bin/env python3
"""Static Kubernetes RBAC JSON policy auditor."""
import json
import sys


def audit_manifest(data: dict) -> list[str]:
    issues = []
    if data.get("kind") not in {"Role", "ClusterRole"}:
        return issues

    name = data.get("metadata", {}).get("name", "unnamed")
    for idx, rule in enumerate(data.get("rules", []), start=1):
        verbs = rule.get("verbs", [])
        resources = rule.get("resources", [])
        if "*" in verbs:
            issues.append(f"[HIGH] {name} rule #{idx} grants wildcard verbs ('*').")
        if "*" in resources:
            issues.append(f"[HIGH] {name} rule #{idx} grants wildcard resources ('*').")
        if "secrets" in resources and any(v in verbs for v in ("*", "get", "list", "watch")):
            issues.append(f"[MEDIUM] {name} rule #{idx} permits reading Secrets.")
    return issues


def main() -> None:
    if len(sys.argv) != 2:
        print("Usage: python3 rbac_audit.py <role-manifest.json>")
        sys.exit(1)
    with open(sys.argv[1], "r", encoding="utf-8") as fh:
        findings = audit_manifest(json.load(fh))
    if not findings:
        print("PASS: No high-risk RBAC grants detected.")
    else:
        for item in findings:
            print(item)


if __name__ == "__main__":
    main()
`,
      },
    ],
  },
  {
    id: 'proj-ioc-triage',
    slug: 'ioc-triage-notebook',
    name: 'IOC Triage CLI',
    tagline: 'Defang, deduplicate & classify threat indicators quickly',
    description:
      'Threat intelligence utility that extracts IPv4 addresses, domains, URLs, and SHA-256 hashes from raw incident notes, deduplicates them, and exports safe defanged JSON feeds.',
    category: 'Threat Analysis',
    primaryLanguage: 'Python',
    license: 'MIT',
    pinnedInReadme: false,
    tags: ['Threat Intel', 'IOC', 'SOC', 'Python'],
    deployHighlights: [
      'Automatic defanging (`hxxps://`, `[.]`) to protect shared tickets',
      'Clean deduplicated JSON output ready for SIEM watchlists',
      'Deterministic regex extraction with zero external dependencies',
    ],
    imageKey: 'terminal',
    files: [
      {
        path: 'README.md',
        language: 'markdown',
        content: `# ioc-triage-notebook

Lightweight CLI for extracting, deduplicating, and defanging indicators of compromise from raw incident logs.

## Usage
\`\`\`bash
python3 ioc_triage.py sample_notes.txt --defang
\`\`\`
`,
      },
      {
        path: 'ioc_triage.py',
        language: 'python',
        content: `#!/usr/bin/env python3
"""Extract, deduplicate, and defang IOCs from incident notes."""
import argparse
import json
import re

IPV4_RE = re.compile(r"\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b")
SHA256_RE = re.compile(r"\\b[a-fA-F0-9]{64}\\b")
DOMAIN_RE = re.compile(r"\\b(?:[a-zA-Z0-9-]+\\.)+(?:com|net|org|io|xyz|top|info)\\b")


def defang(value: str) -> str:
    return value.replace("http://", "hxxp://").replace("https://", "hxxps://").replace(".", "[.]")


def extract_iocs(text: str, should_defang: bool = True) -> dict:
    fmt = defang if should_defang else (lambda x: x)
    return {
        "ipv4": sorted({fmt(m) for m in IPV4_RE.findall(text)}),
        "sha256": sorted({m.lower() for m in SHA256_RE.findall(text)}),
        "domains": sorted({fmt(m.lower()) for m in DOMAIN_RE.findall(text)}),
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Extract and defang IOCs.")
    parser.add_argument("input_file", help="Path to raw text notes")
    parser.add_argument("--defang", action="store_true", help="Defang domains and IPs")
    args = parser.parse_args()

    with open(args.input_file, "r", encoding="utf-8") as fh:
        result = extract_iocs(fh.read(), should_defang=args.defang)
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
`,
      },
    ],
  },
];

export const DEFAULT_WORKSPACE: WorkspaceState = {
  version: 1,
  profile: {
    fullName: 'Kiprono',
    githubHandle: 'Kiprono-1',
    roleTitle: 'Cybersecurity Engineer',
    specialization: 'Penetration Testing · Threat Analysis',
    location: 'Remote / Global',
    email: 'kipronoqueno@gmail.com',
    website: 'https://github.com/Kiprono-1',
    linkedin: '',
    pgpFingerprint: 'XXXX XXXX XXXX XXXX XXXX  XXXX XXXX XXXX XXXX XXXX',
    availability: 'Open to security engineering, pentesting & threat analysis roles',
    bio: 'Focused on authorized penetration testing, web and API security assessments, cloud RBAC auditing, and detection engineering mapped to MITRE ATT&CK. I publish structured vulnerability research notes and lightweight defensive automation tools.',
    terminalBannerLine: 'Penetration Testing · Threat Analysis · Detection Engineering',
    yearsExperience: 4,
    useCustomAvatar: false,
  },
  readmeSections: {
    showBanner: true,
    showTerminalIntro: true,
    showFocusAreas: true,
    showSkillBars: true,
    showBadges: true,
    showResearch: true,
    showProjects: true,
    showDisclosure: true,
    showGithubStats: false,
  },
  badges: DEFAULT_BADGES,
  skills: DEFAULT_SKILLS,
  advisories: DEFAULT_ADVISORIES,
  projects: DEFAULT_PROJECTS,
};
