import type { CommandEntry } from '../types';

export const COMMANDS_K8S_DOCKER: CommandEntry[] = [
  // ==================== KUBERNETES ====================
  {
    id: 'k8s-abnormal-pods',
    category: 'k8s-kibana',
    subTool: 'Kubernetes',
    roles: ['devops', 'backend', 'qa'],
    safety: 'safe',
    title: {
      zh: '一键筛出集群中所有非正常状态的 Pod',
      en: 'Find All Unhealthy / Non-Running Pods Across Cluster',
    },
    summary: {
      zh: '过滤掉正常的 Running 和 Completed，瞬间聚焦 CrashLoopBackOff、OOMKilled、Pending 或 ImagePullBackOff。',
      en: 'Filter out healthy Running/Completed pods to highlight CrashLoopBackOff, Pending, or Error pods.',
    },
    template: 'kubectl get pods -A --field-selector=status.phase!=Running,status.phase!=Succeeded',
    flags: [
      { flag: '-A', desc: { zh: '跨全部 Namespace 查询（--all-namespaces）', en: 'Query across all namespaces' } },
      { flag: '--field-selector', desc: { zh: '由 API Server 端过滤掉正常运行和已完成的 Pod', en: 'Server-side filter excluding healthy Running and Succeeded pods' } },
    ],
    scenario: {
      zh: '收到集群告警或大面积发布后，第一时间盘点异常 Pod；也可加 -n <ns> 仅查单一命名空间。',
      en: 'Quick cluster-wide health sweep after deployments or alerts.',
    },
    tags: ['k8s', 'kubectl', 'pod', 'crashloop', '异常pod', '集群排查'],
    playbooks: ['k8s-crash'],
  },
  {
    id: 'k8s-pod-logs-previous',
    category: 'k8s-kibana',
    subTool: 'Kubernetes',
    roles: ['devops', 'backend', 'qa'],
    safety: 'safe',
    title: {
      zh: '查看 Pod 上一次崩溃重启前的遗言日志',
      en: 'View Previous Crashed Container Logs (--previous)',
    },
    summary: {
      zh: '排查 CrashLoopBackOff 必备：拉取容器崩溃重启前最后 N 行带时间戳日志。',
      en: 'Inspect the last N timestamped log lines from the terminated container instance prior to restart.',
    },
    template: 'kubectl logs -n {{NAMESPACE}} {{POD_NAME}} --previous --tail={{LINES}} --timestamps',
    params: [
      { key: 'NAMESPACE', label: { zh: '命名空间', en: 'Namespace' }, defaultValue: 'default' },
      { key: 'POD_NAME', label: { zh: 'Pod 名称', en: 'Pod Name' }, defaultValue: 'api-server-7d9f8c' },
      { key: 'LINES', label: { zh: '尾部行数', en: 'Tail Lines' }, defaultValue: '200' },
    ],
    flags: [
      { flag: '--previous', desc: { zh: '读取已崩溃的上一个容器实例日志（简写 -p）', en: 'Fetch logs from the previous crashed container instance' } },
      { flag: '--tail=200', desc: { zh: '仅拉取最后 200 行，避免海量日志刷爆终端', en: 'Limit output to last 200 lines' } },
      { flag: '--timestamps', desc: { zh: '每行前置精确 ISO 时间戳，方便对齐监控告警时间', en: 'Prefix every line with RFC3339 timestamp' } },
    ],
    scenario: {
      zh: 'Pod 反复重启（RESTARTS 递增）时定位启动报错或致命异常；实时看当前日志请去掉 --previous 改为 -f。',
      en: 'Diagnose CrashLoopBackOff root cause; swap --previous for -f to stream live logs.',
    },
    tags: ['k8s', 'kubectl', 'logs', 'previous', 'crashloop', '重启日志'],
    playbooks: ['k8s-crash'],
  },
  {
    id: 'k8s-events-sorted',
    category: 'k8s-kibana',
    subTool: 'Kubernetes',
    roles: ['devops', 'backend'],
    safety: 'safe',
    title: {
      zh: '按时间顺序查看命名空间异常事件（Events）',
      en: 'List Warning Kubernetes Events Sorted by Time',
    },
    summary: {
      zh: '排查调度失败、拉镜像失败、探针失败（Unhealthy）及 OOMKilled 的最直接线索。',
      en: 'Surface scheduling failures, probe timeouts, ImagePullBackOff, and evictions ordered chronologically.',
    },
    template: `kubectl get events -n {{NAMESPACE}} --field-selector type=Warning --sort-by='.lastTimestamp'`,
    params: [
      { key: 'NAMESPACE', label: { zh: '命名空间', en: 'Namespace' }, defaultValue: 'default' },
    ],
    flags: [
      { flag: '--field-selector type=Warning', desc: { zh: '只显示 Warning 级别异常事件，过滤正常信息', en: 'Filter to Warning events only' } },
      { flag: "--sort-by='.lastTimestamp'", desc: { zh: '按最新发生时间排序，最新故障就在最底部', en: 'Sort chronologically so newest incidents appear at the bottom' } },
    ],
    scenario: {
      zh: 'Pod 长时间 Pending、探针杀进程或节点驱逐时，比翻全部 describe 输出更聚焦。',
      en: 'Faster and cleaner than scanning full kubectl describe output across multiple pods.',
    },
    tags: ['k8s', 'kubectl', 'events', 'warning', '调度失败', '探针'],
    playbooks: ['k8s-crash'],
  },
  {
    id: 'k8s-top-pods',
    category: 'k8s-kibana',
    subTool: 'Kubernetes',
    roles: ['devops', 'backend'],
    safety: 'safe',
    title: {
      zh: '按内存/CPU 占用实时排序查看 Pod 资源水位',
      en: 'Top Resource-Consuming Pods Sorted by Memory',
    },
    summary: {
      zh: '实时查看命名空间内各 Pod 的 CPU 和内存消耗，提前发现即将触发 OOMKilled 的服务。',
      en: 'Display live CPU and memory metrics per pod sorted by memory consumption.',
    },
    template: 'kubectl top pod -n {{NAMESPACE}} --sort-by={{METRIC}}',
    params: [
      { key: 'NAMESPACE', label: { zh: '命名空间', en: 'Namespace' }, defaultValue: 'default' },
      { key: 'METRIC', label: { zh: '排序指标(memory/cpu)', en: 'Sort By (memory/cpu)' }, defaultValue: 'memory' },
    ],
    flags: [
      { flag: 'top pod', desc: { zh: '从 metrics-server 获取实时 CPU/内存用量', en: 'Query live CPU/Memory metrics from metrics-server' } },
      { flag: '--sort-by', desc: { zh: '支持 memory 或 cpu 降序排列', en: 'Sort descending by memory or cpu' } },
    ],
    scenario: {
      zh: '服务响应变慢或怀疑内存泄漏时，结合 --containers 可精确看到 Pod 内每个容器的资源占用。',
      en: 'Spot memory leaks or CPU throttling; add --containers for per-container breakdown.',
    },
    tags: ['k8s', 'kubectl', 'top', 'memory', 'cpu', 'oom', '资源监控'],
    playbooks: ['oom-memory', 'k8s-crash'],
  },
  {
    id: 'k8s-port-forward',
    category: 'k8s-kibana',
    subTool: 'Kubernetes',
    roles: ['frontend', 'backend', 'qa', 'devops'],
    safety: 'safe',
    title: {
      zh: '安全将集群内 Service/Pod 端口转发到本机调试',
      en: 'Port-Forward a Cluster Service to Localhost',
    },
    summary: {
      zh: '无需暴露公网 Ingress，直接把 K8s 内部服务映射到本机 127.0.0.1 联调接口或抓包。',
      en: 'Tunnel a private in-cluster service directly to 127.0.0.1 without exposing public ingress.',
    },
    template: 'kubectl port-forward -n {{NAMESPACE}} svc/{{SERVICE_NAME}} {{LOCAL_PORT}}:{{REMOTE_PORT}}',
    params: [
      { key: 'NAMESPACE', label: { zh: '命名空间', en: 'Namespace' }, defaultValue: 'staging' },
      { key: 'SERVICE_NAME', label: { zh: 'Service 名', en: 'Service Name' }, defaultValue: 'order-api' },
      { key: 'LOCAL_PORT', label: { zh: '本地端口', en: 'Local Port' }, defaultValue: '18080' },
      { key: 'REMOTE_PORT', label: { zh: '服务端口', en: 'Service Port' }, defaultValue: '8080' },
    ],
    flags: [
      { flag: 'svc/<name>', desc: { zh: '转发到 Service（也支持 pod/<name> 精确命中单实例）', en: 'Target a Service (or pod/<name> for a specific pod)' } },
      { flag: 'LOCAL:REMOTE', desc: { zh: '默认仅绑定 127.0.0.1，安全隔离本机访问', en: 'Binds to 127.0.0.1 by default for safe local debugging' } },
    ],
    scenario: {
      zh: '前端/测试本地联调集群内部微服务，或后端本地用数据库客户端直连内网 DB/Redis。',
      en: 'Debug internal microservices or connect local GUI tools to private cluster services.',
    },
    tags: ['k8s', 'kubectl', 'port-forward', '端口转发', '本地联调'],
  },
  {
    id: 'k8s-rollout-undo',
    category: 'k8s-kibana',
    subTool: 'Kubernetes',
    roles: ['devops', 'backend'],
    safety: 'caution',
    title: {
      zh: '查看 Deployment 发布历史并一键回滚上一版本',
      en: 'Check Rollout History & Roll Back Deployment',
    },
    summary: {
      zh: '发布新版本出现严重故障时，迅速将 Deployment 回滚到上一个稳定 Revision。',
      en: 'Immediately roll back a faulty Deployment to the previous stable revision.',
    },
    template: 'kubectl rollout undo deployment/{{DEPLOY_NAME}} -n {{NAMESPACE}}',
    params: [
      { key: 'DEPLOY_NAME', label: { zh: 'Deployment 名', en: 'Deployment' }, defaultValue: 'api-server' },
      { key: 'NAMESPACE', label: { zh: '命名空间', en: 'Namespace' }, defaultValue: 'production' },
    ],
    flags: [
      { flag: 'rollout undo', desc: { zh: '回退到上一个版本（也可附加 --to-revision=N 指定历史版本）', en: 'Revert to previous revision (or pass --to-revision=N)' } },
    ],
    scenario: {
      zh: '线上发版后错误率暴涨时的黄金止血命令；执行前可先用 kubectl rollout history deployment/<name> -n <ns> 核对版本。',
      en: 'Fastest rollback during a bad release; inspect revisions first with kubectl rollout history.',
    },
    safetyNote: {
      zh: '会立即触发生产滚动回退！若使用 ArgoCD/Flux GitOps 管理，回滚后需同步回退 Git 仓库避免被自动覆盖。',
      en: 'Triggers an immediate rollout! If managed by ArgoCD/Flux GitOps, revert Git too so sync does not re-apply the broken version.',
    },
    tags: ['k8s', 'kubectl', 'rollout', 'undo', 'rollback', '回滚'],
    playbooks: ['k8s-crash'],
  },

  // ==================== KIBANA / ELASTICSEARCH ====================
  {
    id: 'kibana-kql-5xx-slow',
    category: 'k8s-kibana',
    subTool: 'Kibana KQL',
    roles: ['frontend', 'backend', 'qa', 'devops'],
    safety: 'safe',
    title: {
      zh: 'Kibana KQL 精准检索某服务的 5xx 报错或慢接口（排除健康检查）',
      en: 'Kibana KQL: Filter Service 5xx Errors or Slow Requests',
    },
    summary: {
      zh: '直接复制到 Kibana Discover 搜索栏使用，排除心跳日志并聚焦异常状态码或高延迟请求。',
      en: 'Paste into Kibana Discover to find 5xx errors or slow requests while excluding noisy health checks.',
    },
    template: `service.name: "{{SERVICE}}" and (http.response.status_code >= 500 or event.duration >= {{DURATION_MS}}) and not url.path: "/health*"`,
    params: [
      { key: 'SERVICE', label: { zh: '服务名', en: 'Service Name' }, defaultValue: 'order-service' },
      { key: 'DURATION_MS', label: { zh: '耗时阈值', en: 'Duration Threshold' }, defaultValue: '2000' },
    ],
    flags: [
      { flag: 'and / or / not', desc: { zh: 'KQL 布尔逻辑运算符（大小写不敏感，建议用括号明确优先级）', en: 'Boolean operators (use parentheses to group precedence clearly)' } },
      { flag: '"/health*"', desc: { zh: '通配符排除健康检查/探针噪音日志', en: 'Wildcard exclusion for noisy health-check endpoints' } },
    ],
    scenario: {
      zh: '线上报警接口错误率上升或 P99 延迟升高时，在 Kibana Discover 中快速过滤有效故障日志（字段名可按团队日志规范替换如 level: "ERROR"）。',
      en: 'Rapidly filter actionable error/latency logs in Kibana Discover (adapt field names to your ECS/custom schema).',
    },
    tags: ['kibana', 'kql', 'elk', '5xx', '慢接口', '日志检索'],
    playbooks: ['api-timeout'],
  },
  {
    id: 'kibana-kql-traceid',
    category: 'k8s-kibana',
    subTool: 'Kibana KQL',
    roles: ['frontend', 'backend', 'qa'],
    safety: 'safe',
    title: {
      zh: 'Kibana KQL 按 TraceID / 关键词短语精确串联全链路日志',
      en: 'Kibana KQL: Trace Request by TraceID or Exact Error Phrase',
    },
    summary: {
      zh: '使用双引号精确短语匹配，按 trace_id 或报错堆栈还原单次请求的完整上下游日志。',
      en: 'Use quoted phrase matching to follow a single request across microservices by trace ID.',
    },
    template: `trace.id: "{{TRACE_ID}}" or message: "{{ERROR_PHRASE}}"`,
    params: [
      { key: 'TRACE_ID', label: { zh: 'Trace ID', en: 'Trace ID' }, defaultValue: '9f8e7d6c5b4a' },
      { key: 'ERROR_PHRASE', label: { zh: '精确报错短语', en: 'Error Phrase' }, defaultValue: 'Connection refused' },
    ],
    flags: [
      { flag: '"exact phrase"', desc: { zh: '双引号强制按顺序匹配完整短语，避免分词把单词拆散命中大量无关日志', en: 'Double quotes match exact word sequence instead of tokenized loose matches' } },
      { flag: 'exists: field:*', desc: { zh: '小技巧：查包含某字段的所有日志可写 error.stack_trace: *', en: 'Tip: check field existence using field_name: *' } },
    ],
    scenario: {
      zh: '前端/测试从响应头拿到 X-Trace-Id 后，跨微服务串联排查报错上下文。',
      en: 'Correlate frontend X-Trace-Id headers across distributed backend services.',
    },
    tags: ['kibana', 'kql', 'traceid', '全链路', '日志追踪'],
    playbooks: ['api-timeout'],
  },
  {
    id: 'es-cluster-health-indices',
    category: 'k8s-kibana',
    subTool: 'Elasticsearch',
    roles: ['devops', 'backend'],
    safety: 'safe',
    title: {
      zh: '排查 Elasticsearch 集群健康状态与最大索引体积',
      en: 'Check Elasticsearch Cluster Health & Largest Indices',
    },
    summary: {
      zh: '检查集群是否 Green/Yellow/Red，并按存储大小倒序查看 Top 20 索引，定位日志打爆磁盘的源头。',
      en: 'Verify ES cluster status and list top 20 indices by disk usage to catch runaway log indices.',
    },
    template: 'curl -s "{{ES_URL}}/_cluster/health?pretty" && curl -s "{{ES_URL}}/_cat/indices?v&s=store.size:desc" | head -n 21',
    params: [
      { key: 'ES_URL', label: { zh: 'ES 地址', en: 'ES Endpoint' }, defaultValue: 'http://127.0.0.1:9200' },
    ],
    flags: [
      { flag: '_cluster/health?pretty', desc: { zh: '查看集群状态、未分配分片（unassigned_shards）与节点数', en: 'Inspect status (green/yellow/red) and unassigned shards' } },
      { flag: '_cat/indices?v&s=store.size:desc', desc: { zh: '带表头按磁盘占用降序列出索引；若需认证可加 -u user:pass', en: 'Verbose table sorted descending by store size (add -u user:pass if authenticated)' } },
    ],
    scenario: {
      zh: 'Kibana 查不到新日志、写入变慢或 ES 节点磁盘触发只读水位（flood stage）时排查；查分片为何未分配用 _cluster/allocation/explain。',
      en: 'Troubleshoot missing Kibana logs, red/yellow clusters, or disk watermark read-only blocks.',
    },
    tags: ['elasticsearch', 'es', 'kibana', 'indices', 'shard', '索引大小'],
    playbooks: ['disk-full'],
  },

  // ==================== DOCKER ====================
  {
    id: 'docker-ps-format',
    category: 'docker',
    subTool: 'Docker',
    roles: ['frontend', 'backend', 'qa', 'devops'],
    safety: 'safe',
    title: {
      zh: '清爽格式化查看运行中与异常退出容器状态',
      en: 'Clean Formatted Container Status & Ports Table',
    },
    summary: {
      zh: '以自定义列对齐展示容器名、镜像、状态和端口映射，避免默认 docker ps 折行难读。',
      en: 'Print container names, images, status, and ports in a clean readable table without line wrapping.',
    },
    template: `docker ps -a --format "table {{.Names}}\\t{{.Status}}\\t{{.Ports}}\\t{{.Image}}"`,
    flags: [
      { flag: '-a', desc: { zh: '包含已退出（Exited）和重启中（Restarting）的容器', en: 'Include exited and restarting containers' } },
      { flag: '--format "table ..."', desc: { zh: '使用 Go 模板精简展示最关心的字段', en: 'Go template table focusing on key operational columns' } },
    ],
    scenario: {
      zh: '登录宿主机后一眼看清哪些容器在线、哪些刚异常退出以及映射了哪些宿主机端口。',
      en: 'Quickly audit running vs crashed containers and published ports on a host.',
    },
    tags: ['docker', 'ps', 'containers', '容器状态', '端口映射'],
  },
  {
    id: 'docker-logs-since',
    category: 'docker',
    subTool: 'Docker',
    roles: ['frontend', 'backend', 'qa', 'devops'],
    safety: 'safe',
    title: {
      zh: '按时间窗口实时追踪 Docker 容器日志',
      en: 'Stream Docker Container Logs with Time Window',
    },
    summary: {
      zh: '仅查看最近 N 分钟和最后 N 行带时间戳日志并持续跟随，避免从头拉取 GB 级历史日志。',
      en: 'Follow live container logs scoped to a recent time window and tail limit with timestamps.',
    },
    template: 'docker logs -f --tail {{LINES}} --since {{SINCE}} -t {{CONTAINER}}',
    params: [
      { key: 'LINES', label: { zh: '尾部行数', en: 'Tail Lines' }, defaultValue: '200' },
      { key: 'SINCE', label: { zh: '时间窗口', en: 'Since' }, defaultValue: '15m' },
      { key: 'CONTAINER', label: { zh: '容器名/ID', en: 'Container' }, defaultValue: 'api-server' },
    ],
    flags: [
      { flag: '-f', desc: { zh: '持续追踪实时新日志（Ctrl+C 退出不影响容器）', en: 'Follow live log output (Ctrl+C detaches safely)' } },
      { flag: '--tail', desc: { zh: '限制初始输出行数，防止历史日志刷屏卡死 SSH', en: 'Limit initial backlog lines' } },
      { flag: '--since 15m', desc: { zh: '支持相对时间（10m/2h）或 ISO 时间戳', en: 'Filter by relative duration (10m/2h) or ISO timestamp' } },
      { flag: '-t', desc: { zh: '显示每条日志的精确时间戳', en: 'Show timestamps' } },
    ],
    scenario: {
      zh: '线上或测试容器报错时快速查看近期日志并配合 | grep -i error 过滤。',
      en: 'Inspect recent container errors cleanly without flooding your terminal.',
    },
    tags: ['docker', 'logs', 'tail', 'since', '容器日志'],
    playbooks: ['api-timeout'],
  },
  {
    id: 'docker-inspect-oom',
    category: 'docker',
    subTool: 'Docker',
    roles: ['backend', 'devops'],
    safety: 'safe',
    title: {
      zh: '检查容器是否因 OOMKilled 退出及重启次数',
      en: 'Check Container OOMKilled Flag, Exit Code & Restarts',
    },
    summary: {
      zh: '直接提取容器的 OOMKilled 标志、退出码（137 常见为 OOM）与最后结束时间。',
      en: 'Extract OOMKilled status, exit code (137 = SIGKILL/OOM), restart count, and finish timestamp.',
    },
    template: `docker inspect -f 'Status={{.State.Status}} OOMKilled={{.State.OOMKilled}} ExitCode={{.State.ExitCode}} Restarts={{.RestartCount}} FinishedAt={{.State.FinishedAt}}' {{CONTAINER}}`,
    params: [
      { key: 'CONTAINER', label: { zh: '容器名/ID', en: 'Container' }, defaultValue: 'api-server' },
    ],
    flags: [
      { flag: '-f', desc: { zh: '精准格式化输出容器状态字段，无需翻阅数百行 JSON', en: 'Extract exact state fields instead of reading hundreds of JSON lines' } },
      { flag: 'OOMKilled / ExitCode', desc: { zh: 'OOMKilled=true 或 ExitCode=137 通常说明容器超出内存限制被内核查杀', en: 'OOMKilled=true or ExitCode=137 confirms memory limit kill' } },
    ],
    scenario: {
      zh: '容器无故重启但应用日志里没有任何报错堆栈时，90% 是内存 OOM 被杀。',
      en: 'First check when a container silently restarts without application stack traces.',
    },
    tags: ['docker', 'inspect', 'oom', 'exitcode', '137', '重启排查'],
    playbooks: ['oom-memory'],
  },
  {
    id: 'docker-stats-snapshot',
    category: 'docker',
    subTool: 'Docker',
    roles: ['devops', 'backend', 'qa'],
    safety: 'safe',
    title: {
      zh: '一次性快照查看所有容器 CPU/内存/网络/IO',
      en: 'One-Shot Snapshot of Container CPU, Memory & I/O',
    },
    summary: {
      zh: '以非刷屏快照模式列出全部容器资源占用，方便复制粘贴到工单或告警群。',
      en: 'Capture a clean, static snapshot of CPU, memory, network, and block I/O across all containers.',
    },
    template: `docker stats --no-stream --format "table {{.Name}}\\t{{.CPUPerc}}\\t{{.MemUsage}}\\t{{.MemPerc}}\\t{{.NetIO}}"`,
    flags: [
      { flag: '--no-stream', desc: { zh: '采集一次立即退出，不会持续清屏，适合记录快照或管道排序', en: 'Print one snapshot and exit instead of continuous refresh' } },
    ],
    scenario: {
      zh: '宿主机负载升高时快速识别是哪个容器吃满了 CPU 或内存。',
      en: 'Quickly identify which container is consuming host CPU or memory.',
    },
    tags: ['docker', 'stats', 'cpu', 'memory', '容器监控'],
    playbooks: ['oom-memory'],
  },
  {
    id: 'docker-exec-shell',
    category: 'docker',
    subTool: 'Docker',
    roles: ['backend', 'devops', 'qa'],
    safety: 'safe',
    title: {
      zh: '进入容器交互式终端（自动兼容 bash / sh）',
      en: 'Open Interactive Shell Inside Container (bash/sh Fallback)',
    },
    summary: {
      zh: '优先启动 bash，若 Alpine 等精简镜像无 bash 则自动回退到 sh，一条命令通吃。',
      en: 'Enter a running container using bash if present, automatically falling back to sh on Alpine images.',
    },
    template: 'docker exec -it {{CONTAINER}} sh -c "command -v bash >/dev/null && exec bash || exec sh"',
    params: [
      { key: 'CONTAINER', label: { zh: '容器名/ID', en: 'Container' }, defaultValue: 'api-server' },
    ],
    flags: [
      { flag: '-it', desc: { zh: '分配伪终端并保持标准输入打开', en: 'Allocate interactive pseudo-TTY' } },
      { flag: 'command -v bash ...', desc: { zh: '无需猜镜像是 Ubuntu 还是 Alpine，自动选择最佳 Shell', en: 'Automatically picks bash when available, else sh' } },
    ],
    scenario: {
      zh: '进入容器检查配置文件、环境变量、DNS 解析或挂载卷内容。',
      en: 'Inspect container config files, env vars, mounts, or network connectivity.',
    },
    tags: ['docker', 'exec', 'shell', 'bash', 'alpine', '进容器'],
  },
  {
    id: 'docker-system-df-prune',
    category: 'docker',
    subTool: 'Docker',
    roles: ['devops', 'backend'],
    safety: 'safe',
    title: {
      zh: '查看 Docker 镜像/容器/数据卷与构建缓存磁盘占用',
      en: 'Inspect Docker Disk Usage Breakdown (Images, Volumes, Cache)',
    },
    summary: {
      zh: '只读统计 Docker 各类资源占用的磁盘空间与可回收大小，清理前心中有数。',
      en: 'Read-only breakdown of disk space consumed and reclaimable across images, containers, volumes, and build cache.',
    },
    template: 'docker system df -v',
    flags: [
      { flag: 'system df', desc: { zh: '统计镜像、容器、本地卷和构建缓存的磁盘使用量与可回收比例', en: 'Summarize space used and reclaimable by Docker' } },
      { flag: '-v', desc: { zh: '展开详细清单，定位体积最大的镜像和悬空卷', en: 'Verbose per-item listing' } },
    ],
    scenario: {
      zh: '服务器 /var/lib/docker 磁盘满告警时先查看占用明细；确认后再执行 docker image prune -f 或 docker builder prune -f（切勿随意加 --volumes 以防删库）。',
      en: 'Audit /var/lib/docker before pruning; prefer docker image prune -f / docker builder prune -f and avoid --volumes unless intentional.',
    },
    tags: ['docker', 'df', 'disk', 'prune', '磁盘满', '构建缓存'],
    playbooks: ['disk-full'],
  },
  {
    id: 'docker-compose-lifecycle',
    category: 'docker',
    subTool: 'Docker Compose',
    roles: ['frontend', 'backend', 'qa', 'devops'],
    safety: 'modify',
    title: {
      zh: 'Docker Compose 后台重建并启动服务（清理孤儿容器）',
      en: 'Rebuild & Start Docker Compose Stack in Detached Mode',
    },
    summary: {
      zh: '使用新版 docker compose 插件后台启动，仅重建有变更的服务并自动清理已移除的旧容器。',
      en: 'Start or update Compose services in detached mode, removing orphaned containers safely.',
    },
    template: 'docker compose -f {{COMPOSE_FILE}} up -d --remove-orphans',
    params: [
      { key: 'COMPOSE_FILE', label: { zh: 'Compose 文件', en: 'Compose File' }, defaultValue: 'docker-compose.yml' },
    ],
    flags: [
      { flag: '-f', desc: { zh: '指定 Compose 配置文件路径', en: 'Specify path to compose YAML file' } },
      { flag: 'up -d', desc: { zh: '后台守护运行并自动创建网络与容器', en: 'Create and start containers in detached mode' } },
      { flag: '--remove-orphans', desc: { zh: '移除配置文件里已删掉但残留的旧服务容器', en: 'Clean up containers for services removed from the compose file' } },
    ],
    scenario: {
      zh: '使用本站「Docker 转 Compose」生成 compose 文件后直接一键拉起服务；查看日志用 docker compose logs -f --tail 100。',
      en: 'Launch stacks generated by the Docker → Compose converter; follow logs with docker compose logs -f --tail 100.',
    },
    tags: ['docker', 'compose', 'up', '容器编排', '部署'],
  },
];
