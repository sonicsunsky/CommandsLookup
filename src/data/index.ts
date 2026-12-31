import { COMMANDS_GIT_NODE } from './commandsGitNode';
import { COMMANDS_DB_MQ } from './commandsDbMq';
import { COMMANDS_K8S_DOCKER } from './commandsK8sDocker';
import { COMMANDS_LINUX } from './commandsLinux';
import type { CommandEntry } from '../types';

export { CATEGORIES, PLAYBOOKS } from './categories';

export const ALL_COMMANDS: CommandEntry[] = [
  ...COMMANDS_GIT_NODE,
  ...COMMANDS_DB_MQ,
  ...COMMANDS_K8S_DOCKER,
  ...COMMANDS_LINUX,
];
