import type { CommandEntry } from '../types';

export const COMMANDS_LINUX: CommandEntry[] = [
  // ==================== LINUX LOGS ====================
  {
    id: 'linux-grep-context',
    category: 'linux-logs',
    subTool: 'Linux Logs',
    roles: ['backend', 'qa', 'devops'],
    safety: 'safe',
    title: {
      zh: '带上下行堆栈检索日志报错（高亮 + 行号）',
      en: 'Search Logs with Surrounding Context Lines & Line Numbers',
    },
    summary: {
      zh: '用扩展正则检索错误关键词，同时打印前后 N 行异常堆栈，排查 Java/Node/Go 报错最顺手。',
      en: 'Search logs with extended regex and show surrounding context lines to capture full stack traces.',
    },
    template: `grep -n -i -E -C {{CONTEXT}} '{{PATTERN}}' {{LOG_FILE}} | tail -n 120`,
    params: [
      { key: 'CONTEXT', label: { zh: '上下文行数', en: 'Context Lines' }, defaultValue: '5' },
      { key: 'PATTERN', label: { zh: '正则关键词', en: 'Regex Pattern' }, defaultValue: 'ERROR|Exception|timeout' },
      { key: 'LOG_FILE', label: { zh: '日志路径', en: 'Log File' }, defaultValue: '/var/log/app/error.log' },
    ],
    flags: [
      { flag: '-n', desc: { zh: '显示匹配所在行号，方便后续用 sed 精准截取', en: 'Print line numbers for follow-up slicing' } },
      { flag: '-i', desc: { zh: '忽略大小写', en: 'Case-insensitive matching' } },
      { flag: '-E', desc: { zh: '启用扩展正则，支持用 | 同时匹配多个关键词', en: 'Extended regex enabling | alternation' } },
      { flag: '-C 5', desc: { zh: '同时展示匹配行前后各 5 行（-A 仅后几行，-B 仅前几行）', en: 'Print 5 lines before and after each match (-A after, -B before)' } },
      { flag: 'tail -n 120', desc: { zh: '只看最新的 120 行匹配，防止大日志文件刷屏', en: 'Cap output to latest 120 lines' } },
    ],
    scenario: {
      zh: '快速检索应用日志里的异常堆栈或某个订单号/TraceID 上下文。',
      en: 'Capture error stack traces or trace an order/request ID in server logs.',
    },
    tags: ['linux', 'grep', 'log', 'error', '堆栈', '查日志'],
    playbooks: ['api-timeout'],
  },
  {
    id: 'linux-zgrep-gz',
    category: 'linux-logs',
    subTool: 'Linux Logs',
    roles: ['backend', 'qa', 'devops'],
    safety: 'safe',
    title: {
      zh: '免解压直接检索历史 .gz 归档压缩日志',
      en: 'Search Rotated .gz Compressed Logs Without Extracting',
    },
    summary: {
      zh: '无需先 gunzip 占用磁盘空间，直接在压缩日志包里检索历史报错或请求 ID。',
      en: 'Search gzip-archived log files directly without decompressing them to disk.',
    },
    template: `zgrep -n -C {{CONTEXT}} '{{PATTERN}}' {{GZ_PATTERN}} | head -n 100`,
    params: [
      { key: 'CONTEXT', label: { zh: '上下文行数', en: 'Context' }, defaultValue: '3' },
      { key: 'PATTERN', label: { zh: '关键词', en: 'Pattern' }, defaultValue: 'order_102938' },
      { key: 'GZ_PATTERN', label: { zh: '归档路径', en: 'Archive Glob' }, defaultValue: '/var/log/app/app-2026-*.log.gz' },
    ],
    flags: [
      { flag: 'zgrep', desc: { zh: '流式解压并搜索 .gz 文件，不落盘不占额外磁盘', en: 'Stream-decompress and grep .gz files in memory' } },
      { flag: 'head -n 100', desc: { zh: '防止命中过多刷屏', en: 'Cap output lines' } },
    ],
    scenario: {
      zh: '回溯昨天或上周已经 logrotate 压缩归档的线上历史日志。',
      en: 'Investigate historical incidents in logrotated .gz archives safely.',
    },
    tags: ['linux', 'zgrep', 'gz', 'logrotate', '压缩日志', '历史日志'],
  },
  {
    id: 'linux-journalctl-service',
    category: 'linux-logs',
    subTool: 'Systemd',
    roles: ['devops', 'backend'],
    safety: 'safe',
    title: {
      zh: '按时间段查看 Systemd 服务日志（journalctl）',
      en: 'Inspect Systemd Service Logs by Time Range',
    },
    summary: {
      zh: '查看指定 systemd 服务最近 N 分钟的日志并持续追踪，排查 Nginx/Docker/自建服务启动失败。',
      en: 'Tail systemd unit logs within a specific time window to debug crashes or startup failures.',
    },
    template: 'journalctl -u {{SERVICE}} --since "{{SINCE}}" --no-pager -n {{LINES}}',
    params: [
      { key: 'SERVICE', label: { zh: '服务名', en: 'Unit Name' }, defaultValue: 'nginx' },
      { key: 'SINCE', label: { zh: '起始时间', en: 'Since' }, defaultValue: '30 min ago' },
      { key: 'LINES', label: { zh: '行数', en: 'Lines' }, defaultValue: '100' },
    ],
    flags: [
      { flag: '-u', desc: { zh: '指定 systemd unit 服务名（如 nginx、docker、sshd）', en: 'Filter by systemd unit name' } },
      { flag: '--since', desc: { zh: '支持 "10 min ago" 或 "2026-12-30 14:00:00"', en: 'Accepts relative ("10 min ago") or absolute timestamps' } },
      { flag: '--no-pager', desc: { zh: '直接打印输出，方便配合 grep/管道二次过滤', en: 'Disable pager for piping or quick copying' } },
    ],
    scenario: {
      zh: '服务 systemctl start 失败，或需要查看系统级守护进程近期告警（加 -p err 只看错误级别，加 -f 实时追踪）。',
      en: 'Debug failed systemd starts; add -p err for errors only or -f to follow live.',
    },
    tags: ['linux', 'journalctl', 'systemd', 'service', '服务日志'],
  },
  {
    id: 'linux-awk-nginx-top',
    category: 'linux-logs',
    subTool: 'AWK / Nginx',
    roles: ['devops', 'backend', 'qa'],
    safety: 'safe',
    title: {
      zh: '用 AWK 一键统计 Nginx 访问日志状态码与高频 IP',
      en: 'Aggregate Top Client IPs & Status Codes from Nginx Logs',
    },
    summary: {
      zh: '直接分析 Nginx access.log，统计请求量最高的 Top 15 来源 IP，快速识别爬虫或 CC 攻击。',
      en: 'Summarize top 15 client IPs from Nginx access logs to spot scrapers, loops, or traffic spikes.',
    },
    template: `awk '{print $1}' {{ACCESS_LOG}} | sort | uniq -c | sort -rn | head -n 15`,
    params: [
      { key: 'ACCESS_LOG', label: { zh: '访问日志路径', en: 'Access Log' }, defaultValue: '/var/log/nginx/access.log' },
    ],
    flags: [
      { flag: "awk '{print $1}'", desc: { zh: '提取第 1 列客户端 IP（若统计状态码可改 $9，URL 改 $7）', en: 'Extract column 1 client IP (use $9 for HTTP status, $7 for URL path)' } },
      { flag: 'sort | uniq -c | sort -rn', desc: { zh: '排序 → 去重计数 → 按频次数字倒序', en: 'Sort, count unique entries, and sort descending numerically' } },
    ],
    scenario: {
      zh: '流量突增、502 暴涨或接口被刷时，秒级统计异常来源 IP、状态码分布或慢 URL。',
      en: 'Instant traffic triage during spikes, bot floods, or 5xx waves.',
    },
    exampleOutput: '  14820 203.0.113.42\n   1932 198.51.100.17\n    412 192.0.2.88',
    tags: ['linux', 'awk', 'nginx', 'ip', '统计', '限流', '502'],
    playbooks: ['api-timeout'],
  },
  {
    id: 'linux-sed-time-slice',
    category: 'linux-logs',
    subTool: 'Linux Logs',
    roles: ['backend', 'qa', 'devops'],
    safety: 'safe',
    title: {
      zh: '按精确时间区间截取大日志片段导出分析',
      en: 'Extract Exact Time-Range Slice from a Large Log File',
    },
    summary: {
      zh: '利用 sed 范围匹配，只抽出故障发生前后几分钟的日志，避免在几 GB 大文件中迷失。',
      en: 'Slice a multi-gigabyte log between two timestamp markers without loading the entire file.',
    },
    template: `sed -n '/{{START_TIME}}/,/{{END_TIME}}/p' {{LOG_FILE}} | head -n 500`,
    params: [
      { key: 'START_TIME', label: { zh: '开始时间前缀', en: 'Start Timestamp' }, defaultValue: '2026-12-30 14:00' },
      { key: 'END_TIME', label: { zh: '结束时间前缀', en: 'End Timestamp' }, defaultValue: '2026-12-30 14:05' },
      { key: 'LOG_FILE', label: { zh: '日志文件', en: 'Log File' }, defaultValue: '/var/log/app/app.log' },
    ],
    flags: [
      { flag: '-n', desc: { zh: '静默模式，只打印显式匹配到的行', en: 'Suppress default output; print only matched range' } },
      { flag: '/start/,/end/p', desc: { zh: '从首次出现开始时间起，一直打印到结束时间行', en: 'Print lines from first start match through end match' } },
    ],
    scenario: {
      zh: '故障发生在 14:00~14:05，需要把这段日志精准提取出来发给研发或导入本地分析。',
      en: 'Isolate logs from an exact incident window to share with developers.',
    },
    tags: ['linux', 'sed', 'time', 'slice', '截取日志', '时间段'],
  },

  // ==================== LINUX MONITOR & DISK ====================
  {
    id: 'linux-disk-hogs',
    category: 'linux-monitor',
    subTool: 'Disk',
    roles: ['devops', 'backend'],
    safety: 'safe',
    title: {
      zh: '逐级排查吃满磁盘的 Top 20 大目录/大文件',
      en: 'Find Top 20 Largest Directories & Files on Disk',
    },
    summary: {
      zh: '限定当前文件系统（不跨挂载点）统计一级子目录大小并倒序排列，几秒锁定磁盘杀手。',
      en: 'Summarize directory sizes within one filesystem sorted largest-first to pinpoint disk hogs.',
    },
    template: 'du -h -x --max-depth=1 {{TARGET_DIR}} 2>/dev/null | sort -hr | head -n 20',
    params: [
      { key: 'TARGET_DIR', label: { zh: '排查目录', en: 'Target Directory' }, defaultValue: '/var' },
    ],
    flags: [
      { flag: '-h', desc: { zh: '以人类可读单位（K/M/G）显示大小', en: 'Human-readable sizes (K/M/G)' } },
      { flag: '-x', desc: { zh: '不跨越其他挂载点（避免误统计 /proc 或 NFS）', en: 'Stay on one filesystem (skip mounted volumes/proc)' } },
      { flag: '--max-depth=1', desc: { zh: '仅统计当前目录下一级子目录，清晰高效', en: 'Limit recursion depth to 1 level' } },
      { flag: 'sort -hr', desc: { zh: '按人类可读数值倒序排列（GB 排在 MB 前）', en: 'Sort human-readable sizes descending' } },
    ],
    scenario: {
      zh: '先执行 df -hT 确认满盘分区，再用此命令一层层钻取定位超大日志或转储文件。',
      en: 'Run df -hT first to find the full mount, then drill down directory by directory.',
    },
    tags: ['linux', 'du', 'df', 'disk', '磁盘满', '空间不足'],
    playbooks: ['disk-full'],
  },
  {
    id: 'linux-deleted-open-files',
    category: 'linux-monitor',
    subTool: 'Disk / LSOF',
    roles: ['devops', 'backend'],
    safety: 'safe',
    title: {
      zh: '排查“rm 删了大日志但 df 空间仍未释放”的幽灵文件',
      en: 'Find Deleted Open Files Still Consuming Disk Space',
    },
    summary: {
      zh: '找出已被 rm 删除但仍被运行中进程占着文件句柄的巨型日志，解决 df 与 du 对不上的经典谜题。',
      en: 'Locate unlinked files still held open by running processes (explains df vs du mismatch).',
    },
    template: 'lsof +L1 | sort -k7 -rn | head -n 20',
    flags: [
      { flag: '+L1', desc: { zh: '列出硬链接数小于 1（即已被删除但句柄未关闭）的打开文件', en: 'List open files with link count < 1 (deleted while open)' } },
      { flag: 'sort -k7 -rn', desc: { zh: '按文件字节大小倒序排列，最大的幽灵文件排最前', en: 'Sort descending by file size in bytes' } },
    ],
    scenario: {
      zh: 'df -h 显示 100% 但 du -sh 远小于磁盘容量时必查！后续需 reload/重启对应进程，或以后清理正在写的日志改用 truncate -s 0 app.log。',
      en: 'When df shows 100% full but du disagrees; reload the owning service or use truncate -s 0 next time instead of rm.',
    },
    tags: ['linux', 'lsof', 'deleted', 'disk', 'df', '磁盘未释放', '句柄'],
    playbooks: ['disk-full'],
  },
  {
    id: 'linux-dmesg-oom',
    category: 'linux-monitor',
    subTool: 'Kernel / OOM',
    roles: ['devops', 'backend'],
    safety: 'safe',
    title: {
      zh: '排查 Linux 内核是否触发 OOM Killer 强杀进程',
      en: 'Check Kernel Logs for OOM Killer Events',
    },
    summary: {
      zh: '带可读时间戳检索内核环形缓冲区，确认服务突然消失是不是被内核 OOM 杀掉。',
      en: 'Search human-timestamped kernel ring buffer for Out-Of-Memory process terminations.',
    },
    template: `dmesg -T | grep -iE 'out of memory|oom-killer|killed process' | tail -n 30`,
    flags: [
      { flag: '-T', desc: { zh: '把内核启动秒数转换为可读的本地日期时间', en: 'Print human-readable timestamps' } },
      { flag: 'grep -iE', desc: { zh: '精准匹配 OOM Killer 查杀日志与被杀进程名/PID', en: 'Match OOM killer triggers and terminated PIDs' } },
    ],
    scenario: {
      zh: 'Java/Node/Python 进程莫名其妙消失、应用日志里完全没有关闭记录时，第一时间核查内核 OOM 日志。',
      en: 'Run immediately when a server process vanishes silently without shutdown logs.',
    },
    tags: ['linux', 'dmesg', 'oom', 'kernel', 'killed', '内存溢出', '进程消失'],
    playbooks: ['oom-memory'],
  },
  {
    id: 'linux-vmstat-iostat',
    category: 'linux-monitor',
    subTool: 'System Monitor',
    roles: ['devops', 'backend'],
    safety: 'safe',
    title: {
      zh: '5 秒系统全局体检（CPU / 内存 / Swap / IO 等待）',
      en: '5-Second System Health Snapshot (CPU, Memory, Swap, IO)',
    },
    summary: {
      zh: '快速判断服务器卡顿到底是 CPU 算力满（us/sy）、磁盘 I/O 阻塞（wa）还是内存 Swap 抖动（si/so）。',
      en: 'Distinguish CPU saturation (us/sy), disk I/O bottleneck (wa), and memory swapping (si/so) in seconds.',
    },
    template: 'free -h && uptime && vmstat 1 5',
    flags: [
      { flag: 'free -h', desc: { zh: '重点看 available 可用内存（包含可回收 buff/cache）而非 free', en: 'Focus on available memory (includes reclaimable cache), not raw free' } },
      { flag: 'uptime', desc: { zh: '查看 1/5/15 分钟平均负载（Load Average）', en: 'Show 1/5/15-minute load averages' } },
      { flag: 'vmstat 1 5', desc: { zh: '每秒采样 1 次共 5 次：r 队列长=CPU 满，si/so>0=内存不足换页，wa 高=磁盘瓶颈', en: 'Sample every 1s for 5 intervals: r=CPU queue, si/so=swap, wa=disk I/O wait' } },
    ],
    scenario: {
      zh: '服务器响应整体变慢时的“三板斧”首诊命令，10 秒内定位瓶颈子系统。',
      en: 'First-response diagnostic combo to identify whether CPU, RAM, or disk is the bottleneck.',
    },
    tags: ['linux', 'vmstat', 'free', 'uptime', 'load', 'cpu', 'iowait', '系统监控'],
    playbooks: ['oom-memory'],
  },

  // ==================== LINUX NETWORK & API ====================
  {
    id: 'linux-curl-timing',
    category: 'linux-network',
    subTool: 'cURL / HTTP',
    roles: ['frontend', 'backend', 'qa', 'devops'],
    safety: 'safe',
    title: {
      zh: '分段测量 HTTP 接口 DNS / TCP / TLS / TTFB / 总耗时',
      en: 'Measure HTTP Latency Breakdown (DNS, TCP, TLS, TTFB)',
    },
    summary: {
      zh: '不输出杂乱响应体，精确打印一次接口调用的每个网络阶段耗时与状态码。',
      en: 'Discard response body and print exact timing for DNS, TCP connect, TLS handshake, TTFB, and total duration.',
    },
    template: `curl -sS -o /dev/null -w "HTTP: %{http_code}\\nDNS:  %{time_namelookup}s\\nTCP:  %{time_connect}s\\nTLS:  %{time_appconnect}s\\nTTFB: %{time_starttransfer}s\\nTotal:%{time_total}s\\n" "{{URL}}"`,
    params: [
      { key: 'URL', label: { zh: '接口 URL', en: 'Target URL' }, defaultValue: 'https://api.example.com/health' },
    ],
    flags: [
      { flag: '-sS', desc: { zh: '隐藏进度条但在出错时仍显示错误信息', en: 'Silent progress bar while still showing errors' } },
      { flag: '-o /dev/null', desc: { zh: '丢弃响应体，专注输出耗时指标', en: 'Discard response payload' } },
      { flag: 'time_starttransfer (TTFB)', desc: { zh: '若 TCP/TLS 快但 TTFB 慢，说明瓶颈在后端接口处理而非网络', en: 'Fast TCP/TLS + high TTFB isolates bottleneck to backend compute/DB' } },
    ],
    scenario: {
      zh: '排查接口慢/超时时，一秒分清锅在 DNS 解析、网络握手、TLS 证书还是后端业务逻辑。',
      en: 'Instantly separate DNS, network, TLS, and backend server latency.',
    },
    exampleOutput: 'HTTP: 200\nDNS:  0.008s\nTCP:  0.024s\nTLS:  0.068s\nTTFB: 0.142s\nTotal:0.145s',
    tags: ['curl', 'http', 'ttfb', 'latency', '接口慢', '耗时', '网络排查'],
    playbooks: ['api-timeout'],
  },
  {
    id: 'linux-curl-post-json',
    category: 'linux-network',
    subTool: 'cURL / API',
    roles: ['frontend', 'backend', 'qa'],
    safety: 'modify',
    title: {
      zh: '在服务器直接调试 JSON POST 接口并查看响应头',
      en: 'Test JSON POST API Endpoint with Response Headers',
    },
    summary: {
      zh: '带超时保护发送 JSON 请求并打印 HTTP 状态码与响应头（如 X-Trace-Id），适合内网接口联调。',
      en: 'Send a timed JSON POST request and display status + response headers for quick API testing.',
    },
    template: `curl -i -sS --max-time 10 -X POST "{{URL}}" -H "Content-Type: application/json" -d '{{JSON_BODY}}'`,
    params: [
      { key: 'URL', label: { zh: '接口 URL', en: 'Endpoint URL' }, defaultValue: 'http://127.0.0.1:8080/api/v1/echo' },
      { key: 'JSON_BODY', label: { zh: 'JSON 请求体', en: 'JSON Payload' }, defaultValue: '{"ping":"ok"}' },
    ],
    flags: [
      { flag: '-i', desc: { zh: '在响应体上方打印 HTTP 响应状态码和所有 Header', en: 'Include HTTP status line and response headers' } },
      { flag: '--max-time 10', desc: { zh: '设置 10 秒超时上限，避免后端卡死导致命令无限挂起', en: 'Hard 10s timeout so requests never hang indefinitely' } },
      { flag: '-d', desc: { zh: '发送请求体内容（单引号包裹防引号转义错误）', en: 'HTTP POST body payload' } },
    ],
    scenario: {
      zh: '跳过网关或浏览器直接在宿主机验证本机服务接口是否正常响应。',
      en: 'Verify backend endpoints directly from the host bypassing CDN/gateway layers.',
    },
    tags: ['curl', 'post', 'json', 'api', '接口调试', '测试'],
  },
  {
    id: 'linux-nc-port-test',
    category: 'linux-network',
    subTool: 'Netcat',
    roles: ['backend', 'qa', 'devops'],
    safety: 'safe',
    title: {
      zh: '极速检测远程主机 TCP 端口连通性（替代 telnet）',
      en: 'Fast TCP Port Connectivity Check (Modern Telnet Alternative)',
    },
    summary: {
      zh: '带 3 秒超时检测目标 IP/域名的端口是否可达，迅速区分防火墙拦截还是服务未监听。',
      en: 'Probe a remote TCP port with a 3-second timeout to verify firewall rules and service reachability.',
    },
    template: 'nc -zv -w 3 {{HOST}} {{PORT}}',
    params: [
      { key: 'HOST', label: { zh: '目标主机', en: 'Target Host' }, defaultValue: '10.0.0.12' },
      { key: 'PORT', label: { zh: '目标端口', en: 'Port' }, defaultValue: '3306' },
    ],
    flags: [
      { flag: '-z', desc: { zh: '零 I/O 扫描模式：仅完成 TCP 三次握手测试连通，不发送业务数据', en: 'Zero-I/O mode: test TCP handshake without sending payload' } },
      { flag: '-v', desc: { zh: '输出明确的 succeeded / refused / timed out 结果', en: 'Verbose status output' } },
      { flag: '-w 3', desc: { zh: '超时 3 秒（timed out 多为安全组/防火墙丢包；refused 多为目标服务未启动）', en: '3s timeout (timeout = firewall drop; refused = nothing listening)' } },
    ],
    scenario: {
      zh: '服务连不上数据库、Redis 或下游微服务时，第一步验证网络和安全组是否放行。',
      en: 'Verify network reachability and security groups when a service cannot connect to DB/Redis/API.',
    },
    tags: ['nc', 'netcat', 'telnet', 'port', '防火墙', '连通性', '超时'],
    playbooks: ['api-timeout'],
  },
  {
    id: 'linux-ssl-cert-expiry',
    category: 'linux-network',
    subTool: 'OpenSSL',
    roles: ['frontend', 'devops', 'qa'],
    safety: 'safe',
    title: {
      zh: '检查 HTTPS 域名 SSL 证书有效期与颁发机构',
      en: 'Check HTTPS SSL/TLS Certificate Expiry & Issuer',
    },
    summary: {
      zh: '支持 SNI 虚拟主机，直接拉取线上域名当前生效的证书起止时间和域名匹配信息。',
      en: 'Inspect the live TLS certificate expiration date, issuer, and subject via SNI.',
    },
    template: 'echo | openssl s_client -servername {{DOMAIN}} -connect {{DOMAIN}}:443 2>/dev/null | openssl x509 -noout -subject -issuer -dates',
    params: [
      { key: 'DOMAIN', label: { zh: '域名', en: 'Domain' }, defaultValue: 'github.com' },
    ],
    flags: [
      { flag: '-servername', desc: { zh: '发送 TLS SNI 扩展，确保多域名 CDN/Nginx 返回正确的证书', en: 'Send TLS SNI header so multi-tenant CDN/Nginx returns the right cert' } },
      { flag: '-noout -dates', desc: { zh: '仅输出颁发对象、机构与 notBefore / notAfter 过期时间', en: 'Print only subject, issuer, and validity dates' } },
    ],
    scenario: {
      zh: '排查浏览器/客户端报证书过期、证书域名不匹配或确认刚续签的证书是否已生效。',
      en: 'Verify certificate renewal or diagnose TLS handshake / expired cert errors.',
    },
    tags: ['openssl', 'ssl', 'tls', 'https', 'cert', '证书过期'],
    playbooks: ['api-timeout'],
  },
  {
    id: 'linux-mtr-packet-loss',
    category: 'linux-network',
    subTool: 'Network',
    roles: ['devops', 'backend'],
    safety: 'safe',
    title: {
      zh: '一键路由追踪与每跳丢包/延迟诊断（MTR）',
      en: 'Traceroute + Packet Loss Report per Hop (MTR)',
    },
    summary: {
      zh: '结合 ping 与 traceroute，发 10 个探测包输出完整报告，定位跨机房/公网在哪一跳丢包。',
      en: 'Run a 10-packet non-interactive report showing latency and packet loss across every network hop.',
    },
    template: 'mtr -rwc 10 -n {{HOST}}',
    params: [
      { key: 'HOST', label: { zh: '目标域名/IP', en: 'Target Host' }, defaultValue: '8.8.8.8' },
    ],
    flags: [
      { flag: '-r -w', desc: { zh: '宽表报告模式，跑完自动退出方便复制给网络团队', en: 'Wide report mode that exits cleanly for ticket sharing' } },
      { flag: '-c 10', desc: { zh: '发送 10 轮探测包计算丢包率与平均/最差延迟', en: 'Send 10 probe cycles' } },
      { flag: '-n', desc: { zh: '不做反向 DNS 解析，大幅加快输出速度', en: 'Skip reverse DNS lookup for speed' } },
    ],
    scenario: {
      zh: '跨区域调用偶发超时或抖动时，排查中间网络链路丢包情况。',
      en: 'Diagnose intermittent cross-region packet loss or routing latency.',
    },
    tags: ['mtr', 'ping', 'traceroute', 'network', '丢包', '路由'],
    playbooks: ['api-timeout'],
  },
  {
    id: 'linux-tcpdump-capture',
    category: 'linux-network',
    subTool: 'tcpdump',
    roles: ['devops', 'backend'],
    safety: 'safe',
    title: {
      zh: '限量抓取指定端口网络包并保存供 Wireshark 分析',
      en: 'Bounded Packet Capture on Specific Port (tcpdump)',
    },
    summary: {
      zh: '使用 -c 严格限制抓包数量，抓完自动停止并写入 .pcap 文件，不产生巨型抓包文件。',
      en: 'Capture a bounded number of packets on a port to a .pcap file for Wireshark inspection.',
    },
    template: 'sudo tcpdump -i any port {{PORT}} -nn -c {{PACKET_COUNT}} -w {{PCAP_FILE}}',
    params: [
      { key: 'PORT', label: { zh: '抓取端口', en: 'Port' }, defaultValue: '8080' },
      { key: 'PACKET_COUNT', label: { zh: '最大包数', en: 'Max Packets' }, defaultValue: '500' },
      { key: 'PCAP_FILE', label: { zh: '输出文件', en: 'Output .pcap' }, defaultValue: '/tmp/capture.pcap' },
    ],
    flags: [
      { flag: '-i any', desc: { zh: '监听全部网卡（包含 lo 回环和容器网桥）', en: 'Capture across all interfaces including loopback' } },
      { flag: '-nn', desc: { zh: '不解析主机名和端口服务名，减少 CPU 开销', en: 'Disable hostname and port name resolution' } },
      { flag: '-c 500', desc: { zh: '抓满 500 个包自动停止，防止忘记关闭写满磁盘', en: 'Auto-stop after 500 packets to protect disk space' } },
      { flag: '-w', desc: { zh: '保存原始二进制数据包供 Wireshark 深入分析 RST/重传', en: 'Write raw pcap for Wireshark analysis' } },
    ],
    scenario: {
      zh: '排查诡异的 Connection reset by peer、TCP 半开连接或第三方网关丢包问题。',
      en: 'Diagnose TCP resets, retransmissions, or silent upstream drops.',
    },
    tags: ['tcpdump', 'wireshark', 'pcap', '抓包', 'reset', '网络'],
  },

  // ==================== LINUX PROCESS & PORTS ====================
  {
    id: 'linux-ss-ports',
    category: 'linux-process',
    subTool: 'Sockets / Ports',
    roles: ['frontend', 'backend', 'qa', 'devops'],
    safety: 'safe',
    title: {
      zh: '查看所有监听端口及对应进程（现代替代 netstat）',
      en: 'List All Listening TCP/UDP Ports & Owning Processes (ss)',
    },
    summary: {
      zh: '基于内核 netlink 的高速端口查询命令，清晰展示本机监听地址、端口和占用进程 PID。',
      en: 'Fast modern replacement for netstat showing listening sockets, bind addresses, and PIDs.',
    },
    template: 'ss -tulnp',
    flags: [
      { flag: '-t / -u', desc: { zh: '分别显示 TCP 和 UDP 套接字', en: 'Include TCP and UDP sockets' } },
      { flag: '-l', desc: { zh: '仅显示正在监听（LISTEN）的端口', en: 'Show listening sockets only' } },
      { flag: '-n', desc: { zh: '直接显示数字端口（如 8080 而非 http-alt）', en: 'Numeric ports/IPs without DNS resolution' } },
      { flag: '-p', desc: { zh: '显示占用该端口的进程名与 PID（查看他人进程需加 sudo）', en: 'Show owning process name and PID (prefix sudo for other users)' } },
    ],
    scenario: {
      zh: '确认服务究竟监听在 127.0.0.1 还是 0.0.0.0、排查端口冲突或核对开放面。',
      en: 'Verify whether a server bound to 127.0.0.1 vs 0.0.0.0 or inspect open ports.',
    },
    tags: ['ss', 'netstat', 'port', 'listen', '端口', '监听'],
    playbooks: ['port-conflict'],
  },
  {
    id: 'linux-lsof-port',
    category: 'linux-process',
    subTool: 'Ports',
    roles: ['frontend', 'backend', 'qa', 'devops'],
    safety: 'safe',
    title: {
      zh: '精准查询指定端口被哪个进程占用',
      en: 'Find Exact Process Occupying a Specific Port',
    },
    summary: {
      zh: '解决 Address already in use (EADDRINUSE) 最快命令，秒出占用进程名、PID 和用户。',
      en: 'Instantly pinpoint the process, PID, and user holding a port causing EADDRINUSE.',
    },
    template: 'lsof -i :{{PORT}} -nP',
    params: [
      { key: 'PORT', label: { zh: '端口号', en: 'Port' }, defaultValue: '8080' },
    ],
    flags: [
      { flag: '-i :8080', desc: { zh: '按指定端口号过滤网络连接与监听', en: 'Filter network sockets by port number' } },
      { flag: '-nP', desc: { zh: '禁用域名解析与端口名称映射，响应速度提升 10 倍', en: 'Skip DNS and port-name lookup for instant output' } },
    ],
    scenario: {
      zh: '启动本地开发服务、Node/Java 进程或 Nginx 报错“端口被占用”时直接查 PID。',
      en: 'Fix "Address already in use" errors on Linux and macOS.',
    },
    tags: ['lsof', 'port', 'eaddrinuse', '端口占用', '冲突'],
    playbooks: ['port-conflict'],
  },
  {
    id: 'linux-ps-top-mem-cpu',
    category: 'linux-process',
    subTool: 'Process',
    roles: ['devops', 'backend', 'qa'],
    safety: 'safe',
    title: {
      zh: '一键列出内存或 CPU 占用最高的 Top 15 进程',
      en: 'List Top 15 Processes by Memory or CPU Usage',
    },
    summary: {
      zh: '比交互式 top 更适合直接复制记录，快速找出吃掉最多内存或 CPU 的进程与完整启动命令。',
      en: 'Non-interactive snapshot of top 15 memory or CPU consumers with full command arguments.',
    },
    template: 'ps -eo pid,ppid,user,%cpu,%mem,rss,etime,cmd --sort=-%{{SORT_BY}} | head -n 16',
    params: [
      { key: 'SORT_BY', label: { zh: '排序字段(mem/cpu)', en: 'Sort Field (mem/cpu)' }, defaultValue: 'mem' },
    ],
    flags: [
      { flag: 'rss / etime', desc: { zh: 'rss 显示实际物理内存占用（KB），etime 显示进程已运行时长', en: 'rss = resident memory in KB; etime = process elapsed uptime' } },
      { flag: '--sort=-%mem', desc: { zh: '按内存百分比降序排列（改为 -%cpu 则按 CPU 排序）', en: 'Sort descending by memory % (change to -%cpu for CPU)' } },
    ],
    scenario: {
      zh: '服务器负载或内存报警时，快速拿到 Top 进程 PID、启动参数与存活时间。',
      en: 'Capture top offending processes during CPU or memory alerts.',
    },
    tags: ['ps', 'top', 'cpu', 'memory', '进程', '内存占用'],
    playbooks: ['oom-memory'],
  },
  {
    id: 'linux-kill-graceful',
    category: 'linux-process',
    subTool: 'Process',
    roles: ['devops', 'backend'],
    safety: 'caution',
    title: {
      zh: '先优雅终止进程（SIGTERM），切勿上来就 kill -9',
      en: 'Gracefully Stop a Process with SIGTERM Before SIGKILL',
    },
    summary: {
      zh: '先用 ps 核对目标 PID 的真实命令行，再发送 SIGTERM (15) 让应用完成在途请求并释放锁。',
      en: 'Verify the exact PID command first, then send SIGTERM (15) for clean shutdown instead of abrupt kill -9.',
    },
    template: 'ps -fp {{PID}} && kill -15 {{PID}}',
    params: [
      { key: 'PID', label: { zh: '目标进程 PID', en: 'Target PID' }, defaultValue: '12345' },
    ],
    flags: [
      { flag: 'ps -fp <PID>', desc: { zh: '先打印确认该 PID 的完整命令，防止手滑杀错关键进程', en: 'Verify the full command line of the PID before sending signal' } },
      { flag: 'kill -15', desc: { zh: '发送 SIGTERM 优雅关闭信号，允许程序清理连接、刷盘与优雅下线', en: 'Send SIGTERM so the process flushes buffers and closes connections cleanly' } },
    ],
    scenario: {
      zh: '释放卡死或占用端口的旧服务进程；仅当等待 10~30 秒仍无响应时，再考虑 kill -9。',
      en: 'Stop stuck processes cleanly; escalate to kill -9 only if unresponsive after 10–30s.',
    },
    safetyNote: {
      zh: '生产慎用：发送信号前务必确认 PID 无误。避免直接对数据库或消息队列主进程执行 kill -9，以免造成数据损坏或漫长恢复。',
      en: 'Verify PID carefully. Avoid kill -9 on databases or brokers to prevent corruption or slow crash recovery.',
    },
    tags: ['kill', 'sigterm', 'pid', '优雅停止', '杀进程', '端口占用'],
    playbooks: ['port-conflict'],
  },
  {
    id: 'linux-fd-ulimit',
    category: 'linux-process',
    subTool: 'Process / Limits',
    roles: ['devops', 'backend'],
    safety: 'safe',
    title: {
      zh: '排查进程打开的文件句柄数（解决 Too many open files）',
      en: 'Check Open File Descriptors vs Process Limit',
    },
    summary: {
      zh: '同时查看某进程当前已打开的文件/Socket 句柄数以及系统允许的软硬上限，定位句柄泄漏。',
      en: 'Compare a process’s active open file/socket count against its soft/hard open-files limit.',
    },
    template: 'echo "Open FDs: $(ls /proc/{{PID}}/fd | wc -l)" && grep "Max open files" /proc/{{PID}}/limits',
    params: [
      { key: 'PID', label: { zh: '目标进程 PID', en: 'Target PID' }, defaultValue: '1' },
    ],
    flags: [
      { flag: '/proc/<PID>/fd', desc: { zh: '统计该进程当前持有的文件、管道与 TCP Socket 总句柄数', en: 'Count all open files, pipes, and TCP sockets held by PID' } },
      { flag: '/proc/<PID>/limits', desc: { zh: '读取该进程实际生效的 ulimit 上限（比在终端跑 ulimit -n 准确）', en: 'Read actual effective limits of the running process (more accurate than shell ulimit)' } },
    ],
    scenario: {
      zh: '线上报错 EMFILE / Too many open files 时，确认是配置上限过低（如默认 1024）还是代码未关闭连接导致句柄泄漏。',
      en: 'Diagnose "Too many open files" (EMFILE) errors by comparing live usage vs effective limits.',
    },
    tags: ['linux', 'ulimit', 'fd', 'emfile', '文件句柄', '连接泄漏'],
  },
];
