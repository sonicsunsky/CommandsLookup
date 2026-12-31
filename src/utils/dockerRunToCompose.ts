import type { LocalizedText } from '../types';

export interface ComposeOptions {
  includeVersion: boolean;
  includeContainerName: boolean;
  autoDeclareNamedVolumes: boolean;
  defaultRestart: boolean;
}

export interface ConversionWarning {
  severity: 'info' | 'warning';
  message: LocalizedText;
}

export interface ConversionResult {
  yaml: string;
  serviceCount: number;
  warnings: ConversionWarning[];
  error?: LocalizedText;
}

interface ParsedService {
  serviceKey: string;
  image: string;
  containerName?: string;
  restart?: string;
  ports: string[];
  expose: string[];
  environment: string[];
  envFile: string[];
  volumes: string[];
  namedVolumes: string[];
  tmpfs: string[];
  networks: string[];
  networkMode?: string;
  workingDir?: string;
  user?: string;
  hostname?: string;
  entrypoint?: string;
  command?: string[];
  labels: string[];
  extraHosts: string[];
  dns: string[];
  capAdd: string[];
  capDrop: string[];
  devices: string[];
  privileged?: boolean;
  readOnly?: boolean;
  init?: boolean;
  stdinOpen?: boolean;
  tty?: boolean;
  shmSize?: string;
  pid?: string;
  ipc?: string;
  platform?: string;
  pullPolicy?: string;
  stopSignal?: string;
  stopGracePeriod?: string;
  logDriver?: string;
  logOpts: Record<string, string>;
  healthCmd?: string;
  healthInterval?: string;
  healthTimeout?: string;
  healthRetries?: number;
  healthStartPeriod?: string;
  memoryLimit?: string;
  cpusLimit?: string;
  ulimits: Record<string, string | { soft: number; hard: number }>;
  links: string[];
}

export const DOCKER_PRESETS: Array<{
  id: string;
  label: LocalizedText;
  command: string;
}> = [
  {
    id: 'nginx',
    label: { zh: 'Nginx 反向代理', en: 'Nginx Reverse Proxy' },
    command: `docker run -d \\
  --name web-nginx \\
  -p 80:80 \\
  -p 443:443 \\
  -v ./nginx.conf:/etc/nginx/nginx.conf:ro \\
  -v ./html:/usr/share/nginx/html:ro \\
  --restart unless-stopped \\
  --memory 256m \\
  --cpus 0.5 \\
  nginx:1.27-alpine`,
  },
  {
    id: 'mysql',
    label: { zh: 'MySQL 8 数据库', en: 'MySQL 8 Database' },
    command: `docker run -d \\
  --name app-mysql \\
  -p 3306:3306 \\
  -e MYSQL_ROOT_PASSWORD=change_me_strong \\
  -e MYSQL_DATABASE=app_db \\
  -e TZ=Asia/Shanghai \\
  -v mysql_data:/var/lib/mysql \\
  --health-cmd="mysqladmin ping -h localhost" \\
  --health-interval=10s \\
  --health-timeout=5s \\
  --health-retries=5 \\
  --restart unless-stopped \\
  mysql:8.4 --character-set-server=utf8mb4 --collation-server=utf8mb4_unicode_ci`,
  },
  {
    id: 'redis',
    label: { zh: 'Redis 持久化缓存', en: 'Redis with Persistence' },
    command: `docker run -d \\
  --name app-redis \\
  -p 127.0.0.1:6379:6379 \\
  -v redis_data:/data \\
  --network app-net \\
  --log-driver json-file \\
  --log-opt max-size=20m \\
  --log-opt max-file=3 \\
  --restart always \\
  redis:7-alpine redis-server --appendonly yes --maxmemory 512mb --maxmemory-policy allkeys-lru`,
  },
  {
    id: 'multi',
    label: { zh: '多服务合并（API + Redis）', en: 'Multi-Service (API + Redis)' },
    command: `docker run -d \\
  --name api-service \\
  -p 8080:8080 \\
  -e NODE_ENV=production \\
  -e REDIS_URL=redis://cache:6379 \\
  --network backend-net \\
  -v ./logs:/app/logs \\
  --init \\
  --restart unless-stopped \\
  node:22-alpine node server.js

docker run -d \\
  --name cache \\
  --network backend-net \\
  -v redis_cache:/data \\
  --restart unless-stopped \\
  redis:7-alpine redis-server --appendonly yes`,
  },
];

