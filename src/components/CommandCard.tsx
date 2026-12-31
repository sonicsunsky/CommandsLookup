import { useState, useMemo } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ShieldAlert,
  ShieldCheck,
  Star,
  Wrench,
  AlertTriangle,
} from 'lucide-react';
import type { CommandEntry, Lang } from '../types';
import type { UiStrings } from '../i18n/translations';
import { copyToClipboard, resolveCommandTemplate } from '../utils/commandHelpers';

interface CommandCardProps {
  entry: CommandEntry;
  lang: Lang;
  t: UiStrings;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
}

export function CommandCard({ entry, lang, t, isSaved, onToggleSave }: CommandCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [paramValues, setParamValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const p of entry.params ?? []) {
      init[p.key] = p.defaultValue;
    }
    return init;
  });

  const resolvedCommand = useMemo(
    () => resolveCommandTemplate(entry, paramValues),
    [entry, paramValues]
  );

  const hasCustomParams = useMemo(() => {
    if (!entry.params) return false;
    return entry.params.some((p) => (paramValues[p.key] ?? p.defaultValue) !== p.defaultValue);
  }, [entry.params, paramValues]);

  const handleCopy = async () => {
    const ok = await copyToClipboard(resolvedCommand);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleResetParams = () => {
    const reset: Record<string, string> = {};
    for (const p of entry.params ?? []) {
      reset[p.key] = p.defaultValue;
    }
    setParamValues(reset);
  };

  const SafetyIcon =
    entry.safety === 'safe'
      ? ShieldCheck
      : entry.safety === 'modify'
        ? Wrench
        : ShieldAlert;

  return (
    <article className="cmd-card" id={`cmd-${entry.id}`}>
      <div className="cmd-header">
        <div className="cmd-title-col">
          <div className="cmd-meta-row">
            <span className="tool-tag">{entry.subTool}</span>
            <span
              className={`safety-badge ${entry.safety}`}
              title={t.safetyDesc[entry.safety]}
            >
              <SafetyIcon size={12} />
              {t.safety[entry.safety]}
            </span>
            {entry.roles.map((role) => (
              <span key={role} className="role-tag">
                {t.roles[role]}
              </span>
            ))}
          </div>
          <h2 className="cmd-title">{entry.title[lang]}</h2>
          <p className="cmd-summary">{entry.summary[lang]}</p>
        </div>

        <button
          type="button"
          className={`bookmark-btn ${isSaved ? 'saved' : ''}`}
          onClick={() => onToggleSave(entry.id)}
          aria-label={isSaved ? t.bookmarkRemove : t.bookmarkAdd}
          title={isSaved ? t.bookmarkRemove : t.bookmarkAdd}
        >
          <Star size={15} fill={isSaved ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Executable Command Block */}
      <div className="terminal-block">
        <div className="terminal-code-row">
          <pre className="terminal-code">
            <span className="terminal-prompt" aria-hidden="true">
              $
            </span>
            <code>{resolvedCommand}</code>
          </pre>
          <button
            type="button"
            className={`copy-cmd-btn ${copied ? 'copied' : ''}`}
            onClick={handleCopy}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? t.copiedBtn : t.copyBtn}
          </button>
        </div>
      </div>

      {/* Interactive Variable Substitution */}
      {entry.params && entry.params.length > 0 && (
        <div className="params-editor">
          <div className="params-header">
            <span>{t.customizeParams}</span>
            {hasCustomParams && (
              <button
                type="button"
                className="params-reset-btn"
                onClick={handleResetParams}
              >
                {t.resetParams}
              </button>
            )}
          </div>
          <div className="params-grid">
            {entry.params.map((param) => (
              <label key={param.key} className="param-field">
                <span className="param-label">{param.label[lang]}:</span>
                <input
                  type="text"
                  className="param-input"
                  value={paramValues[param.key] ?? param.defaultValue}
                  onChange={(e) =>
                    setParamValues((prev) => ({
                      ...prev,
                      [param.key]: e.target.value,
                    }))
                  }
                  placeholder={param.defaultValue}
                  spellCheck={false}
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Prominent Caution Note */}
      {entry.safetyNote && (
        <div className={`safety-callout ${entry.safety}`} role="note">
          <AlertTriangle size={15} />
          <div>
            <strong>{t.safetyNotice}: </strong>
            {entry.safetyNote[lang]}
          </div>
        </div>
      )}

      {/* Expandable Flags & Scenario Breakdown */}
      <div className="cmd-footer-row">
        <button
          type="button"
          className="details-toggle-btn"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
        >
          {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          {expanded ? t.collapseDetails : t.expandDetails}
        </button>
      </div>

      {expanded && (
        <div className="cmd-details">
          <div className="detail-section">
            <h3 className="detail-heading">{t.whenToUse}</h3>
            <p className="detail-text">{entry.scenario[lang]}</p>
          </div>

          {entry.flags.length > 0 && (
            <div className="detail-section">
              <h3 className="detail-heading">{t.flagBreakdown}</h3>
              <table className="flags-table">
                <tbody>
                  {entry.flags.map((f) => (
                    <tr key={f.flag}>
                      <td>
                        <code className="flag-code">{f.flag}</code>
                      </td>
                      <td>{f.desc[lang]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {entry.exampleOutput && (
            <div className="detail-section">
              <h3 className="detail-heading">{t.exampleOutput}</h3>
              <pre className="example-output-pre">{entry.exampleOutput}</pre>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
