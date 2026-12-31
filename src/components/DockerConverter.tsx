import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  Download,
  FileCode2,
  Info,
  Terminal,
  Trash2,
} from 'lucide-react';
import type { Lang } from '../types';
import type { UiStrings } from '../i18n/translations';
import {
  DOCKER_PRESETS,
  convertDockerRunToCompose,
  type ComposeOptions,
} from '../utils/dockerRunToCompose';
import { copyToClipboard } from '../utils/commandHelpers';

interface DockerConverterProps {
  lang: Lang;
  t: UiStrings;
  onGoToDockerCommands: () => void;
}

export function DockerConverter({ lang, t, onGoToDockerCommands }: DockerConverterProps) {
  const [input, setInput] = useState<string>(DOCKER_PRESETS[0].command);
  const [copied, setCopied] = useState(false);
  const [options, setOptions] = useState<ComposeOptions>({
    includeVersion: false,
    includeContainerName: true,
    autoDeclareNamedVolumes: true,
    defaultRestart: false,
  });

  const result = useMemo(
    () => convertDockerRunToCompose(input, options),
    [input, options]
  );

  const handleCopyYaml = async () => {
    if (!result.yaml) return;
    const ok = await copyToClipboard(result.yaml);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownloadYaml = () => {
    if (!result.yaml) return;
    const blob = new Blob([result.yaml], { type: 'text/yaml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'docker-compose.yml';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="converter-view" aria-labelledby="converter-heading">
      <div className="converter-top-row">
        <div className="page-intro">
          <h1 id="converter-heading" className="page-title">
            {t.converterTitle}
          </h1>
          <p className="page-subtitle">{t.converterSubtitle}</p>
        </div>
        <button
          type="button"
          className="secondary-btn"
          onClick={onGoToDockerCommands}
        >
          <ArrowLeft size={15} />
          {t.converterBackToDocker}
        </button>
      </div>

      {/* Presets Strip */}
      <div className="presets-bar">
        <span className="presets-label">{t.converterPresetsLabel}:</span>
        {DOCKER_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className="playbook-btn"
            onClick={() => setInput(preset.command)}
          >
            {preset.label[lang]}
          </button>
        ))}
      </div>

      {/* Split Editor */}
      <div className="converter-grid">
        {/* Left Input Pane */}
        <div className="converter-pane">
          <div className="pane-header">
            <span className="pane-title">
              <Terminal size={15} />
              {t.converterInputLabel}
            </span>
            <div className="pane-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setInput('')}
                disabled={!input}
              >
                <Trash2 size={14} />
                {t.converterClear}
              </button>
            </div>
          </div>

          <textarea
            id="docker-run-input"
            className="docker-textarea"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.converterInputPlaceholder}
            spellCheck={false}
          />

          <div className="converter-options">
            <div className="options-grid">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={options.includeContainerName}
                  onChange={(e) =>
                    setOptions((o) => ({ ...o, includeContainerName: e.target.checked }))
                  }
                />
                {t.converterOptContainerName}
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={options.autoDeclareNamedVolumes}
                  onChange={(e) =>
                    setOptions((o) => ({ ...o, autoDeclareNamedVolumes: e.target.checked }))
                  }
                />
                {t.converterOptAutoVolumes}
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={options.defaultRestart}
                  onChange={(e) =>
                    setOptions((o) => ({ ...o, defaultRestart: e.target.checked }))
                  }
                />
                {t.converterOptDefaultRestart}
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={options.includeVersion}
                  onChange={(e) =>
                    setOptions((o) => ({ ...o, includeVersion: e.target.checked }))
                  }
                />
                {t.converterOptIncludeVersion}
              </label>
            </div>
            <p className="converter-hint">{t.converterMultiHint}</p>
          </div>
        </div>

        {/* Right YAML Output Pane */}
        <div className="converter-pane">
          <div className="pane-header">
            <span className="pane-title">
              <FileCode2 size={15} />
              {t.converterOutputLabel}
              {result.serviceCount > 0 && (
                <span className="tool-tag">
                  {t.converterStatsServices(result.serviceCount)}
                </span>
              )}
            </span>
            <div className="pane-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={handleDownloadYaml}
                disabled={!result.yaml}
              >
                <Download size={14} />
                {t.converterDownloadYaml}
              </button>
              <button
                type="button"
                className="primary-btn"
                onClick={handleCopyYaml}
                disabled={!result.yaml}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? t.copiedBtn : t.converterCopyYaml}
              </button>
            </div>
          </div>

          <div className="yaml-output-wrap">
            {result.yaml ? (
              <pre className="yaml-output" id="docker-compose-output">
                <code>{result.yaml}</code>
              </pre>
            ) : (
              <div className="yaml-empty">
                {result.error ? result.error[lang] : t.converterEmptyOutput}
              </div>
            )}
          </div>

          {result.warnings.length > 0 && (
            <div className="warnings-panel" aria-live="polite">
              <strong className="detail-heading">{t.converterWarningsTitle}</strong>
              {result.warnings.map((w, idx) => (
                <div key={idx} className={`warning-item ${w.severity}`}>
                  {w.severity === 'warning' ? (
                    <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <Info size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                  <span>{w.message[lang]}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