/**
 * Split input into separate `docker run` commands (supports line continuations & comments).
 */
export function splitDockerCommands(raw: string): string[] {
  const cleanedLines = raw
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .filter((line) => !line.trimStart().startsWith('#'));

  // Join lines ended with unescaped backslash
  const mergedLines: string[] = [];
  let buffer = '';
  for (const line of cleanedLines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (buffer.trim()) {
        mergedLines.push(buffer.trim());
        buffer = '';
      }
      continue;
    }
    if (trimmed.endsWith('\\')) {
      buffer += `${trimmed.slice(0, -1)} `;
    } else {
      buffer += trimmed;
      mergedLines.push(buffer.trim());
      buffer = '';
    }
  }
  if (buffer.trim()) {
    mergedLines.push(buffer.trim());
  }

  return mergedLines.filter(Boolean);
}

/**
 * POSIX-like shell argument tokenizer.
 */
export function tokenizeShell(cmd: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;
  let escaping = false;

  for (let i = 0; i < cmd.length; i++) {
    const ch = cmd[i];

    if (escaping) {
      current += ch;
      escaping = false;
      continue;
    }

    if (quote === "'") {
      if (ch === "'") {
        quote = null;
      } else {
        current += ch;
      }
      continue;
    }

    if (quote === '"') {
      if (ch === '\\') {
        const next = cmd[i + 1];
        if (next === '"' || next === '\\' || next === '$' || next === '`') {
          escaping = true;
        } else {
          current += ch;
        }
      } else if (ch === '"') {
        quote = null;
      } else {
        current += ch;
      }
      continue;
    }

    // Outside quotes
    if (ch === '\\') {
      escaping = true;
      continue;
    }

    if (ch === "'" || ch === '"') {
      quote = ch;
      continue;
    }

    if (/\s/.test(ch)) {
      if (current.length > 0) {
        tokens.push(current);
        current = '';
      }
      continue;
    }

    current += ch;
  }

  if (current.length > 0) {
    tokens.push(current);
  }

  return tokens;
}

function isNamedVolume(source: string): boolean {
  if (!source) return false;
  if (
    source.startsWith('/') ||
    source.startsWith('./') ||
    source.startsWith('../') ||
    source.startsWith('~') ||
    source.startsWith('$') ||
    source === '.' ||
    /^[a-zA-Z]:[\\/]/.test(source)
  ) {
    return false;
  }
  return /^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(source);
}

function deriveServiceKey(name: string | undefined, image: string, usedKeys: Set<string>): string {
  let base = name || image.split('/').pop() || 'app';
  base = base.split(':')[0].split('@')[0];
  base = base.toLowerCase().replace(/[^a-z0-9_-]/g, '-').replace(/^-+|-+$/g, '') || 'service';

  if (!usedKeys.has(base)) {
    usedKeys.add(base);
    return base;
  }

  let idx = 2;
  while (usedKeys.has(`${base}-${idx}`)) {
    idx++;
  }
  const unique = `${base}-${idx}`;
  usedKeys.add(unique);
  return unique;
}

const VALUE_FLAGS = new Set([
  '-p', '--publish',
  '--expose',
  '-e', '--env',
  '--env-file',
  '-v', '--volume',
  '--mount',
  '--tmpfs',
  '--name',
  '--restart',
  '--network', '--net',
  '-w', '--workdir',
  '-u', '--user',
  '-h', '--hostname',
  '--entrypoint',
  '-l', '--label',
  '--add-host',
  '--dns',
  '--cap-add',
  '--cap-drop',
  '--device',
  '--shm-size',
  '--pid',
  '--ipc',
  '--platform',
  '--pull',
  '--stop-signal',
  '--stop-grace-period',
  '--log-driver',
  '--log-opt',
  '--health-cmd',
  '--health-interval',
  '--health-timeout',
  '--health-retries',
  '--health-start-period',
  '-m', '--memory',
  '--cpus',
  '--ulimit',
  '--link',
]);

