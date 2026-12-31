import type { CommandEntry, Lang } from '../types';

/**
 * Resolve {{KEY}} placeholders in a command template using user values or defaults.
 */
export function resolveCommandTemplate(
  entry: CommandEntry,
  values: Record<string, string>
): string {
  if (!entry.params || entry.params.length === 0) {
    return entry.template;
  }

  let output = entry.template;
  for (const param of entry.params) {
    const val = (values[param.key] ?? param.defaultValue).trim() || param.defaultValue;
    output = output.replaceAll(`{{${param.key}}}`, val);
  }
  return output;
}

/**
 * Score and match a command against a user search query (supports space-separated multi-term queries).
 */
export function matchesQuery(entry: CommandEntry, rawQuery: string, lang: Lang): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;

  const terms = q.split(/\s+/).filter(Boolean);
  const haystack = [
    entry.title.zh,
    entry.title.en,
    entry.summary.zh,
    entry.summary.en,
    entry.scenario.zh,
    entry.scenario.en,
    entry.subTool,
    entry.category,
    entry.template,
    ...entry.tags,
    ...entry.flags.flatMap((f) => [f.flag, f.desc[lang], f.desc.zh, f.desc.en]),
  ]
    .join(' ')
    .toLowerCase();

  return terms.every((term) => haystack.includes(term));
}

/**
 * Copy text to clipboard with fallback for non-HTTPS local preview contexts.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
