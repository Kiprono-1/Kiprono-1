export type TabId = 'overview' | 'readme' | 'research' | 'projects' | 'reports';

export type Severity = 'Critical' | 'High' | 'Medium' | 'Low';

export type ResearchCategory =
  | 'Web Pentest'
  | 'API Security'
  | 'Cloud Security'
  | 'Network'
  | 'Threat Analysis';

export type SkillDomain = 'pentest' | 'threat';

export type BadgeGroup = 'certifications' | 'frameworks' | 'tooling';

export interface ProfileConfig {
  fullName: string;
  githubHandle: string;
  roleTitle: string;
  specialization: string;
  location: string;
  email: string;
  website: string;
  linkedin: string;
  pgpFingerprint: string;
  availability: string;
  bio: string;
  terminalBannerLine: string;
  yearsExperience: number;
  useCustomAvatar: boolean;
}

export interface ReadmeSections {
  showBanner: boolean;
  showTerminalIntro: boolean;
  showFocusAreas: boolean;
  showSkillBars: boolean;
  showBadges: boolean;
  showResearch: boolean;
  showProjects: boolean;
  showDisclosure: boolean;
  showGithubStats: boolean;
}

export interface SecurityBadge {
  id: string;
  label: string;
  sublabel: string;
  group: BadgeGroup;
  color: string;
  shieldsUrl: string;
  selected: boolean;
}

export interface SkillItem {
  id: string;
  name: string;
  domain: SkillDomain;
  level: number;
  tools: string;
}

export interface VulnerabilityAdvisory {
  id: string;
  referenceId: string;
  title: string;
  severity: Severity;
  cvssScore: number;
  cvssVector: string;
  category: ResearchCategory;
  status: 'Disclosed' | 'Patched' | 'Lab Research' | 'Coordinated';
  date: string;
  affectedTarget: string;
  summary: string;
  impact: string;
  remediation: string;
  detectionNote: string;
  mitreTechnique: string;
  includeInReadme: boolean;
  isDraftTemplate: boolean;
}

export interface ProjectFile {
  path: string;
  language: string;
  content: string;
}

export interface DeployableProject {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: 'Penetration Testing' | 'Threat Analysis' | 'Cloud Security' | 'Reporting';
  primaryLanguage: string;
  license: string;
  pinnedInReadme: boolean;
  tags: string[];
  deployHighlights: string[];
  imageKey: 'network' | 'kit' | 'terminal';
  files: ProjectFile[];
}

export interface WorkspaceState {
  version: number;
  profile: ProfileConfig;
  readmeSections: ReadmeSections;
  badges: SecurityBadge[];
  skills: SkillItem[];
  advisories: VulnerabilityAdvisory[];
  projects: DeployableProject[];
}