const BOOL_SHORT_FLAGS = new Set(['d', 'i', 't', 'P']);

function parseSingleDockerRun(
  tokens: string[],
  usedKeys: Set<string>,
  warnings: ConversionWarning[]
): ParsedService | null {
  let idx = 0;
  if (tokens[idx] === 'sudo') idx++;
  if (tokens[idx] === 'docker') idx++;
  if (tokens[idx] === 'container') idx++;
  if (tokens[idx] === 'run') idx++;
  else {
    return null;
  }

  const service: ParsedService = {
    serviceKey: '',
    image: '',
    ports: [],
    expose: [],
    environment: [],
    envFile: [],
    volumes: [],
    namedVolumes: [],
    tmpfs: [],
    networks: [],
    labels: [],
    extraHosts: [],
    dns: [],
    capAdd: [],
    capDrop: [],
    devices: [],
    logOpts: {},
    ulimits: {},
    links: [],
  };

  let i = idx;
  const positional: string[] = [];

  const applyFlagValue = (flag: string, value: string) => {
    switch (flag) {
      case '--name':
        service.containerName = value;
        break;
      case '-p':
      case '--publish':
        service.ports.push(value);
        break;
      case '--expose':
        service.expose.push(value);
        break;
      case '-e':
      case '--env':
        service.environment.push(value);
        break;
      case '--env-file':
        service.envFile.push(value);
        break;
      case '-v':
      case '--volume': {
        service.volumes.push(value);
        const firstColon = value.indexOf(':');
        if (firstColon > 0) {
          const source = value.slice(0, firstColon);
          if (isNamedVolume(source)) {
            service.namedVolumes.push(source);
          }
          if (source.includes('docker.sock')) {
            warnings.push({
              severity: 'warning',
              message: {
                zh: '检测到挂载宿主机 /var/run/docker.sock，该容器将具备接近宿主机 root 的权限，生产环境请谨慎评估。',
                en: 'Detected /var/run/docker.sock mount — this grants near-root host privileges. Review carefully for production.',
              },
            });
          }
        }
        break;
      }
      case '--mount': {
        const kv: Record<string, string> = {};
        for (const part of value.split(',')) {
          const eq = part.indexOf('=');
          if (eq === -1) {
            kv[part.trim()] = 'true';
          } else {
            kv[part.slice(0, eq).trim()] = part.slice(eq + 1).trim();
          }
        }
        const type = kv.type || 'volume';
        const src = kv.source || kv.src || '';
        const dst = kv.target || kv.destination || kv.dst || '';
        const ro = kv.readonly === 'true' || kv.ro === 'true';
        if (type === 'tmpfs' && dst) {
          service.tmpfs.push(dst);
        } else if (dst) {
          const spec = src ? `${src}:${dst}${ro ? ':ro' : ''}` : dst;
          service.volumes.push(spec);
          if (type === 'volume' && isNamedVolume(src)) {
            service.namedVolumes.push(src);
          }
        }
        break;
      }
      case '--tmpfs':
        service.tmpfs.push(value);
        break;
      case '--restart':
        service.restart = value;
        break;
      case '--network':
      case '--net':
        if (
          value === 'host' ||
          value === 'none' ||
          value === 'bridge' ||
          value.startsWith('container:') ||
          value.startsWith('service:')
        ) {
          service.networkMode = value;
        } else {
          service.networks.push(value);
        }
        break;
      case '-w':
      case '--workdir':
        service.workingDir = value;
        break;
      case '-u':
      case '--user':
        service.user = value;
        break;
      case '-h':
      case '--hostname':
        service.hostname = value;
        break;
      case '--entrypoint':
        service.entrypoint = value;
        break;
      case '-l':
      case '--label':
        service.labels.push(value);
        break;
      case '--add-host':
        service.extraHosts.push(value);
        break;
      case '--dns':
        service.dns.push(value);
        break;
      case '--cap-add':
        service.capAdd.push(value);
        break;
      case '--cap-drop':
        service.capDrop.push(value);
        break;
      case '--device':
        service.devices.push(value);
        break;
      case '--shm-size':
        service.shmSize = value;
        break;
      case '--pid':
        service.pid = value;
        break;
      case '--ipc':
        service.ipc = value;
        break;
      case '--platform':
        service.platform = value;
        break;
      case '--pull':
        service.pullPolicy = value;
        break;
      case '--stop-signal':
        service.stopSignal = value;
        break;
      case '--stop-grace-period':
        service.stopGracePeriod = value;
        break;
      case '--log-driver':
        service.logDriver = value;
        break;
      case '--log-opt': {
        const eq = value.indexOf('=');
        if (eq > 0) {
          service.logOpts[value.slice(0, eq)] = value.slice(eq + 1);
        }
        break;
      }
      case '--health-cmd':
        service.healthCmd = value;
        break;
      case '--health-interval':
        service.healthInterval = value;
        break;
      case '--health-timeout':
        service.healthTimeout = value;
        break;
      case '--health-retries':
        service.healthRetries = Number.parseInt(value, 10) || 3;
        break;
      case '--health-start-period':
        service.healthStartPeriod = value;
        break;
      case '-m':
      case '--memory':
        service.memoryLimit = value;
        break;
      case '--cpus':
        service.cpusLimit = value;
        break;
      case '--ulimit': {
        const eq = value.indexOf('=');
        if (eq > 0) {
          const uKey = value.slice(0, eq);
          const uVal = value.slice(eq + 1);
          const colon = uVal.indexOf(':');
          if (colon > 0) {
            service.ulimits[uKey] = {
              soft: Number.parseInt(uVal.slice(0, colon), 10),
              hard: Number.parseInt(uVal.slice(colon + 1), 10),
            };
          } else {
            service.ulimits[uKey] = uVal;
          }
        }
        break;
      }
      case '--link':
        service.links.push(value);
        break;
      default:
        break;
    }
  };

  while (i < tokens.length) {
    const tok = tokens[i];

    if (tok === '--') {
      positional.push(...tokens.slice(i + 1));
      break;
    }

    // Once image is found, remaining tokens belong to container command
    if (positional.length > 0) {
      positional.push(tok);
      i++;
      continue;
    }

    if (!tok.startsWith('-') || tok === '-') {
      positional.push(tok);
      i++;
      continue;
    }

    // Long option with =
    if (tok.startsWith('--') && tok.includes('=')) {
      const eq = tok.indexOf('=');
      const flag = tok.slice(0, eq);
      const val = tok.slice(eq + 1);
      if (VALUE_FLAGS.has(flag)) {
        applyFlagValue(flag, val);
      } else {
        warnings.push({
          severity: 'info',
          message: {
            zh: `参数 ${flag} 暂未自动映射，请根据需要手动补充到 compose 文件中。`,
            en: `Flag ${flag} was not automatically mapped; add manually to Compose if needed.`,
          },
        });
      }
      i++;
      continue;
    }

    // Known boolean long flags
    if (tok === '--detach') {
      i++;
      continue;
    }
    if (tok === '--interactive') {
      service.stdinOpen = true;
      i++;
      continue;
    }
    if (tok === '--tty') {
      service.tty = true;
      i++;
      continue;
    }
    if (tok === '--privileged') {
      service.privileged = true;
      warnings.push({
        severity: 'warning',
        message: {
          zh: '检测到 --privileged 特权模式，容器可完全访问宿主机设备，建议生产环境改用最小权限 cap_add。',
          en: 'Detected --privileged mode (full host access). Consider least-privilege cap_add in production.',
        },
      });
      i++;
      continue;
    }
    if (tok === '--read-only') {
      service.readOnly = true;
      i++;
      continue;
    }
    if (tok === '--init') {
      service.init = true;
      i++;
      continue;
    }
    if (tok === '--rm') {
      warnings.push({
        severity: 'info',
        message: {
          zh: 'Docker Compose 服务定义不支持 --rm 字段；若为一次性任务，运行命令时可使用 docker compose run --rm <service>。',
          en: 'Docker Compose has no --rm service property; for ephemeral tasks use `docker compose run --rm <service>`.',
        },
      });
      i++;
      continue;
    }

    // Known value flags
    if (VALUE_FLAGS.has(tok)) {
      const val = tokens[i + 1];
      if (val !== undefined) {
        applyFlagValue(tok, val);
        i += 2;
      } else {
        i++;
      }
      continue;
    }

    // Combined short flags like -itd or -dit
    if (tok.startsWith('-') && !tok.startsWith('--') && tok.length > 2) {
      const chars = tok.slice(1);
      const allBool = [...chars].every((c) => BOOL_SHORT_FLAGS.has(c));
      if (allBool) {
        for (const c of chars) {
          if (c === 'i') service.stdinOpen = true;
          if (c === 't') service.tty = true;
        }
        i++;
        continue;
      }
      // Attached short flag value like -p8080:80 or -eFOO=1
      const shortFlag = `-${chars[0]}`;
      if (VALUE_FLAGS.has(shortFlag)) {
        applyFlagValue(shortFlag, chars.slice(1));
        i++;
        continue;
      }
    }

    // Single short boolean flags
    if (tok === '-d') {
      i++;
      continue;
    }
    if (tok === '-i') {
      service.stdinOpen = true;
      i++;
      continue;
    }
    if (tok === '-t') {
      service.tty = true;
      i++;
      continue;
    }

    // Unknown flag
    warnings.push({
      severity: 'info',
      message: {
        zh: `未识别参数 ${tok} 已跳过，建议核对生成结果。`,
        en: `Unrecognized flag ${tok} was skipped; please review generated YAML.`,
      },
    });
    i++;
  }

  if (positional.length === 0) {
    return null;
  }

  service.image = positional[0];
  if (positional.length > 1) {
    service.command = positional.slice(1);
  }
  service.serviceKey = deriveServiceKey(service.containerName, service.image, usedKeys);
  return service;
}

