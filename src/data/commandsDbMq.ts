import type { CommandEntry } from '../types';

export const COMMANDS_DB_MQ: CommandEntry[] = [
  // ==================== MYSQL ====================
  {
    id: 'mysql-processlist',
    category: 'db-mq',
    subTool: 'MySQL',
    roles: ['backend', 'devops', 'qa'],
    safety: 'safe',
    title: {
      zh: '查看当前 MySQL 活跃慢 SQL 与阻塞会话',
      en: 'Inspect Active MySQL Queries & Long-Running Sessions',
    },
    summary: {
      zh: '过滤掉空闲 Sleep 连接，按执行耗时倒序查看正在运行的 SQL 及锁等待状态。',
      en: 'List non-sleeping MySQL queries ordered by execution time to spot slow SQL or lock waits.',
    },
    template: `mysql -h {{HOST}} -P {{PORT}} -u {{USER}} -p -e "SELECT id, user, host, db, command, time, state, LEFT(info, 120) AS sql_preview FROM information_schema.processlist WHERE command != 'Sleep' ORDER BY time DESC;"`,
    params: [
      { key: 'HOST', label: { zh: '主机地址', en: 'Host' }, defaultValue: '127.0.0.1' },
      { key: 'PORT', label: { zh: '端口', en: 'Port' }, defaultValue: '3306' },
      { key: 'USER', label: { zh: '用户名', en: 'User' }, defaultValue: 'readonly' },
    ],
    flags: [
      { flag: '-p', desc: { zh: '交互式输入密码，避免密码明文留在 bash history 和 ps 列表中', en: 'Prompt for password interactively so it never leaks into shell history or ps' } },
      { flag: '-e', desc: { zh: '直接执行单条 SQL 并输出结果后退出', en: 'Execute a single SQL statement and exit' } },
      { flag: "command != 'Sleep'", desc: { zh: '剔除空闲连接，聚焦真正消耗资源的活跃会话', en: 'Exclude idle connections to focus on active load' } },
    ],
    scenario: {
      zh: '数据库 CPU 突然飙升或接口大量超时时，第一时间定位耗时最长的 SQL 语句与会话 ID。',
      en: 'First command to run when DB CPU spikes or API requests stall on database calls.',
    },
    safetyNote: {
      zh: '请勿使用 -pYourPassword 拼接明文密码；线上排查优先使用只读账号。',
      en: 'Never pass -pPassword inline; prefer a read-only diagnostic user in production.',
    },
    tags: ['mysql', 'processlist', 'slow', 'sql', '慢查询', '卡顿', '阻塞'],
    playbooks: ['db-slow'],
  },
  {
    id: 'mysql-innodb-locks',
    category: 'db-mq',
    subTool: 'MySQL',
    roles: ['backend', 'devops'],
    safety: 'safe',
    title: {
      zh: '排查 MySQL 事务锁等待与长事务（MySQL 8）',
      en: 'Inspect InnoDB Active Transactions & Lock Waits',
    },
    summary: {
      zh: '查看当前未提交的 InnoDB 事务、持锁数量及锁等待关系，定位死锁和行锁阻塞。',
      en: 'Query open InnoDB transactions and lock wait relationships to identify blocking transactions.',
    },
    template: `mysql -h {{HOST}} -u {{USER}} -p -e "SELECT trx_id, trx_mysql_thread_id, trx_state, trx_started, trx_rows_locked, LEFT(trx_query, 100) AS query FROM information_schema.innodb_trx ORDER BY trx_started ASC;"`,
    params: [
      { key: 'HOST', label: { zh: '主机地址', en: 'Host' }, defaultValue: '127.0.0.1' },
      { key: 'USER', label: { zh: '用户名', en: 'User' }, defaultValue: 'readonly' },
    ],
    flags: [
      { flag: 'innodb_trx', desc: { zh: '展示所有当前活跃或挂起未提交的 InnoDB 事务', en: 'Shows every currently running or uncommitted InnoDB transaction' } },
      { flag: 'trx_mysql_thread_id', desc: { zh: '对应 processlist 的会话 ID，可用于追踪或终止异常长事务', en: 'Thread ID matching processlist for tracing the offending session' } },
    ],
    scenario: {
      zh: '业务报错 Lock wait timeout exceeded 时，查找一直未提交的长事务源头；查看最近一次死锁详情可执行 SHOW ENGINE INNODB STATUS\\G。',
      en: 'Diagnose "Lock wait timeout exceeded" errors; run SHOW ENGINE INNODB STATUS\\G for latest deadlock details.',
    },
    tags: ['mysql', 'innodb', 'lock', 'deadlock', '死锁', '锁等待', '长事务'],
    playbooks: ['db-slow'],
  },
  {
    id: 'mysql-table-sizes',
    category: 'db-mq',
    subTool: 'MySQL',
    roles: ['backend', 'devops'],
    safety: 'safe',
    title: {
      zh: '统计指定库中体积最大的 Top 20 数据表',
      en: 'List Top 20 Largest MySQL Tables by Size',
    },
    summary: {
      zh: '按数据+索引总大小（MB）降序排列，快速找出膨胀最快的日志表或业务大表。',
      en: 'Rank tables by combined data and index size (MB) to locate fast-growing tables.',
    },
    template: `mysql -h {{HOST}} -u {{USER}} -p -e "SELECT table_name, table_rows, ROUND(data_length/1024/1024, 1) AS data_mb, ROUND(index_length/1024/1024, 1) AS idx_mb, ROUND((data_length+index_length)/1024/1024, 1) AS total_mb FROM information_schema.tables WHERE table_schema='{{DB_NAME}}' ORDER BY total_mb DESC LIMIT 20;"`,
    params: [
      { key: 'HOST', label: { zh: '主机地址', en: 'Host' }, defaultValue: '127.0.0.1' },
      { key: 'USER', label: { zh: '用户名', en: 'User' }, defaultValue: 'readonly' },
      { key: 'DB_NAME', label: { zh: '数据库名', en: 'Database' }, defaultValue: 'app_prod' },
    ],
    flags: [
      { flag: 'data_length / index_length', desc: { zh: '分别统计表数据体积与索引体积，便于发现冗余索引', en: 'Separate data vs index footprints to spot oversized indexes' } },
      { flag: 'LIMIT 20', desc: { zh: '只返回最大的 20 张表', en: 'Restrict output to top 20 tables' } },
    ],
    scenario: {
      zh: '数据库磁盘告警、慢查询治理或规划归档分表前摸底表空间占用。',
      en: 'Database storage alerts or capacity planning before archiving/partitioning.',
    },
    tags: ['mysql', 'table size', 'disk', '表大小', '磁盘空间'],
    playbooks: ['disk-full'],
  },
  {
    id: 'mysql-safe-dump',
    category: 'db-mq',
    subTool: 'MySQL',
    roles: ['backend', 'devops'],
    safety: 'safe',
    title: {
      zh: '线上不锁表安全备份 MySQL 数据库（压缩导出）',
      en: 'Non-Blocking Online MySQL Backup with Gzip',
    },
    summary: {
      zh: '利用 InnoDB MVCC 快照一致性导出数据并实时 gzip 压缩，避免阻塞线上写入。',
      en: 'Create a consistent online InnoDB dump using MVCC snapshot without locking tables, piped directly to gzip.',
    },
    template: 'mysqldump -h {{HOST}} -u {{USER}} -p --single-transaction --quick --routines --triggers --set-gtid-purged=OFF {{DB_NAME}} | gzip > {{BACKUP_FILE}}',
    params: [
      { key: 'HOST', label: { zh: '主机地址', en: 'Host' }, defaultValue: '127.0.0.1' },
      { key: 'USER', label: { zh: '用户名', en: 'User' }, defaultValue: 'backup_user' },
      { key: 'DB_NAME', label: { zh: '数据库名', en: 'Database' }, defaultValue: 'app_prod' },
      { key: 'BACKUP_FILE', label: { zh: '备份文件名', en: 'Output File' }, defaultValue: 'backup_$(date +%F).sql.gz' },
    ],
    flags: [
      { flag: '--single-transaction', desc: { zh: '开启事务快照保证 InnoDB 一致性，不加全局表锁', en: 'Uses MVCC snapshot for InnoDB consistency without locking writes' } },
      { flag: '--quick', desc: { zh: '逐行流式读取大表，防止 mysqldump 吃光本机内存', en: 'Stream rows directly instead of buffering full tables in memory' } },
      { flag: '--set-gtid-purged=OFF', desc: { zh: '跨实例导入测试库时避免 GTID 冲突报错', en: 'Avoid GTID mismatch errors when restoring to another instance' } },
    ],
    scenario: {
      zh: '变更前备份、或从只读从库导出数据到测试环境复现问题。',
      en: 'Pre-migration backup or exporting from a read replica into staging.',
    },
    safetyNote: {
      zh: '生产大库建议优先在只读从库（Replica）执行备份，避免占用主库 I/O 带宽。',
      en: 'Run backups against a read replica whenever possible to avoid主/primary I/O contention.',
    },
    tags: ['mysql', 'mysqldump', 'backup', '备份', '导出'],
  },

  // ==================== REDIS ====================
  {
    id: 'redis-info-memory',
    category: 'db-mq',
    subTool: 'Redis',
    roles: ['backend', 'devops'],
    safety: 'safe',
    title: {
      zh: '查看 Redis 内存使用、碎片率与淘汰策略',
      en: 'Inspect Redis Memory Footprint, Fragmentation & Eviction',
    },
    summary: {
      zh: '快速检查已用内存、最大内存限制、内存碎片率（mem_fragmentation_ratio）和淘汰策略。',
      en: 'Check used memory, maxmemory ceiling, fragmentation ratio, and configured eviction policy.',
    },
    template: 'redis-cli -h {{HOST}} -p {{PORT}} --no-auth-warning INFO memory | grep -E "used_memory_human|maxmemory_human|mem_fragmentation_ratio|maxmemory_policy"',
    params: [
      { key: 'HOST', label: { zh: 'Redis 主机', en: 'Host' }, defaultValue: '127.0.0.1' },
      { key: 'PORT', label: { zh: '端口', en: 'Port' }, defaultValue: '6379' },
    ],
    flags: [
      { flag: 'INFO memory', desc: { zh: '低开销只读命令，返回内存与碎片统计', en: 'Lightweight read-only memory statistics' } },
      { flag: 'mem_fragmentation_ratio', desc: { zh: '>1.5 说明内存碎片偏高；<1.0 说明已触发操作系统 Swap（极慢）', en: '>1.5 indicates fragmentation; <1.0 means OS swapping (severe latency)' } },
    ],
    scenario: {
      zh: '缓存命中率突降、写入报 OOM command not allowed 或内存告警时首选排查命令。带密码时建议先 export REDISCLI_AUTH="xxx"。',
      en: 'Diagnose Redis OOM errors or sudden cache evictions. Set REDISCLI_AUTH env var instead of passing -a.',
    },
    tags: ['redis', 'memory', 'oom', 'fragmentation', '内存', '缓存'],
    playbooks: ['oom-memory'],
  },
  {
    id: 'redis-bigkeys',
    category: 'db-mq',
    subTool: 'Redis',
    roles: ['backend', 'devops'],
    safety: 'safe',
    title: {
      zh: '限速安全扫描 Redis 大 Key（不阻塞业务）',
      en: 'Rate-Limited Scan for Redis Big Keys',
    },
    summary: {
      zh: '通过内置 SCAN + 间隔休眠扫描各数据类型最大的 Key，避免生产抖动。',
      en: 'Scan for oversized keys across all data types with an interval sleep to protect production latency.',
    },
    template: 'redis-cli -h {{HOST}} -p {{PORT}} --bigkeys -i {{INTERVAL}}',
    params: [
      { key: 'HOST', label: { zh: 'Redis 主机', en: 'Host' }, defaultValue: '127.0.0.1' },
      { key: 'PORT', label: { zh: '端口', en: 'Port' }, defaultValue: '6379' },
      { key: 'INTERVAL', label: { zh: '休眠间隔(秒)', en: 'Sleep Interval (s)' }, defaultValue: '0.1' },
    ],
    flags: [
      { flag: '--bigkeys', desc: { zh: '内部使用 SCAN 分批遍历，按元素数/字节统计各类最大 Key', en: 'Iterates safely via SCAN and reports largest key per type' } },
      { flag: '-i 0.1', desc: { zh: '每扫描 100 次休眠 0.1 秒，平滑 QPS 避免打满 Redis 单线程 CPU', en: 'Sleep 0.1s every 100 scans to keep CPU impact negligible' } },
    ],
    scenario: {
      zh: 'Redis 内存暴涨或网络出流量打满时定位罪魁大 Key；Redis 6+ 也可使用 --memkeys 按真实字节大小排序。',
      en: 'Find oversized hashes/lists/strings causing memory or bandwidth spikes; use --memkeys on Redis 6+ for byte size.',
    },
    safetyNote: {
      zh: '生产大实例建议优先在从节点（Slave/Replica）运行，务必保留 -i 参数限速。',
      en: 'Prefer running against a replica on large production clusters and always keep the -i throttle flag.',
    },
    tags: ['redis', 'bigkeys', 'memkeys', '大key', '内存飙升'],
    playbooks: ['oom-memory'],
  },
  {
    id: 'redis-scan-prefix',
    category: 'db-mq',
    subTool: 'Redis',
    roles: ['backend', 'qa', 'devops'],
    safety: 'safe',
    title: {
      zh: '安全按前缀查找 Key（生产严禁 KEYS *）',
      en: 'Safely Search Keys by Prefix (Instead of KEYS *)',
    },
    summary: {
      zh: '使用非阻塞游标 --scan 按通配符匹配 Key 并截断输出，绝不卡死 Redis 主线程。',
      en: 'Use non-blocking cursor --scan with pattern matching and head limit instead of dangerous KEYS *.',
    },
    template: `redis-cli -h {{HOST}} -p {{PORT}} --scan --pattern '{{PATTERN}}' | head -n {{LIMIT}}`,
    params: [
      { key: 'HOST', label: { zh: 'Redis 主机', en: 'Host' }, defaultValue: '127.0.0.1' },
      { key: 'PORT', label: { zh: '端口', en: 'Port' }, defaultValue: '6379' },
      { key: 'PATTERN', label: { zh: '匹配前缀', en: 'Key Pattern' }, defaultValue: 'session:user:*' },
      { key: 'LIMIT', label: { zh: '最多输出条数', en: 'Max Output' }, defaultValue: '50' },
    ],
    flags: [
      { flag: '--scan', desc: { zh: '渐进式游标遍历，每次只扫描一小批，不会阻塞整个实例', en: 'Incremental cursor iteration that never blocks the event loop' } },
      { flag: '--pattern', desc: { zh: '支持 glob 通配符（务必加单引号防 Shell 展开）', en: 'Glob filter (always single-quote to prevent shell expansion)' } },
      { flag: 'head -n', desc: { zh: '找到足够样本后立即停止，节省资源', en: 'Stop printing after N matches' } },
    ],
    scenario: {
      zh: '验证缓存 Key 是否写入、排查命名规范或抽样检查 TTL（随后用 redis-cli TTL <key> 查看过期时间）。',
      en: 'Verify cache keys exist without risking a production freeze.',
    },
    tags: ['redis', 'scan', 'keys', '前缀查询', '缓存'],
  },
  {
    id: 'redis-slowlog',
    category: 'db-mq',
    subTool: 'Redis',
    roles: ['backend', 'devops'],
    safety: 'safe',
    title: {
      zh: '查看 Redis 最近慢查询日志（SLOWLOG）',
      en: 'Inspect Redis Slow Command Log (SLOWLOG)',
    },
    summary: {
      zh: '拉取最近耗时超过 slowlog-log-slower-than 阈值的命令，定位 HGETALL/KEYS/Lua 等慢操作。',
      en: 'Fetch recent slow Redis commands exceeding the latency threshold (e.g. HGETALL, SMEMBERS, heavy Lua).',
    },
    template: 'redis-cli -h {{HOST}} -p {{PORT}} SLOWLOG GET {{COUNT}}',
    params: [
      { key: 'HOST', label: { zh: 'Redis 主机', en: 'Host' }, defaultValue: '127.0.0.1' },
      { key: 'PORT', label: { zh: '端口', en: 'Port' }, defaultValue: '6379' },
      { key: 'COUNT', label: { zh: '条数', en: 'Entries' }, defaultValue: '15' },
    ],
    flags: [
      { flag: 'SLOWLOG GET N', desc: { zh: '返回慢日志 ID、时间戳、执行微秒数、完整命令及客户端来源 IP', en: 'Returns entry ID, Unix timestamp, duration (µs), command, and client IP' } },
    ],
    scenario: {
      zh: 'Redis 延迟毛刺（RT 抖动）或 CPU 飙升时快速抓取导致阻塞的元凶命令。',
      en: 'Identify blocking commands causing Redis latency spikes.',
    },
    tags: ['redis', 'slowlog', 'latency', '慢查询', '卡顿'],
    playbooks: ['db-slow'],
  },
  {
    id: 'redis-monitor-caution',
    category: 'db-mq',
    subTool: 'Redis',
    roles: ['backend', 'qa'],
    safety: 'caution',
    title: {
      zh: '限时抓包查看 Redis 实时执行的命令流',
      en: 'Time-Bounded Live Redis Command Stream (MONITOR)',
    },
    summary: {
      zh: '使用 timeout 强制限制 MONITOR 只抓 3 秒并截断前 50 行，防止忘记 Ctrl+C 拖垮性能。',
      en: 'Wrap MONITOR with timeout and head so live command tracing auto-terminates safely.',
    },
    template: 'timeout {{SECONDS}}s redis-cli -h {{HOST}} -p {{PORT}} MONITOR | head -n {{LINES}}',
    params: [
      { key: 'SECONDS', label: { zh: '最长抓取秒数', en: 'Timeout (s)' }, defaultValue: '3' },
      { key: 'HOST', label: { zh: 'Redis 主机', en: 'Host' }, defaultValue: '127.0.0.1' },
      { key: 'PORT', label: { zh: '端口', en: 'Port' }, defaultValue: '6379' },
      { key: 'LINES', label: { zh: '最多行数', en: 'Max Lines' }, defaultValue: '50' },
    ],
    flags: [
      { flag: 'timeout 3s', desc: { zh: '硬性限时 3 秒自动退出，避免长时间开启 MONITOR', en: 'Hard time limit so MONITOR never stays attached accidentally' } },
      { flag: 'MONITOR', desc: { zh: '实时打印 Redis 服务器接收到的每一条命令', en: 'Stream every command processed by the Redis server' } },
    ],
    scenario: {
      zh: '测试环境调试缓存读写逻辑，或在低峰期极短时间确认请求是否命中 Redis。',
      en: 'Debug cache read/write behavior in staging or very briefly during low traffic.',
    },
    safetyNote: {
      zh: '高风险：MONITOR 会使 Redis 吞吐量下降 50% 以上！高并发生产集群严禁长时间运行，优先使用 SLOWLOG 或测试环境复现。',
      en: 'High impact: MONITOR can cut Redis throughput by 50%+. Avoid on busy production clusters; prefer SLOWLOG.',
    },
    tags: ['redis', 'monitor', '实时命令', '调试'],
  },

  // ==================== KAFKA & RABBITMQ ====================
  {
    id: 'kafka-consumer-lag',
    category: 'db-mq',
    subTool: 'Kafka',
    roles: ['backend', 'devops', 'qa'],
    safety: 'safe',
    title: {
      zh: '查看 Kafka 消费组堆积量（LAG）与分区分配',
      en: 'Check Kafka Consumer Group Lag & Partition Offsets',
    },
    summary: {
      zh: '查询消费组在每个分区的 CURRENT-OFFSET、LOG-END-OFFSET 与 LAG 堆积数。',
      en: 'Inspect per-partition current offset, log-end offset, consumer lag, and assigned consumer host.',
    },
    template: 'kafka-consumer-groups.sh --bootstrap-server {{BROKER}} --group {{GROUP}} --describe',
    params: [
      { key: 'BROKER', label: { zh: 'Broker 地址', en: 'Bootstrap Server' }, defaultValue: '127.0.0.1:9092' },
      { key: 'GROUP', label: { zh: '消费组名', en: 'Consumer Group' }, defaultValue: 'order-consumer-group' },
    ],
    flags: [
      { flag: '--bootstrap-server', desc: { zh: 'Kafka 集群地址（host:port）', en: 'Kafka broker address' } },
      { flag: '--group', desc: { zh: '目标消费组 ID（可用 --list 先列出所有组）', en: 'Target consumer group (use --list to discover groups)' } },
      { flag: '--describe', desc: { zh: '展示各分区消费位点、堆积量 LAG 及消费者客户端 IP', en: 'Print partition offsets, lag, and consumer client IDs' } },
    ],
    scenario: {
      zh: '异步任务延迟、消息未及时入库时，第一时间排查是消费堆积、Rebalance 还是消费者掉线。',
      en: 'First check when async pipelines lag or messages seem delayed.',
    },
    tags: ['kafka', 'mq', 'lag', 'consumer', '消息堆积', '消费延迟'],
    playbooks: ['db-slow'],
  },
  {
    id: 'kafka-peek-messages',
    category: 'db-mq',
    subTool: 'Kafka',
    roles: ['backend', 'qa'],
    safety: 'safe',
    title: {
      zh: '只读抽样查看 Kafka Topic 最新 N 条消息',
      en: 'Peek Latest N Messages from a Kafka Topic',
    },
    summary: {
      zh: '不加入业务消费组、不提交位点，只读取指定数量的样本消息并打印 Key/Offset。',
      en: 'Read a bounded sample of messages without affecting business consumer group offsets.',
    },
    template: 'kafka-console-consumer.sh --bootstrap-server {{BROKER}} --topic {{TOPIC}} --max-messages {{COUNT}} --property print.key=true --property print.offset=true',
    params: [
      { key: 'BROKER', label: { zh: 'Broker 地址', en: 'Bootstrap Server' }, defaultValue: '127.0.0.1:9092' },
      { key: 'TOPIC', label: { zh: 'Topic 名称', en: 'Topic Name' }, defaultValue: 'order-events' },
      { key: 'COUNT', label: { zh: '抽样条数', en: 'Max Messages' }, defaultValue: '10' },
    ],
    flags: [
      { flag: '--max-messages', desc: { zh: '读取满 N 条自动退出，防止持续刷屏', en: 'Exit automatically after consuming N messages' } },
      { flag: 'print.key / print.offset', desc: { zh: '同时输出消息 Key 和 Offset，便于核对分区路由与消息体', en: 'Include message key and offset alongside payload' } },
    ],
    scenario: {
      zh: '联调或测试验证上游是否正确发送消息、消息 JSON 结构是否符合预期。',
      en: 'Verify message payloads and routing keys during QA or integration debugging.',
    },
    tags: ['kafka', 'mq', 'topic', 'consumer', '查看消息', '抽样'],
  },
  {
    id: 'rabbitmq-list-queues',
    category: 'db-mq',
    subTool: 'RabbitMQ',
    roles: ['backend', 'devops', 'qa'],
    safety: 'safe',
    title: {
      zh: '查看 RabbitMQ 队列消息堆积、未确认数与消费者数',
      en: 'Inspect RabbitMQ Queue Depth, Unacked & Consumers',
    },
    summary: {
      zh: '列出指定 VHost 下所有队列的待消费数（Ready）、未确认数（Unacked）和在线消费者数。',
      en: 'List ready messages, unacknowledged messages, and active consumer count for all queues.',
    },
    template: 'rabbitmqctl list_queues -p {{VHOST}} name messages_ready messages_unacknowledged consumers | sort -k2 -rn | head -n 20',
    params: [
      { key: 'VHOST', label: { zh: 'Virtual Host', en: 'VHost' }, defaultValue: '/' },
    ],
    flags: [
      { flag: '-p', desc: { zh: '指定 RabbitMQ 虚拟主机（默认为 /）', en: 'Target RabbitMQ vhost (default /)' } },
      { flag: 'messages_unacknowledged', desc: { zh: '若 Unacked 持续偏高，通常说明消费者处理卡死或忘记 ACK', en: 'High unacked count signals stuck consumers or missing ACKs' } },
      { flag: 'sort -k2 -rn', desc: { zh: '按堆积消息数倒序排列，一眼找到最拥堵队列', en: 'Sort descending by ready queue depth' } },
    ],
    scenario: {
      zh: 'RabbitMQ 队列告警或消息消费停滞时，快速区分“无消费者”还是“消费者卡死未 ACK”。',
      en: 'Distinguish dead consumers (consumers=0) from stalled consumers (high unacked).',
    },
    tags: ['rabbitmq', 'mq', 'queue', 'unacked', '堆积', '消费者'],
    playbooks: ['db-slow'],
  },
];
