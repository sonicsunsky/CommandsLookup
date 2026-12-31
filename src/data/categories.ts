import type { CategoryMeta, PlaybookMeta } from '../types';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'git',
    name: { zh: 'Git 版本控制', en: 'Git Version Control' },
    shortName: { zh: 'Git', en: 'Git' },
    description: {
      zh: '分支管理、暂存、代码回滚、冲突排查与二分定位 Bug',
      en: 'Branching, stashing, history recovery, diff search, and bisect debugging',
    },
    icon: 'GitBranch',
  },
  {
    id: 'node',
    name: { zh: 'NVM / Node / 包管理', en: 'NVM / Node / Packages' },
    shortName: { zh: 'Node & 包管理', en: 'Node / NPM / PNPM' },
    description: {
      zh: 'NVM 多版本切换、Node 调试内存、NPM / Yarn / PNPM 依赖排查',
      en: 'NVM version switching, Node debugging/memory, NPM, Yarn, and PNPM dependency tools',
    },
    icon: 'Package',
  },
  {
    id: 'db-mq',
    name: { zh: 'MySQL / Redis / MQ', en: 'MySQL / Redis / MQ' },
    shortName: { zh: '数据库 & MQ', en: 'MySQL / Redis / MQ' },
    description: {
      zh: '慢查询与锁分析、Redis 大 Key 与内存排查、Kafka/RabbitMQ 堆积监控',
      en: 'Slow queries & locks, Redis bigkeys & memory inspection, Kafka & RabbitMQ lag',
    },
    icon: 'Database',
  },
  {
    id: 'k8s-kibana',
    name: { zh: 'K8s & Kibana / ES', en: 'K8s & Kibana / ES' },
    shortName: { zh: 'K8s & Kibana', en: 'K8s & Kibana' },
    description: {
      zh: 'Pod 故障排障、日志/事件追踪、KQL 检索语句与 Elasticsearch 集群状态',
      en: 'Pod debugging, live logs & events, Kibana KQL queries, and Elasticsearch cluster checks',
    },
    icon: 'Boxes',
  },
  {
    id: 'docker',
    name: { zh: 'Docker 容器', en: 'Docker Containers' },
    shortName: { zh: 'Docker 容器', en: 'Docker' },
    description: {
      zh: '容器日志、OOM 状态、资源监控、Compose 编排与镜像磁盘清理',
      en: 'Container logs, OOM inspection, live stats, Compose lifecycle, and disk cleanup',
    },
    icon: 'Container',
  },
  {
    id: 'linux-logs',
    name: { zh: 'Linux 日志与文本', en: 'Linux Logs & Text' },
    shortName: { zh: 'Linux 日志', en: 'Linux Logs' },
    description: {
      zh: '实时追踪、上下行检索、压缩日志查看、时间段截取与 AWK 统计',
      en: 'Live tailing, context grep, compressed .gz logs, time-range slicing, and AWK aggregation',
    },
    icon: 'FileText',
  },
  {
    id: 'linux-monitor',
    name: { zh: 'Linux 监控与磁盘', en: 'Linux Monitor & Disk' },
    shortName: { zh: '系统监控', en: 'System & Disk' },
    description: {
      zh: 'CPU 负载、内存、磁盘空间、已删未释放文件句柄与内核 OOM 记录',
      en: 'CPU load, memory, disk hogs, deleted open files, I/O wait, and kernel OOM logs',
    },
    icon: 'Activity',
  },
  {
    id: 'linux-network',
    name: { zh: 'Linux 网络与接口', en: 'Linux Network & API' },
    shortName: { zh: '网络与接口', en: 'Network & API' },
    description: {
      zh: 'HTTP 耗时分解、接口调试、抓包分析、DNS 解析、路由丢包与 TLS 证书',
      en: 'HTTP timing breakdown, API testing, tcpdump capture, DNS, MTR packet loss, and TLS certs',
    },
    icon: 'Globe',
  },
  {
    id: 'linux-process',
    name: { zh: 'Linux 进程与端口', en: 'Linux Process & Ports' },
    shortName: { zh: '进程与端口', en: 'Process & Ports' },
    description: {
      zh: '端口占用定位、CPU/内存 Top 进程、优雅停止、Systemd 服务与文件句柄',
      en: 'Port conflict lookup, top CPU/memory processes, graceful kill, systemd, and ulimits',
    },
    icon: 'Cpu',
  },
];

export const PLAYBOOKS: PlaybookMeta[] = [
  {
    id: 'disk-full',
    name: { zh: '磁盘空间告警', en: 'Disk Full Triage' },
    description: {
      zh: '快速定位大目录、大文件、已删除仍占空间的日志句柄和 Docker 占用',
      en: 'Locate large directories, unlinked open files, and Docker storage usage',
    },
  },
  {
    id: 'port-conflict',
    name: { zh: '端口占用 / 启动失败', en: 'Port Conflict' },
    description: {
      zh: '查找占用端口的 PID、可执行路径及优雅释放端口',
      en: 'Identify process holding a port and stop it safely',
    },
  },
  {
    id: 'api-timeout',
    name: { zh: '接口超时 / 502 排查', en: 'API Timeout / 502' },
    description: {
      zh: '分段测量 DNS/TCP/TLS/TTFB 耗时、抓包、查证书与日志错误',
      en: 'Measure HTTP latency stages, test connectivity, check TLS and error logs',
    },
  },
  {
    id: 'oom-memory',
    name: { zh: '内存飙升 / OOM', en: 'OOM & Memory Spike' },
    description: {
      zh: '排查 Linux/Docker/K8s OOM Killer 记录、Top 内存进程与 Redis 大 Key',
      en: 'Check kernel OOM kills, top memory processes, container OOM status, and Redis memory',
    },
  },
  {
    id: 'k8s-crash',
    name: { zh: 'K8s Pod 崩溃重启', en: 'K8s CrashLoopBackOff' },
    description: {
      zh: '查看崩溃前日志、Pod Events、资源水位与快速回滚',
      en: 'Inspect previous logs, cluster events, pod metrics, and rollout undo',
    },
  },
  {
    id: 'db-slow',
    name: { zh: '数据库 / MQ 慢与堆积', en: 'DB Slow & MQ Lag' },
    description: {
      zh: '定位 MySQL 活跃锁与慢 SQL、Redis 慢日志与 Kafka/RabbitMQ 消费堆积',
      en: 'Inspect MySQL locks/slow SQL, Redis slowlog, and Kafka/RabbitMQ consumer lag',
    },
  },
  {
    id: 'git-rescue',
    name: { zh: 'Git 救火与回滚', en: 'Git Rescue' },
    description: {
      zh: '找回误删提交、撤销最近 Commit、精准回退或二分定位引入 Bug 的提交',
      en: 'Recover lost commits with reflog, undo commits safely, and hunt bugs with bisect',
    },
  },
];