function quoteYamlString(val: string, forceQuote = false): string {
  if (forceQuote) {
    return `"${val.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
  }
  if (val === '') return '""';
  const needsQuote =
    /^(true|false|yes|no|on|off|null|~)$/i.test(val) ||
    /^[-+]?(\d+(\.\d+)?|\.\d+)$/.test(val) ||
    /:\s|:$|[#{}[\],&*?|>!%@`'"\n]/.test(val) ||
    val.startsWith(' ') ||
    val.endsWith(' ') ||
    val.startsWith('- ');
  if (needsQuote) {
    return `"${val.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
  }
  return val;
}

function formatCommand(args: string[]): string {
  const joined = args
    .map((arg) => (/[\s"'$]/.test(arg) ? `"${arg.replace(/"/g, '\\"')}"` : arg))
    .join(' ');
  return quoteYamlString(joined);
}

export function convertDockerRunToCompose(
  input: string,
  options: ComposeOptions
): ConversionResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { yaml: '', serviceCount: 0, warnings: [] };
  }

  const rawCommands = splitDockerCommands(trimmed);
  const usedKeys = new Set<string>();
  const warnings: ConversionWarning[] = [];
  const services: ParsedService[] = [];

  for (const rawCmd of rawCommands) {
    const tokens = tokenizeShell(rawCmd);
    if (tokens.length === 0) continue;
    const parsed = parseSingleDockerRun(tokens, usedKeys, warnings);
    if (parsed) {
      services.push(parsed);
    } else {
      warnings.push({
        severity: 'warning',
        message: {
          zh: `未能识别为有效的 docker run 命令：「${rawCmd.slice(0, 60)}${rawCmd.length > 60 ? '...' : ''}」`,
          en: `Could not parse as a valid docker run command: "${rawCmd.slice(0, 60)}${rawCmd.length > 60 ? '...' : ''}"`,
        },
      });
    }
  }

  if (services.length === 0) {
    return {
      yaml: '',
      serviceCount: 0,
      warnings,
      error: {
        zh: '未检测到有效的 docker run 命令，请确认命令包含 docker run 及镜像名（例如 docker run -d -p 80:80 nginx）。',
        en: 'No valid `docker run` command detected. Ensure your input includes `docker run` and an image name (e.g. `docker run -d -p 80:80 nginx`).',
      },
    };
  }

  const lines: string[] = [];
  const allNamedVolumes = new Set<string>();
  const allCustomNetworks = new Set<string>();

  if (options.includeVersion) {
    lines.push('version: "3.9"');
    lines.push('');
  }

  lines.push('services:');

  for (const svc of services) {
    lines.push(`  ${svc.serviceKey}:`);
    lines.push(`    image: ${quoteYamlString(svc.image)}`);

    if (options.includeContainerName && svc.containerName) {
      lines.push(`    container_name: ${quoteYamlString(svc.containerName)}`);
    }

    if (svc.platform) {
      lines.push(`    platform: ${quoteYamlString(svc.platform)}`);
    }

    if (svc.pullPolicy) {
      lines.push(`    pull_policy: ${quoteYamlString(svc.pullPolicy)}`);
    }

    const restartVal = svc.restart || (options.defaultRestart ? 'unless-stopped' : undefined);
    if (restartVal) {
      lines.push(`    restart: ${quoteYamlString(restartVal)}`);
    }

    if (svc.hostname) {
      lines.push(`    hostname: ${quoteYamlString(svc.hostname)}`);
    }

    if (svc.user) {
      lines.push(`    user: ${quoteYamlString(svc.user, true)}`);
    }

    if (svc.workingDir) {
      lines.push(`    working_dir: ${quoteYamlString(svc.workingDir)}`);
    }

    if (svc.init) lines.push('    init: true');
    if (svc.privileged) lines.push('    privileged: true');
    if (svc.readOnly) lines.push('    read_only: true');
    if (svc.stdinOpen) lines.push('    stdin_open: true');
    if (svc.tty) lines.push('    tty: true');
    if (svc.shmSize) lines.push(`    shm_size: ${quoteYamlString(svc.shmSize)}`);
    if (svc.pid) lines.push(`    pid: ${quoteYamlString(svc.pid)}`);
    if (svc.ipc) lines.push(`    ipc: ${quoteYamlString(svc.ipc)}`);
    if (svc.stopSignal) lines.push(`    stop_signal: ${quoteYamlString(svc.stopSignal)}`);
    if (svc.stopGracePeriod) {
      lines.push(`    stop_grace_period: ${quoteYamlString(svc.stopGracePeriod)}`);
    }

    if (svc.networkMode) {
      lines.push(`    network_mode: ${quoteYamlString(svc.networkMode)}`);
    }

    if (svc.ports.length > 0) {
      lines.push('    ports:');
      for (const p of svc.ports) {
        lines.push(`      - ${quoteYamlString(p, true)}`);
      }
    }

    if (svc.expose.length > 0) {
      lines.push('    expose:');
      for (const ex of svc.expose) {
        lines.push(`      - ${quoteYamlString(ex, true)}`);
      }
    }

    if (svc.envFile.length > 0) {
      lines.push('    env_file:');
      for (const ef of svc.envFile) {
        lines.push(`      - ${quoteYamlString(ef)}`);
      }
    }

    if (svc.environment.length > 0) {
      lines.push('    environment:');
      for (const env of svc.environment) {
        const eq = env.indexOf('=');
        if (eq > 0) {
          const k = env.slice(0, eq);
          const v = env.slice(eq + 1);
          lines.push(`      ${k}: ${quoteYamlString(v)}`);
        } else {
          lines.push(`      - ${quoteYamlString(env)}`);
        }
      }
    }

    if (svc.volumes.length > 0) {
      lines.push('    volumes:');
      for (const vol of svc.volumes) {
        lines.push(`      - ${quoteYamlString(vol)}`);
      }
      for (const nv of svc.namedVolumes) {
        allNamedVolumes.add(nv);
      }
    }

    if (svc.tmpfs.length > 0) {
      lines.push('    tmpfs:');
      for (const t of svc.tmpfs) {
        lines.push(`      - ${quoteYamlString(t)}`);
      }
    }

    if (svc.networks.length > 0) {
      lines.push('    networks:');
      for (const net of svc.networks) {
        lines.push(`      - ${quoteYamlString(net)}`);
        allCustomNetworks.add(net);
      }
    }

    if (svc.extraHosts.length > 0) {
      lines.push('    extra_hosts:');
      for (const host of svc.extraHosts) {
        lines.push(`      - ${quoteYamlString(host, true)}`);
      }
    }

    if (svc.dns.length > 0) {
      lines.push('    dns:');
      for (const d of svc.dns) {
        lines.push(`      - ${quoteYamlString(d)}`);
      }
    }

    if (svc.capAdd.length > 0) {
      lines.push('    cap_add:');
      for (const c of svc.capAdd) {
        lines.push(`      - ${quoteYamlString(c)}`);
      }
    }

    if (svc.capDrop.length > 0) {
      lines.push('    cap_drop:');
      for (const c of svc.capDrop) {
        lines.push(`      - ${quoteYamlString(c)}`);
      }
    }

    if (svc.devices.length > 0) {
      lines.push('    devices:');
      for (const dev of svc.devices) {
        lines.push(`      - ${quoteYamlString(dev)}`);
      }
    }

    if (svc.labels.length > 0) {
      lines.push('    labels:');
      for (const lbl of svc.labels) {
        lines.push(`      - ${quoteYamlString(lbl, true)}`);
      }
    }

    if (svc.links.length > 0) {
      lines.push('    links:');
      for (const link of svc.links) {
        lines.push(`      - ${quoteYamlString(link)}`);
      }
    }

    if (Object.keys(svc.ulimits).length > 0) {
      lines.push('    ulimits:');
      for (const [uKey, uVal] of Object.entries(svc.ulimits)) {
        if (typeof uVal === 'string') {
          lines.push(`      ${uKey}: ${uVal}`);
        } else {
          lines.push(`      ${uKey}:`);
          lines.push(`        soft: ${uVal.soft}`);
          lines.push(`        hard: ${uVal.hard}`);
        }
      }
    }

    if (svc.entrypoint) {
      lines.push(`    entrypoint: ${quoteYamlString(svc.entrypoint)}`);
    }

    if (svc.command && svc.command.length > 0) {
      lines.push(`    command: ${formatCommand(svc.command)}`);
    }

    if (svc.healthCmd) {
      lines.push('    healthcheck:');
      lines.push(`      test: ["CMD-SHELL", ${quoteYamlString(svc.healthCmd, true)}]`);
      if (svc.healthInterval) lines.push(`      interval: ${svc.healthInterval}`);
      if (svc.healthTimeout) lines.push(`      timeout: ${svc.healthTimeout}`);
      if (svc.healthRetries) lines.push(`      retries: ${svc.healthRetries}`);
      if (svc.healthStartPeriod) lines.push(`      start_period: ${svc.healthStartPeriod}`);
    }

    if (svc.logDriver || Object.keys(svc.logOpts).length > 0) {
      lines.push('    logging:');
      if (svc.logDriver) {
        lines.push(`      driver: ${quoteYamlString(svc.logDriver)}`);
      }
      if (Object.keys(svc.logOpts).length > 0) {
        lines.push('      options:');
        for (const [ok, ov] of Object.entries(svc.logOpts)) {
          lines.push(`        ${ok}: ${quoteYamlString(ov, true)}`);
        }
      }
    }

    if (svc.memoryLimit || svc.cpusLimit) {
      lines.push('    deploy:');
      lines.push('      resources:');
      lines.push('        limits:');
      if (svc.cpusLimit) lines.push(`          cpus: ${quoteYamlString(svc.cpusLimit, true)}`);
      if (svc.memoryLimit) lines.push(`          memory: ${quoteYamlString(svc.memoryLimit)}`);
    }
  }

  if (options.autoDeclareNamedVolumes && allNamedVolumes.size > 0) {
    lines.push('');
    lines.push('volumes:');
    for (const v of allNamedVolumes) {
      lines.push(`  ${v}:`);
    }
  }

  if (allCustomNetworks.size > 0) {
    lines.push('');
    lines.push('networks:');
    for (const n of allCustomNetworks) {
      lines.push(`  ${n}:`);
      lines.push('    driver: bridge');
    }
  }

  return {
    yaml: `${lines.join('\n')}\n`,
    serviceCount: services.length,
    warnings,
  };
}
