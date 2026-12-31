export type Lang = 'zh' | 'en';

export interface LocalizedText {
  zh: string;
  en: string;
}

export type RoleId = 'frontend' | 'backend' | 'qa' | 'devops';

export type SafetyLevel = 'safe' | 'modify' | 'caution';

export type CategoryId =
  | 'git'
  | 'node'
  | 'db-mq'
  | 'k8s-kibana'
  | 'docker'
  | 'linux-logs'
  | 'linux-monitor'
  | 'linux-network'
  | 'linux-process';

export type AppTab = 'commands' | 'converter';

export interface CommandParam {
  key: string;
  label: LocalizedText;
  defaultValue: string;
  placeholder?: string;
}

export interface FlagDetail {
  flag: string;
  desc: LocalizedText;
}

export interface CommandEntry {
  id: string;
  category: CategoryId;
  subTool: string;
  roles: RoleId[];
  safety: SafetyLevel;
  title: LocalizedText;
  summary: LocalizedText;
  template: string;
  params?: CommandParam[];
  flags: FlagDetail[];
  scenario: LocalizedText;
  exampleOutput?: string;
  safetyNote?: LocalizedText;
  tags: string[];
  playbooks?: string[];
}

export interface CategoryMeta {
  id: CategoryId;
  name: LocalizedText;
  shortName: LocalizedText;
  description: LocalizedText;
  icon: string;
}

export interface PlaybookMeta {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
}
