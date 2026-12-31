import type { Severity, WorkspaceState } from '../types';

/**
 * Validates user-supplied URLs and allows only safe navigation schemes.
 * Returns empty string for rejected schemes (e.g., javascript:, data:, vbscript:).
 */
export function sanitizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

/**
 * Sanitizes a GitHub username to valid characters only.
 */
export function sanitizeHandle(raw: string): string {
  return raw.trim().replace(/[^a-zA-Z0-9-]/g, '').slice(0, 39) || 'your-handle';
}

/**
 * Escapes HTML special characters to prevent XSS in generated standalone HTML reports.
 */
export function escapeHtml(input: string): string {
  return String(input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Escapes Markdown table cell pipes and newlines.
 */
export function escapeMdCell(input: string): string {
  return String(input).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
}

/**
 * Generates a URL-safe slug from text.
 */
export function toSlug(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'item'
  );
}

/**
 * Validates imported workspace JSON shape safely before replacing client state.
 */
export function validateWorkspaceImport(raw: unknown): raw is WorkspaceState {
  if (!raw || typeof raw !== 'object') return false;
  const candidate = raw as Record<string, unknown>;
  if (typeof candidate.version !== 'number') return false;
  if (!candidate.profile || typeof candidate.profile !== 'object') return false;
  if (!candidate.readmeSections || typeof candidate.readmeSections !== 'object') return false;
  if (!Array.isArray(candidate.badges)) return false;
  if (!Array.isArray(candidate.skills)) return false;
  if (!Array.isArray(candidate.advisories)) return false;
  if (!Array.isArray(candidate.projects)) return false;

  const p = candidate.profile as Record<string, unknown>;
  if (typeof p.fullName !== 'string' || typeof p.githubHandle !== 'string') {
    return false;
  }

  return true;
}

export function severityColor(severity: Severity): string {
  switch (severity) {
    case 'Critical':
      return '#EF4444';
    case 'High':
      return '#F59E0B';
    case 'Medium':
      return '#38BDF8';
    case 'Low':
      return '#94A3B8';
  }
}

export function severityTextClass(severity: Severity): string {
  switch (severity) {
    case 'Critical':
      return 'text-[#F87171]';
    case 'High':
      return 'text-[#FBBF24]';
    case 'Medium':
      return 'text-[#7DD3FC]';
    case 'Low':
      return 'text-[#9AA5B4]';
  }
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'SF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
