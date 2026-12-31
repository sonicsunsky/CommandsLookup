# CmdAtlas — 研发与运维排查命令速查手册 / Engineering Command Reference

面向前端、后端、测试与运维工程师的高频查询与排障命令速查网站，支持中英文双语（i18n）、SEO 优化、变量实时替换安全复制，以及 **Docker Run → Docker Compose** 在线转换器。

## 核心特性 / Features

- **全栈排障分类覆盖**：
  - **Git**：状态、分支拓扑、历史代码搜索（`-S`）、暂存、安全回退（`--soft` / `revert`）、Reflog 救火、`bisect` 二分定位 Bug、Cherry-Pick
  - **NVM / Node / NPM / Yarn / PNPM**：版本切换、V8 堆内存 OOM 调优、远程调试、`npm ci`、`explain/why` 依赖追踪、生产 CVE 扫描、Monorepo 定向构建与 Store 清理
  - **MySQL / Redis / MQ**：活跃慢 SQL 与 InnoDB 锁排查、大表统计、在线不锁表备份、Redis 内存碎片与限速 `--bigkeys`、`--scan` 安全查询、慢日志、Kafka 消费组 LAG 堆积与抽样、RabbitMQ 队列监控
  - **K8s & Kibana / ES**：异常 Pod 筛查、崩溃前 `--previous` 日志、Warning Events、`kubectl top`、`port-forward`、回滚、Kibana KQL 排障语句与 Elasticsearch 集群/索引排查
  - **Docker 容器 & Docker Run 转 Compose**：格式化状态、时间窗口日志、OOMKilled 检测、资源快照、自动 bash/sh 进容器、磁盘占用分析，以及内置 **Docker Run → `docker-compose.yml` 实时转换器**（支持多服务合并、命名卷/网络提取、健康检查、资源限制与安全风险提醒）
  - **Linux 系统指令**：日志上下行检索、`zgrep` 压缩日志、`journalctl`、AWK Nginx 统计、时间段截取、大目录与已删未释放句柄排查、`dmesg` OOM 查杀、`curl` 全阶段耗时分解、`nc` 端口探测、TLS 证书有效期、MTR 丢包、`tcpdump` 限量抓包、`ss`/`lsof` 端口占用、Top 进程与优雅停止
- **参数实时替换与安全等级标注**：在线填入你的端口、容器名、命名空间或路径，实时生成安全可复制命令，清晰区分 `只读安全 / 变更操作 / 生产慎用`。
- **故障速查场景（Playbooks）**：一键聚焦磁盘满、端口冲突、接口超时/502、OOM 内存飙升、K8s Pod 崩溃、DB/MQ 堆积与 Git 救火。
- **双语 i18n & SEO**：支持中英文即时切换、动态 `<title>` / `<meta>` / `hreflang` / `sitemap.xml` / `robots.txt` / JSON-LD 结构化数据，深浅色主题自适应。

## 本地开发 / Local Development

```bash
npm install
npm run dev
```

构建与运行生产静态服务：

```bash
npm run build
npm start
```
