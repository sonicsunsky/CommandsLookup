import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Boxes,
  Container,
  Cpu,
  Database,
  FileCode2,
  FileText,
  Flame,
  GitBranch,
  Globe,
  Languages,
  Layers,
  Moon,
  Package,
  Search,
  Star,
  Sun,
  Terminal,
  X,
} from 'lucide-react';
import { ALL_COMMANDS, CATEGORIES, PLAYBOOKS } from './data';
import { UI_TEXT } from './i18n/translations';
import { matchesQuery } from './utils/commandHelpers';
import { CommandCard } from './components/CommandCard';
import { DockerConverter } from './components/DockerConverter';
import type { AppTab, CategoryId, Lang, RoleId, SafetyLevel } from './types';

const ICON_MAP: Record<string, React.ComponentType<{ size?: number }>> = {
  GitBranch,
  Package,
  Database,
  Boxes,
  Container,
  FileText,
  Activity,
  Globe,
  Cpu,
};

const ROLES: RoleId[] = ['frontend', 'backend', 'qa', 'devops'];

function getInitialLang(): Lang {
  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get('lang');
  if (queryLang === 'en' || queryLang === 'zh') return queryLang;
  const saved = window.localStorage.getItem('cmdatlas_lang');
  if (saved === 'en' || saved === 'zh') return saved;
  return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

function getInitialTheme(): 'light' | 'dark' {
  const saved = window.localStorage.getItem('cmdatlas_theme');
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getInitialTab(): AppTab {
  const params = new URLSearchParams(window.location.search);
  return params.get('tab') === 'converter' ? 'converter' : 'commands';
}

function getInitialCategory(): CategoryId | 'all' | 'saved' {
  const params = new URLSearchParams(window.location.search);
  const cat = params.get('cat');
  if (cat && CATEGORIES.some((c) => c.id === cat)) {
    return cat as CategoryId;
  }
  return 'all';
}

export function App() {
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const [activeTab, setActiveTab] = useState<AppTab>(getInitialTab);
  const [activeCategory, setActiveCategory] = useState<CategoryId | 'all' | 'saved'>(
    getInitialCategory
  );
  const [activeRole, setActiveRole] = useState<RoleId | 'all'>('all');
  const [safetyFilter, setSafetyFilter] = useState<SafetyLevel | 'all'>('all');
  const [activePlaybook, setActivePlaybook] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem('cmdatlas_saved');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const searchInputRef = useRef<HTMLInputElement>(null);
  const t = UI_TEXT[lang];

  // Sync theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem('cmdatlas_theme', theme);
  }, [theme]);

  // Sync language, SEO metadata, and URL query state
  useEffect(() => {
    window.localStorage.setItem('cmdatlas_lang', lang);
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';

    const catMeta = CATEGORIES.find((c) => c.id === activeCategory);
    if (activeTab === 'converter') {
      document.title = `${t.converterTitle} — ${t.brandName}`;
    } else if (catMeta) {
      document.title = `${catMeta.name[lang]} — ${t.brandName}`;
    } else {
      document.title = t.metaTitle;
    }

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', t.metaDescription);
    }

    const url = new URL(window.location.href);
    url.searchParams.set('lang', lang);
    if (activeTab === 'converter') {
      url.searchParams.set('tab', 'converter');
      url.searchParams.delete('cat');
    } else {
      url.searchParams.delete('tab');
      if (activeCategory !== 'all' && activeCategory !== 'saved') {
        url.searchParams.set('cat', activeCategory);
      } else {
        url.searchParams.delete('cat');
      }
    }
    window.history.replaceState({}, '', url.toString());
  }, [lang, activeTab, activeCategory, t]);

  // Persist bookmarks
  useEffect(() => {
    window.localStorage.setItem('cmdatlas_saved', JSON.stringify(savedIds));
  }, [savedIds]);

  // Keyboard shortcut `/` or Cmd/Ctrl+K to focus search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setActiveTab('commands');
        window.setTimeout(() => searchInputRef.current?.focus(), 0);
        return;
      }

      if (e.key === '/' && !inInput && activeTab === 'commands') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab]);

  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const cmd of ALL_COMMANDS) {
      map[cmd.category] = (map[cmd.category] || 0) + 1;
    }
    return map;
  }, []);

  const filteredCommands = useMemo(() => {
    return ALL_COMMANDS.filter((cmd) => {
      if (activeCategory === 'saved') {
        if (!savedSet.has(cmd.id)) return false;
      } else if (activeCategory !== 'all' && cmd.category !== activeCategory) {
        return false;
      }

      if (activeRole !== 'all' && !cmd.roles.includes(activeRole)) {
        return false;
      }

      if (safetyFilter !== 'all' && cmd.safety !== safetyFilter) {
        return false;
      }

      if (activePlaybook && !cmd.playbooks?.includes(activePlaybook)) {
        return false;
      }

      return matchesQuery(cmd, query, lang);
    });
  }, [activeCategory, activeRole, safetyFilter, activePlaybook, query, lang, savedSet]);

  const activeCategoryMeta = CATEGORIES.find((c) => c.id === activeCategory);
  const activePlaybookMeta = PLAYBOOKS.find((p) => p.id === activePlaybook);

  const resetAllFilters = () => {
    setActiveCategory('all');
    setActiveRole('all');
    setSafetyFilter('all');
    setActivePlaybook(null);
    setQuery('');
  };

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="top-header-inner">
          <button
            type="button"
            className="brand-group"
            onClick={() => {
              setActiveTab('commands');
              resetAllFilters();
            }}
          >
            <span className="brand-mark" aria-hidden="true">
              <Terminal size={18} />
            </span>
            <span className="brand-text">
              <span className="brand-name">{t.brandName}</span>
              <span className="brand-tagline">{t.brandTagline}</span>
            </span>
          </button>

          <nav className="header-nav" aria-label="Main navigation">
            <button
              type="button"
              id="nav-tab-commands"
              className={`nav-tab ${activeTab === 'commands' ? 'active' : ''}`}
              onClick={() => setActiveTab('commands')}
            >
              <BookOpen size={15} />
              {t.navCommands}
            </button>
            <button
              type="button"
              id="nav-tab-converter"
              className={`nav-tab ${activeTab === 'converter' ? 'active' : ''}`}
              onClick={() => setActiveTab('converter')}
            >
              <FileCode2 size={15} />
              {t.navConverter}
            </button>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              id="btn-toggle-lang"
              className="icon-btn"
              onClick={() => setLang((prev) => (prev === 'zh' ? 'en' : 'zh'))}
              title={lang === 'zh' ? 'Switch to English' : '切换为简体中文'}
            >
              <Languages size={15} />
              <span>{t.langSwitch}</span>
            </button>
            <button
              type="button"
              id="btn-toggle-theme"
              className="icon-btn"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-label={theme === 'light' ? t.themeToDark : t.themeToLight}
              title={theme === 'light' ? t.themeToDark : t.themeToLight}
            >
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        {activeTab === 'converter' ? (
          <DockerConverter
            lang={lang}
            t={t}
            onGoToDockerCommands={() => {
              setActiveTab('commands');
              setActiveCategory('docker');
              setActivePlaybook(null);
            }}
          />
        ) : (
          <div className="workspace-grid">
            {/* Sidebar Navigation */}
            <aside className="sidebar" aria-label="Command categories">
              <div className="sidebar-list">
                <button
                  type="button"
                  className={`sidebar-item ${activeCategory === 'all' ? 'active' : ''}`}
                  onClick={() => {
                    setActiveCategory('all');
                    setActivePlaybook(null);
                  }}
                >
                  <span className="sidebar-item-left">
                    <Layers size={15} />
                    <span>{t.allCategories}</span>
                  </span>
                  <span className="sidebar-count">{ALL_COMMANDS.length}</span>
                </button>

                <button
                  type="button"
                  className={`sidebar-item ${activeCategory === 'saved' ? 'active' : ''}`}
                  onClick={() => {
                    setActiveCategory('saved');
                    setActivePlaybook(null);
                  }}
                >
                  <span className="sidebar-item-left">
                    <Star size={15} />
                    <span>{t.favoritesOnly}</span>
                  </span>
                  <span className="sidebar-count">{savedIds.length}</span>
                </button>

                <div className="sidebar-divider" />

                {CATEGORIES.map((cat) => {
                  const Icon = ICON_MAP[cat.icon] || Terminal;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      id={`cat-btn-${cat.id}`}
                      className={`sidebar-item ${activeCategory === cat.id ? 'active' : ''}`}
                      onClick={() => {
                        setActiveCategory(cat.id);
                        setActivePlaybook(null);
                      }}
                    >
                      <span className="sidebar-item-left">
                        <Icon size={15} />
                        <span>{cat.shortName[lang]}</span>
                      </span>
                      <span className="sidebar-count">{categoryCounts[cat.id] || 0}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                className="sidebar-tool-callout"
                onClick={() => setActiveTab('converter')}
              >
                <span className="sidebar-tool-title">
                  <FileCode2 size={15} />
                  {t.navConverter}
                  <ArrowRight size={13} style={{ marginLeft: 'auto' }} />
                </span>
                <span className="sidebar-tool-desc">
                  {lang === 'zh'
                    ? '粘贴 docker run 命令，秒转可部署 docker-compose.yml'
                    : 'Paste docker run CLI commands to generate docker-compose.yml'}
                </span>
              </button>
            </aside>

            {/* Primary Content Area */}
            <section className="content-area">
              <div className="page-intro">
                <h1 className="page-title">
                  {activeCategoryMeta
                    ? activeCategoryMeta.name[lang]
                    : activeCategory === 'saved'
                      ? t.favoritesOnly
                      : t.heroTitle}
                </h1>
                <p className="page-subtitle">
                  {activeCategoryMeta
                    ? activeCategoryMeta.description[lang]
                    : t.heroSubtitle}
                </p>
              </div>

              {/* Search Input */}
              <div className="search-box">
                <Search size={17} className="search-icon" aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  id="command-search-input"
                  type="search"
                  className="search-input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  aria-label={t.searchPlaceholder}
                />
                <div className="search-right-slot">
                  {query ? (
                    <button
                      type="button"
                      className="search-clear-btn"
                      onClick={() => setQuery('')}
                    >
                      {t.clearSearch}
                    </button>
                  ) : (
                    <kbd className="search-kbd">{t.searchShortcut}</kbd>
                  )}
                </div>
              </div>

              {/* Role & Safety Filter Row */}
              <div className="filters-bar">
                <div className="chip-group" role="group" aria-label="Role filter">
                  <button
                    type="button"
                    className={`filter-chip ${activeRole === 'all' ? 'active' : ''}`}
                    onClick={() => setActiveRole('all')}
                  >
                    {t.allRoles}
                  </button>
                  {ROLES.map((role) => (
                    <button
                      key={role}
                      type="button"
                      className={`filter-chip ${activeRole === role ? 'active' : ''}`}
                      onClick={() => setActiveRole(role)}
                    >
                      {t.roles[role]}
                    </button>
                  ))}
                </div>

                <select
                  id="safety-filter-select"
                  className="safety-select"
                  value={safetyFilter}
                  onChange={(e) => setSafetyFilter(e.target.value as SafetyLevel | 'all')}
                  aria-label={t.safetyFilterAll}
                >
                  <option value="all">{t.safetyFilterAll}</option>
                  <option value="safe">{t.safety.safe}</option>
                  <option value="modify">{t.safety.modify}</option>
                  <option value="caution">{t.safety.caution}</option>
                </select>
              </div>

              {/* Quick Incident Playbooks */}
              <div className="playbooks-strip">
                <span className="playbooks-label">
                  <Flame size={14} />
                  {t.playbooksLabel}:
                </span>
                {PLAYBOOKS.map((pb) => {
                  const isActive = activePlaybook === pb.id;
                  return (
                    <button
                      key={pb.id}
                      type="button"
                      className={`playbook-btn ${isActive ? 'active' : ''}`}
                      onClick={() => {
                        if (isActive) {
                          setActivePlaybook(null);
                        } else {
                          setActiveCategory('all');
                          setActivePlaybook(pb.id);
                        }
                      }}
                    >
                      {pb.name[lang]}
                    </button>
                  );
                })}
              </div>

              {activePlaybookMeta && (
                <div className="active-playbook-banner">
                  <div>
                    <strong>{activePlaybookMeta.name[lang]}</strong> —{' '}
                    {activePlaybookMeta.description[lang]}
                  </div>
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => setActivePlaybook(null)}
                  >
                    <X size={13} />
                    {t.playbookClear}
                  </button>
                </div>
              )}

              <div className="results-meta">
                <span>{t.resultsCount(filteredCommands.length, ALL_COMMANDS.length)}</span>
              </div>

              {/* Command Cards List */}
              {filteredCommands.length > 0 ? (
                <div className="command-list">
                  {filteredCommands.map((entry) => (
                    <CommandCard
                      key={entry.id}
                      entry={entry}
                      lang={lang}
                      t={t}
                      isSaved={savedSet.has(entry.id)}
                      onToggleSave={toggleSave}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <h3>{t.noResultsTitle}</h3>
                  <p>{t.noResultsDesc}</p>
                  <button
                    type="button"
                    className="primary-btn"
                    onClick={resetAllFilters}
                  >
                    {t.resetFilters}
                  </button>
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <footer className="app-footer">
        <div className="footer-inner">
          <span>{t.footerNote}</span>
          <span>{t.footerSafetyTip}</span>
        </div>
      </footer>
    </div>
  );
}
