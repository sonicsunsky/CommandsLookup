import type { Lang, RoleId, SafetyLevel } from '../types';

export interface UiStrings {
  brandName: string;
  brandTagline: string;
  metaTitle: string;
  metaDescription: string;
  navCommands: string;
  navConverter: string;
  heroTitle: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  searchShortcut: string;
  clearSearch: string;
  allCategories: string;
  favoritesOnly: string;
  allRoles: string;
  roles: Record<RoleId, string>;
  safety: Record<SafetyLevel, string>;
  safetyDesc: Record<SafetyLevel, string>;
  safetyFilterAll: string;
  playbooksLabel: string;
  playbookClear: string;
  resultsCount: (count: number, total: number) => string;
  noResultsTitle: string;
  noResultsDesc: string;
  resetFilters: string;
  copyBtn: string;
  copiedBtn: string;
  expandDetails: string;
  collapseDetails: string;
  customizeParams: string;
  resetParams: string;
  whenToUse: string;
  flagBreakdown: string;
  exampleOutput: string;
  safetyNotice: string;
  bookmarkAdd: string;
  bookmarkRemove: string;
  themeToDark: string;
  themeToLight: string;
  langSwitch: string;
  footerNote: string;
  footerSafetyTip: string;
  // Converter strings
  converterTitle: string;
  converterSubtitle: string;
  converterInputLabel: string;
  converterInputPlaceholder: string;
  converterOutputLabel: string;
  converterPresetsLabel: string;
  converterConvertError: string;
  converterEmptyOutput: string;
  converterCopyYaml: string;
  converterDownloadYaml: string;
  converterClear: string;
  converterFormatSample: string;
  converterWarningsTitle: string;
  converterOptionsTitle: string;
  converterOptIncludeVersion: string;
  converterOptContainerName: string;
  converterOptAutoVolumes: string;
  converterOptDefaultRestart: string;
  converterMultiHint: string;
  converterStatsServices: (count: number) => string;
  converterBackToDocker: string;
}

export const UI_TEXT: Record<Lang, UiStrings> = {
  zh: {
    brandName: 'CmdAtlas',
    brandTagline: '研发与运维排查命令速查手册',
    metaTitle: 'CmdAtlas — 前端/后端/测试/运维常用排查命令速查手册 & Docker Compose 转换器',
    metaDescription:
      '面向前端、后端、测试与运维工程师的高频排查命令速查网站。覆盖 Git、NVM/Node/NPM/Yarn/PNPM、MySQL、Redis、Kafka/RabbitMQ、K8s/Kibana、Docker 及 Linux，支持参数实时替换与 Docker Run 转 Compose。',
    navCommands: '命令速查库',
    navConverter: 'Docker 转 Compose',
    heroTitle: '一线排查命令速查手册',
    heroSubtitle:
      '覆盖前端、后端、测试与运维高频指令。逐项拆解参数含义、标注生产安全等级，支持在线填入变量后直接复制到服务器安全执行。',
    searchPlaceholder: '搜索命令、报错或场景：如 端口占用、OOM、慢查询、bigkeys、git 撤销、502、kubectl...',
    searchShortcut: '/',
    clearSearch: '清空',
    allCategories: '全部命令',
    favoritesOnly: '我的收藏',
    allRoles: '全部角色',
    roles: {
      frontend: '前端',
      backend: '后端',
      qa: '测试',
      devops: '运维',
    },
    safety: {
      safe: '只读安全',
      modify: '变更操作',
      caution: '生产慎用',
    },
    safetyDesc: {
      safe: '纯查询/只读指令，可在生产环境安全运行',
      modify: '会修改配置、容器、代码状态，执行前请确认目标',
      caution: '高风险或可能阻塞/破坏数据，生产环境务必先评估影响',
    },
    safetyFilterAll: '全部安全级别',
    playbooksLabel: '故障速查场景',
    playbookClear: '清除场景',
    resultsCount: (count, total) => `已匹配 ${count} 条命令（共 ${total} 条）`,
    noResultsTitle: '没有找到匹配的命令',
    noResultsDesc: '尝试切换分类、清空角色筛选，或使用更简短的关键词（如 port、log、oom、redis、git）。',
    resetFilters: '重置全部筛选',
    copyBtn: '复制命令',
    copiedBtn: '已复制',
    expandDetails: '展开参数与说明',
    collapseDetails: '收起详情',
    customizeParams: '填入你的参数（实时替换命令）',
    resetParams: '恢复默认',
    whenToUse: '适用排查场景',
    flagBreakdown: '参数逐项解释',
    exampleOutput: '典型输出参考',
    safetyNotice: '生产安全提示',
    bookmarkAdd: '收藏此命令',
    bookmarkRemove: '取消收藏',
    themeToDark: '切换深色模式',
    themeToLight: '切换浅色模式',
    langSwitch: 'EN',
    footerNote: 'CmdAtlas · 面向工程团队的开源命令速查与排查工具集',
    footerSafetyTip: '提示：生产环境执行任何「变更操作」或「生产慎用」命令前，建议先核对主机环境与命名空间。',
    converterTitle: 'Docker Run 命令转 Docker Compose',
    converterSubtitle:
      '粘贴一条或多条 docker run 命令（支持反斜杠换行、多环境变量、数据卷、网络、健康检查与资源限制），实时生成可直接部署的 docker-compose.yml。',
    converterInputLabel: '输入 docker run 命令（支持粘贴多条合并生成）',
    converterInputPlaceholder:
      '例如：\ndocker run -d --name api-server -p 8080:8080 -e NODE_ENV=production -v ./logs:/app/logs --restart unless-stopped node:22-alpine',
    converterOutputLabel: '生成的 compose.yaml / docker-compose.yml',
    converterPresetsLabel: '快速体验示例',
    converterConvertError: '解析提示',
    converterEmptyOutput: '在左侧输入或选择一个 docker run 命令，右侧将实时生成标准 Docker Compose 配置。',
    converterCopyYaml: '复制 YAML',
    converterDownloadYaml: '下载 docker-compose.yml',
    converterClear: '清空输入',
    converterFormatSample: '多服务合并示例',
    converterWarningsTitle: '转换说明与安全提示',
    converterOptionsTitle: '生成选项',
    converterOptIncludeVersion: '保留 version: "3.9" 字段（兼容旧版）',
    converterOptContainerName: '保留 container_name',
    converterOptAutoVolumes: '自动声明顶层命名 volumes',
    converterOptDefaultRestart: '缺省时补充 restart: unless-stopped',
    converterMultiHint: '提示：支持同时粘贴多条 docker run，会自动合并到同一个 services 下并提取公共网络与命名卷。',
    converterStatsServices: (count) => `已解析 ${count} 个服务`,
    converterBackToDocker: '查看 Docker 常用排查命令',
  },
  en: {
    brandName: 'CmdAtlas',
    brandTagline: 'Engineering & DevOps Command Reference',
    metaTitle: 'CmdAtlas — Developer, QA & DevOps Troubleshooting Command Lookup & Docker Compose Converter',
    metaDescription:
      'Fast bilingual command lookup for Frontend, Backend, QA, and DevOps engineers covering Git, NVM/Node/NPM/Yarn/PNPM, MySQL, Redis, Kafka/RabbitMQ, K8s/Kibana, Docker, and Linux with live variable substitution and Docker Run to Compose converter.',
    navCommands: 'Command Library',
    navConverter: 'Docker → Compose',
    heroTitle: 'Production-Ready Command Lookup',
    heroSubtitle:
      'Essential troubleshooting commands for Frontend, Backend, QA, and DevOps. Every flag explained, safety-rated for production, with live variable substitution for safe one-click copy.',
    searchPlaceholder: 'Search commands, flags, or issues: e.g. port, OOM, slow query, bigkeys, git undo, 502, kubectl...',
    searchShortcut: '/',
    clearSearch: 'Clear',
    allCategories: 'All Commands',
    favoritesOnly: 'Saved',
    allRoles: 'All Roles',
    roles: {
      frontend: 'Frontend',
      backend: 'Backend',
      qa: 'QA / Test',
      devops: 'DevOps',
    },
    safety: {
      safe: 'Read-Only Safe',
      modify: 'Mutating',
      caution: 'Prod Caution',
    },
    safetyDesc: {
      safe: 'Read-only inspection command, safe to run on production hosts',
      modify: 'Modifies state, containers, or workspace — verify target first',
      caution: 'High-impact, blocking, or destructive — review carefully before running in prod',
    },
    safetyFilterAll: 'All Safety Levels',
    playbooksLabel: 'Incident Playbooks',
    playbookClear: 'Clear Playbook',
    resultsCount: (count, total) => `Showing ${count} of ${total} commands`,
    noResultsTitle: 'No matching commands found',
    noResultsDesc: 'Try switching categories, clearing role filters, or using shorter keywords like port, log, oom, redis, or git.',
    resetFilters: 'Reset all filters',
    copyBtn: 'Copy',
    copiedBtn: 'Copied',
    expandDetails: 'Flags & Guide',
    collapseDetails: 'Hide Details',
    customizeParams: 'Fill in parameters (updates command live)',
    resetParams: 'Reset',
    whenToUse: 'When to use',
    flagBreakdown: 'Flag & Syntax Breakdown',
    exampleOutput: 'Sample Output',
    safetyNotice: 'Production Safety Note',
    bookmarkAdd: 'Save command',
    bookmarkRemove: 'Remove bookmark',
    themeToDark: 'Switch to dark mode',
    themeToLight: 'Switch to light mode',
    langSwitch: '中文',
    footerNote: 'CmdAtlas · Open-source troubleshooting command reference for engineering teams',
    footerSafetyTip: 'Tip: Always double-check target host, cluster context, and namespace before running Mutating or Caution commands.',
    converterTitle: 'Docker Run to Docker Compose Converter',
    converterSubtitle:
      'Paste one or more docker run commands (supports line continuations, env vars, volumes, mounts, networks, healthchecks, and resource limits) to generate clean docker-compose.yml instantly.',
    converterInputLabel: 'Docker Run Input (supports multiple commands)',
    converterInputPlaceholder:
      'Example:\ndocker run -d --name api-server -p 8080:8080 -e NODE_ENV=production -v ./logs:/app/logs --restart unless-stopped node:22-alpine',
    converterOutputLabel: 'Generated compose.yaml / docker-compose.yml',
    converterPresetsLabel: 'Quick Presets',
    converterConvertError: 'Parser Notice',
    converterEmptyOutput: 'Paste a docker run command or pick a preset on the left to generate a ready-to-use Docker Compose file.',
    converterCopyYaml: 'Copy YAML',
    converterDownloadYaml: 'Download docker-compose.yml',
    converterClear: 'Clear',
    converterFormatSample: 'Multi-Service Stack',
    converterWarningsTitle: 'Conversion Notes & Security Checks',
    converterOptionsTitle: 'Output Options',
    converterOptIncludeVersion: 'Include legacy version: "3.9" key',
    converterOptContainerName: 'Keep container_name',
    converterOptAutoVolumes: 'Auto-declare top-level named volumes',
    converterOptDefaultRestart: 'Add restart: unless-stopped when omitted',
    converterMultiHint: 'Tip: Paste multiple docker run commands separated by blank lines to merge them into a single multi-service Compose file.',
    converterStatsServices: (count) => `Parsed ${count} service${count > 1 ? 's' : ''}`,
    converterBackToDocker: 'Browse Docker Commands',
  },
};
