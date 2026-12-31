import type { CommandEntry } from '../types';

export const COMMANDS_GIT_NODE: CommandEntry[] = [
  // ==================== GIT ====================
  {
    id: 'git-status-branch',
    category: 'git',
    subTool: 'Git',
    roles: ['frontend', 'backend', 'qa', 'devops'],
    safety: 'safe',
    title: {
      zh: '简洁查看当前分支与改动状态',
      en: 'Compact Branch & Working Tree Status',
    },
    summary: {
      zh: '以紧凑格式显示当前分支、上游领先/落后提交数以及暂存/未暂存文件。',
      en: 'Show current branch, upstream ahead/behind counts, and staged/unstaged changes concisely.',
    },
    template: 'git status -sb',
    flags: [
      { flag: '-s', desc: { zh: '短格式输出（M 修改、A 新增、?? 未跟踪）', en: 'Short format (M modified, A added, ?? untracked)' } },
      { flag: '-b', desc: { zh: '在首行显示当前分支及与远程跟踪分支的差异', en: 'Include branch name and ahead/behind tracking info' } },
    ],
    scenario: {
      zh: '切换分支、提交代码或部署前快速确认工作区是否干净。',
      en: 'Quickly verify working tree cleanliness before switching branches, committing, or deploying.',
    },
    exampleOutput: '## main...origin/main [ahead 2]\n M src/App.tsx\n?? scripts/check.sh',
    tags: ['git', 'status', 'branch', '分支', '状态', '修改'],
  },
  {
    id: 'git-log-graph',
    category: 'git',
    subTool: 'Git',
    roles: ['frontend', 'backend', 'qa', 'devops'],
    safety: 'safe',
    title: {
      zh: '图形化查看最近提交与分支合并脉络',
      en: 'Visual Commit Graph & Branch History',
    },
    summary: {
      zh: '以单行树状图查看最近 N 条提交记录、分支指针与 Tag。',
      en: 'Render a compact ASCII commit graph with branch pointers and tags for the last N commits.',
    },
    template: 'git log --oneline --graph --decorate -n {{COUNT}}',
    params: [
      { key: 'COUNT', label: { zh: '显示条数', en: 'Limit' }, defaultValue: '20' },
    ],
    flags: [
      { flag: '--oneline', desc: { zh: '每条提交压缩为简短哈希 + 标题一行', en: 'Compact hash + subject on a single line' } },
      { flag: '--graph', desc: { zh: '绘制 ASCII 分支分叉与合并拓扑线', en: 'Draw ASCII branch and merge graph' } },
      { flag: '--decorate', desc: { zh: '标出分支名、HEAD 和 Tag 标签', en: 'Show branch names, HEAD, and tag refs' } },
      { flag: '-n', desc: { zh: '限制输出的提交数量，避免大仓库刷屏', en: 'Limit the number of commits displayed' } },
    ],
    scenario: {
      zh: '上线前核对合入记录，或排查某个功能分支是否正确基于最新主干切出。',
      en: 'Verify merged commits before release or inspect branch lineage.',
    },
    tags: ['git', 'log', 'graph', 'history', '提交记录', '分支图'],
  },
  {
    id: 'git-search-code-history',
    category: 'git',
    subTool: 'Git',
    roles: ['frontend', 'backend', 'qa'],
    safety: 'safe',
    title: {
      zh: '按代码内容检索哪次提交增删了某字符串',
      en: 'Find Commits That Added or Removed a Code Snippet',
    },
    summary: {
      zh: '使用 Pickaxe 搜索历史 diff，精准定位某段配置或函数何时被引入或删除。',
      en: 'Search commit diffs to pinpoint exactly when a string or function was introduced or deleted.',
    },
    template: 'git log -S "{{KEYWORD}}" --oneline -p',
    params: [
      { key: 'KEYWORD', label: { zh: '代码关键词', en: 'Code Keyword' }, defaultValue: 'timeout' },
    ],
    flags: [
      { flag: '-S "<str>"', desc: { zh: '只匹配该字符串出现次数发生变化的提交（新增或删除）', en: 'Match commits where occurrence count of string changed' } },
      { flag: '--oneline', desc: { zh: '简洁展示提交哈希和标题', en: 'Compact commit header' } },
      { flag: '-p', desc: { zh: '同时展开对应提交的改动补丁（Diff）', en: 'Show full patch diff for matching commits' } },
    ],
    scenario: {
      zh: '排查“这个字段/超时配置是谁在哪次需求里改掉的”时极高效。',
      en: 'Trace who added, modified, or removed a specific config key or function.',
    },
    tags: ['git', 'search', 'pickaxe', 'blame', '找代码', '历史搜索'],
  },
  {
    id: 'git-stash-named',
    category: 'git',
    subTool: 'Git',
    roles: ['frontend', 'backend'],
    safety: 'modify',
    title: {
      zh: '带说明暂存当前改动（含未跟踪新文件）',
      en: 'Stash Working Changes with Message (Including Untracked)',
    },
    summary: {
      zh: '临时保存手头未完成的改动及新建文件，方便切分支紧急修 Bug。',
      en: 'Save uncommitted work including untracked files with a clear label before switching branches.',
    },
    template: 'git stash push -u -m "{{MESSAGE}}"',
    params: [
      { key: 'MESSAGE', label: { zh: '暂存备注', en: 'Stash Label' }, defaultValue: 'wip: checkout form' },
    ],
    flags: [
      { flag: 'push', desc: { zh: '创建一条新的暂存记录', en: 'Create a new stash entry' } },
      { flag: '-u', desc: { zh: '包含未 git add 的新文件（--include-untracked）', en: 'Include untracked files as well' } },
      { flag: '-m', desc: { zh: '为暂存记录写备注，方便后续 git stash list 辨认', en: 'Attach a descriptive message' } },
    ],
    scenario: {
      zh: '开发到一半需要切到 hotfix 分支修线上问题，完成后用 git stash pop 恢复。',
      en: 'Context-switch to an urgent hotfix branch and restore work later via git stash pop.',
    },
    tags: ['git', 'stash', '暂存', '切分支', 'wip'],
  },
  {
    id: 'git-undo-soft',
    category: 'git',
    subTool: 'Git',
    roles: ['frontend', 'backend', 'devops'],
    safety: 'modify',
    title: {
      zh: '安全撤销最近一次 Commit（保留代码改动）',
      en: 'Safely Undo Last Commit (Keep Changes Staged)',
    },
    summary: {
      zh: '撤回尚未推送的最近一次提交，所有代码改动仍保留在暂存区，不会丢失工作。',
      en: 'Undo the latest unpushed commit while keeping all modified files safely in the staging area.',
    },
    template: 'git reset --soft HEAD~{{STEPS}}',
    params: [
      { key: 'STEPS', label: { zh: '回退步数', en: 'Commits' }, defaultValue: '1' },
    ],
    flags: [
      { flag: '--soft', desc: { zh: '仅回退 HEAD 指针，保留暂存区和工作区所有改动', en: 'Move HEAD back while keeping staged and working changes intact' } },
      { flag: 'HEAD~1', desc: { zh: '指向当前提交的前 1 个父提交', en: 'Reference N commits before current HEAD' } },
    ],
    scenario: {
      zh: '刚提交完发现漏了文件或提交信息写错，想重新整理提交且不丢代码。',
      en: 'Re-package a commit when you forgot a file or want to squash local commits before pushing.',
    },
    safetyNote: {
      zh: '仅用于尚未 push 到公共分支的本地提交；若已 push 到团队共享分支，请改用 git revert。',
      en: 'Only use on unpushed local commits. For commits already pushed to shared branches, use git revert instead.',
    },
    tags: ['git', 'reset', 'undo', '撤销提交', '回退'],
    playbooks: ['git-rescue'],
  },
  {
    id: 'git-revert-safe',
    category: 'git',
    subTool: 'Git',
    roles: ['frontend', 'backend', 'devops'],
    safety: 'modify',
    title: {
      zh: '安全回滚线上已推送的某次提交（生成反向提交）',
      en: 'Safely Roll Back a Pushed Commit with Revert',
    },
    summary: {
      zh: '不改写公共分支历史，通过新建一条反向提交来撤销指定 Commit 的变更。',
      en: 'Create a new inverse commit that undoes a target commit without rewriting shared history.',
    },
    template: 'git revert --no-edit {{COMMIT_HASH}}',
    params: [
      { key: 'COMMIT_HASH', label: { zh: '目标 Commit', en: 'Commit Hash' }, defaultValue: 'HEAD' },
    ],
    flags: [
      { flag: 'revert', desc: { zh: '计算目标提交的逆向补丁并生成新提交，安全兼容协作分支', en: 'Generate a new commit reversing the changes of the target commit' } },
      { flag: '--no-edit', desc: { zh: '直接使用默认 Revert 提交信息，无需打开编辑器', en: 'Accept default revert commit message without launching an editor' } },
    ],
    scenario: {
      zh: '线上发布后发现某个 MR/PR 引入回归 Bug，需要安全回滚且不强推 main 分支。',
      en: 'Roll back a faulty commit on main/release without force-pushing.',
    },
    safetyNote: {
      zh: '如果目标是 Merge Commit，需附加 -m 1 指定主干父节点：git revert -m 1 <merge_hash>。',
      en: 'If reverting a merge commit, append -m 1 to specify the mainline parent: git revert -m 1 <hash>.',
    },
    tags: ['git', 'revert', 'rollback', '回滚', '撤销线上'],
    playbooks: ['git-rescue'],
  },
  {
    id: 'git-reflog-recover',
    category: 'git',
    subTool: 'Git',
    roles: ['frontend', 'backend', 'devops'],
    safety: 'safe',
    title: {
      zh: '查看 Reflog 找回误删的分支或 Reset 丢失的提交',
      en: 'Inspect Reflog to Recover Lost Commits or Branches',
    },
    summary: {
      zh: '查看本地 HEAD 历史移动轨迹，救回因 reset --hard 或误删分支导致的“丢失”代码。',
      en: 'View local HEAD movement history to recover commits lost after reset --hard or branch deletion.',
    },
    template: 'git reflog -n {{COUNT}}',
    params: [
      { key: 'COUNT', label: { zh: '显示条数', en: 'Entries' }, defaultValue: '20' },
    ],
    flags: [
      { flag: 'reflog', desc: { zh: '列出本地 HEAD 指针所有变更历史（默认保留 90 天）', en: 'List all local HEAD position updates (retained 90 days by default)' } },
      { flag: '-n', desc: { zh: '仅显示最近 N 条操作记录', en: 'Limit output to latest N entries' } },
    ],
    scenario: {
      zh: '误操作 git reset --hard 或 rebase 崩了后，找到对应 hash 再执行 git checkout -b rescue <hash> 即可满血恢复。',
      en: 'Find the pre-mistake commit hash and run git checkout -b rescue <hash> to restore everything.',
    },
    tags: ['git', 'reflog', 'recover', 'rescue', '恢复', '救火', '误删'],
    playbooks: ['git-rescue'],
  },
  {
    id: 'git-bisect-bug',
    category: 'git',
    subTool: 'Git',
    roles: ['frontend', 'backend', 'qa'],
    safety: 'modify',
    title: {
      zh: '二分查找精准定位引入 Bug 的提交',
      en: 'Binary Search Commits to Pinpoint Bug Origin (Bisect)',
    },
    summary: {
      zh: '在好版本与坏版本之间自动二分定位，最快几步锁定破坏功能的罪魁提交。',
      en: 'Run binary search between a known good commit and a bad commit to isolate the exact breaking commit.',
    },
    template: 'git bisect start {{BAD_REF}} {{GOOD_REF}}',
    params: [
      { key: 'BAD_REF', label: { zh: '有 Bug 的版本', en: 'Bad Ref' }, defaultValue: 'HEAD' },
      { key: 'GOOD_REF', label: { zh: '正常的历史版本', en: 'Good Ref' }, defaultValue: 'v1.0.0' },
    ],
    flags: [
      { flag: 'bisect start <bad> <good>', desc: { zh: '指定故障点和已知正常点，Git 自动检出中间提交供验证', en: 'Set bad and good bounds; Git checks out midpoint commits automatically' } },
    ],
    scenario: {
      zh: '测试反馈某个功能在两周内坏了但提交记录有上百条：每次验证后执行 git bisect good/bad，结束时执行 git bisect reset。',
      en: 'After testing each midpoint, run git bisect good or git bisect bad; finish with git bisect reset.',
    },
    tags: ['git', 'bisect', 'debug', 'bug', '定位bug', '二分查找'],
    playbooks: ['git-rescue'],
  },
  {
    id: 'git-clean-dryrun',
    category: 'git',
    subTool: 'Git',
    roles: ['frontend', 'backend', 'devops'],
    safety: 'safe',
    title: {
      zh: '预览将清理的未跟踪文件（Dry-Run 安全检查）',
      en: 'Preview Untracked Files Before Cleaning (Dry-Run)',
    },
    summary: {
      zh: '先预览会被 git clean 删除的未跟踪文件和目录，确认无误后再真正清理。',
      en: 'Dry-run git clean to see exactly which untracked files and directories would be removed.',
    },
    template: 'git clean -fdn',
    flags: [
      { flag: '-f', desc: { zh: '配合清理命令的强制选项（与 -n 同时使用时不会删除）', en: 'Force flag required by clean (harmless when combined with -n)' } },
      { flag: '-d', desc: { zh: '包含未跟踪的空目录/构建目录', en: 'Include untracked directories' } },
      { flag: '-n', desc: { zh: 'Dry-run 演练模式：只打印列表，绝不删除任何文件', en: 'Dry-run only: print what would be removed without deleting' } },
    ],
    scenario: {
      zh: '构建产物或测试临时文件散落工作区时，先用 -fdn 预览，确认无重要文件后再去掉 n 执行 git clean -fd。',
      en: 'Inspect untracked build artifacts before running git clean -fd.',
    },
    tags: ['git', 'clean', 'untracked', 'dry-run', '清理'],
  },
  {
    id: 'git-cherry-pick',
    category: 'git',
    subTool: 'Git',
    roles: ['frontend', 'backend'],
    safety: 'modify',
    title: {
      zh: '挑选单个修复提交合并到当前分支',
      en: 'Cherry-Pick a Specific Fix Commit',
    },
    summary: {
      zh: '将其他分支的某一条精准 Commit 复制应用到当前发布分支，并保留来源记录。',
      en: 'Apply a single commit from another branch onto the current branch while recording its origin.',
    },
    template: 'git cherry-pick -x {{COMMIT_HASH}}',
    params: [
      { key: 'COMMIT_HASH', label: { zh: '源提交哈希', en: 'Commit Hash' }, defaultValue: 'abc1234' },
    ],
    flags: [
      { flag: '-x', desc: { zh: '在提交说明末尾自动追加 "(cherry picked from commit ...)" 方便溯源', en: 'Append original commit hash reference to commit message for traceability' } },
    ],
    scenario: {
      zh: '仅把 main 分支的一个紧急 Bug 修复同步到 release/1.2 分支，而不带入其他未完成功能。',
      en: 'Backport a single bug fix commit to a release branch cleanly.',
    },
    tags: ['git', 'cherry-pick', 'hotfix', '挑选提交', '发布分支'],
  },

  // ==================== NVM / NODE / NPM / YARN / PNPM ====================
  {
    id: 'nvm-install-use',
    category: 'node',
    subTool: 'NVM',
    roles: ['frontend', 'backend', 'qa'],
    safety: 'modify',
    title: {
      zh: '使用 NVM 安装并切换项目指定 Node 版本',
      en: 'Install & Switch Node.js Version with NVM',
    },
    summary: {
      zh: '安装指定主版本 Node（如 22 LTS）并设为默认版本，避免新开终端版本回退。',
      en: 'Install a Node.js major version, switch to it immediately, and set it as default.',
    },
    template: 'nvm install {{NODE_VER}} && nvm use {{NODE_VER}} && nvm alias default {{NODE_VER}}',
    params: [
      { key: 'NODE_VER', label: { zh: 'Node 版本', en: 'Node Version' }, defaultValue: '22' },
    ],
    flags: [
      { flag: 'install', desc: { zh: '下载并安装对应版本的 Node.js（也可填 --lts）', en: 'Download and install the specified Node version (or --lts)' } },
      { flag: 'use', desc: { zh: '立即在当前 Shell 会话生效', en: 'Activate the version in the current shell' } },
      { flag: 'alias default', desc: { zh: '设为新终端默认启动版本', en: 'Persist as the default version for new shells' } },
    ],
    scenario: {
      zh: '多个老项目和新项目需要不同 Node 版本（如 16/18/20/22）时快速切换，若目录有 .nvmrc 可直接执行 nvm use。',
      en: 'Switch cleanly across projects needing different Node versions; if .nvmrc exists, run nvm use.',
    },
    tags: ['nvm', 'node', 'version', 'lts', '版本切换', '前端'],
  },
  {
    id: 'node-memory-oom',
    category: 'node',
    subTool: 'Node.js',
    roles: ['frontend', 'backend', 'devops'],
    safety: 'modify',
    title: {
      zh: '提升 Node.js 堆内存上限排查构建 OOM',
      en: 'Increase Node.js Heap Limit to Fix Build OOM',
    },
    summary: {
      zh: '通过 NODE_OPTIONS 调大 V8 老生代堆内存，解决前端打包或脚本 FATAL ERROR: heap out of memory。',
      en: 'Raise V8 max old-space heap size via NODE_OPTIONS to resolve JavaScript heap out of memory errors.',
    },
    template: 'NODE_OPTIONS="--max-old-space-size={{HEAP_MB}}" {{COMMAND}}',
    params: [
      { key: 'HEAP_MB', label: { zh: '内存上限 (MB)', en: 'Heap Limit (MB)' }, defaultValue: '4096' },
      { key: 'COMMAND', label: { zh: '构建/启动命令', en: 'Command' }, defaultValue: 'npm run build' },
    ],
    flags: [
      { flag: 'NODE_OPTIONS', desc: { zh: '自动传递给当前及所有子 Node 进程的环境变量', en: 'Propagated automatically to parent and child Node processes' } },
      { flag: '--max-old-space-size', desc: { zh: 'V8 堆内存上限（单位 MB，如 4096 表示 4GB）', en: 'V8 old-space memory cap in megabytes' } },
    ],
    scenario: {
      zh: 'CI/CD 打包 Vite/Webpack/Next.js 或运行大数据脚本报 heap out of memory 时应急与调优。',
      en: 'Fix Webpack/Vite/Next.js CI build crashes or large Node data scripts hitting default heap limits.',
    },
    tags: ['node', 'oom', 'memory', 'heap', '打包溢出', '内存'],
    playbooks: ['oom-memory'],
  },
  {
    id: 'node-inspect-cpu-heap',
    category: 'node',
    subTool: 'Node.js',
    roles: ['backend', 'frontend'],
    safety: 'safe',
    title: {
      zh: '开启 Node.js 远程调试与性能剖析端口',
      en: 'Start Node.js with Inspector Enabled for Debugging',
    },
    summary: {
      zh: '在本地回环地址开启 Inspector 协议，配合 Chrome DevTools 抓取 CPU Profile 和 Heap Snapshot。',
      en: 'Launch Node with Chrome DevTools inspector bound strictly to localhost for CPU/memory profiling.',
    },
    template: 'node --inspect=127.0.0.1:{{DEBUG_PORT}} {{ENTRY_FILE}}',
    params: [
      { key: 'DEBUG_PORT', label: { zh: '调试端口', en: 'Debug Port' }, defaultValue: '9229' },
      { key: 'ENTRY_FILE', label: { zh: '入口文件', en: 'Entry File' }, defaultValue: 'server.js' },
    ],
    flags: [
      { flag: '--inspect=127.0.0.1:9229', desc: { zh: '仅监听本机回环端口，安全防止调试端口暴露到公网', en: 'Bind inspector strictly to loopback so debug port is never exposed publicly' } },
    ],
    scenario: {
      zh: '排查 Node 服务内存泄漏或事件循环阻塞时，打开 chrome://inspect 连接分析堆栈快照。',
      en: 'Connect via chrome://inspect to diagnose memory leaks or event-loop stalls.',
    },
    safetyNote: {
      zh: '切勿在公网服务器绑定 0.0.0.0:9229，远程调试应通过 SSH 端口转发访问 127.0.0.1。',
      en: 'Never bind inspector to 0.0.0.0 on public servers; use SSH port forwarding to 127.0.0.1 instead.',
    },
    tags: ['node', 'inspect', 'debug', 'profiler', '内存泄漏', '调试'],
  },
  {
    id: 'npm-ci-clean',
    category: 'node',
    subTool: 'NPM',
    roles: ['frontend', 'backend', 'devops'],
    safety: 'modify',
    title: {
      zh: '严格按 Lock 文件干净安装依赖（CI/上线推荐）',
      en: 'Clean Deterministic Install via npm ci',
    },
    summary: {
      zh: '严格依据 package-lock.json 安装依赖，不改写锁文件，确保开发、测试与生产依赖 100% 一致。',
      en: 'Install exact dependency versions from package-lock.json without mutating lockfiles.',
    },
    template: 'npm ci --prefer-offline',
    flags: [
      { flag: 'ci', desc: { zh: '先清空 node_modules 再按 lockfile 精确还原，速度更快且可复现', en: 'Wipe node_modules and perform strict lockfile install' } },
      { flag: '--prefer-offline', desc: { zh: '优先命中本地缓存，减少网络波动导致的构建失败', en: 'Prefer cached packages to speed up installs' } },
    ],
    scenario: {
      zh: 'CI 流水线构建、或排查“本地正常、测试环境报错”的幽灵依赖版本漂移问题。',
      en: 'CI pipelines or eliminating "works on my machine" dependency drift.',
    },
    tags: ['npm', 'ci', 'install', 'lockfile', '依赖安装'],
  },
  {
    id: 'npm-explain-why',
    category: 'node',
    subTool: 'NPM',
    roles: ['frontend', 'backend', 'qa'],
    safety: 'safe',
    title: {
      zh: '排查某个依赖包为什么被安装及版本来源',
      en: 'Explain Why a Package Is Installed (Dependency Tree)',
    },
    summary: {
      zh: '追踪传递依赖链条，找出是哪个上游包引入了漏洞包或冲突版本。',
      en: 'Trace transitive dependency chains to find which parent package pulled in a specific version.',
    },
    template: 'npm explain {{PACKAGE}}',
    params: [
      { key: 'PACKAGE', label: { zh: '包名', en: 'Package Name' }, defaultValue: 'lodash' },
    ],
    flags: [
      { flag: 'explain', desc: { zh: '等同于 npm why，列出所有引用该包的父级依赖与版本约束', en: 'Alias for npm why; prints every ancestor depending on the package' } },
    ],
    scenario: {
      zh: '安全扫描报某个子依赖有 CVE 漏洞，或打包产物出现双份 React/lodash 时追查引入源头。',
      en: 'Audit CVE alerts in transitive dependencies or debug duplicate bundle copies.',
    },
    tags: ['npm', 'why', 'explain', 'dependency', '漏洞', '依赖冲突'],
  },
  {
    id: 'npm-audit-outdated',
    category: 'node',
    subTool: 'NPM',
    roles: ['frontend', 'backend', 'qa'],
    safety: 'safe',
    title: {
      zh: '只读扫描生产依赖的高危安全漏洞',
      en: 'Audit Production Dependencies for High-Severity Vulnerabilities',
    },
    summary: {
      zh: '仅检查线上运行时依赖（排除 devDependencies）的中高危 CVE，不自动修改 lockfile。',
      en: 'Scan runtime production dependencies for high/critical CVEs without modifying lockfiles.',
    },
    template: 'npm audit --omit=dev --audit-level={{LEVEL}}',
    params: [
      { key: 'LEVEL', label: { zh: '最低告警级别', en: 'Severity Level' }, defaultValue: 'high' },
    ],
    flags: [
      { flag: '--omit=dev', desc: { zh: '忽略开发构建工具，只关注真正上线运行的生产依赖', en: 'Skip devDependencies and audit runtime production packages only' } },
      { flag: '--audit-level', desc: { zh: '按 low/moderate/high/critical 控制非零退出码阈值', en: 'Fail only at or above specified severity level' } },
    ],
    scenario: {
      zh: '发版前安全合规自检，避免被纯开发工具的误报干扰。',
      en: 'Pre-release security check focused on actual runtime risk.',
    },
    tags: ['npm', 'audit', 'cve', 'security', '安全漏洞'],
  },
  {
    id: 'yarn-why-frozen',
    category: 'node',
    subTool: 'Yarn',
    roles: ['frontend', 'backend'],
    safety: 'safe',
    title: {
      zh: 'Yarn 排查依赖版本冲突与引入链路',
      en: 'Inspect Dependency Chain in Yarn (yarn why)',
    },
    summary: {
      zh: '快速定位 Yarn 项目中某个依赖包被哪些模块引用、占用了多少体积。',
      en: 'Show every dependency path that requires a given package in a Yarn workspace.',
    },
    template: 'yarn why {{PACKAGE}}',
    params: [
      { key: 'PACKAGE', label: { zh: '包名', en: 'Package Name' }, defaultValue: 'axios' },
    ],
    flags: [
      { flag: 'why', desc: { zh: '打印依赖树链路及不同版本并存的原因', en: 'Explain why a package and its versions exist in node_modules' } },
    ],
    scenario: {
      zh: '排查 Yarn 项目 TypeScript 类型冲突或打包重复引入问题；CI 安装请使用 yarn install --frozen-lockfile。',
      en: 'Debug duplicate versions or TS type conflicts; for CI installs use yarn install --frozen-lockfile.',
    },
    tags: ['yarn', 'why', 'dependency', '依赖排查', '前端'],
  },
  {
    id: 'pnpm-filter-frozen',
    category: 'node',
    subTool: 'PNPM',
    roles: ['frontend', 'backend', 'devops'],
    safety: 'modify',
    title: {
      zh: 'PNPM Monorepo 定向过滤执行子包脚本',
      en: 'Run Script in a Specific PNPM Monorepo Package',
    },
    summary: {
      zh: '在 Monorepo 中仅对目标子包及其依赖执行构建或测试，大幅缩短排查耗时。',
      en: 'Target a specific workspace package (and optionally its dependencies) for fast build/test.',
    },
    template: 'pnpm --filter {{PKG_NAME}}... {{SCRIPT}}',
    params: [
      { key: 'PKG_NAME', label: { zh: '子包名', en: 'Package Filter' }, defaultValue: '@app/web' },
      { key: 'SCRIPT', label: { zh: '脚本命令', en: 'Script' }, defaultValue: 'build' },
    ],
    flags: [
      { flag: '--filter <pkg>...', desc: { zh: '后缀 ... 表示同时包含该包依赖的内部共享包', en: 'Trailing ... includes workspace dependencies of the target package' } },
    ],
    scenario: {
      zh: '大型 Monorepo 本地只编译/测试单个前端应用或后端服务；排查依赖来源用 pnpm why <pkg>，清理无用缓存用 pnpm store prune。',
      en: 'Build/test a single app in a monorepo. Also useful: pnpm why <pkg> and pnpm store prune.',
    },
    tags: ['pnpm', 'monorepo', 'filter', 'workspace', '前端构建'],
  },
  {
    id: 'pnpm-store-prune',
    category: 'node',
    subTool: 'PNPM',
    roles: ['frontend', 'devops'],
    safety: 'modify',
    title: {
      zh: '清理 PNPM 全局存储中未被引用的旧依赖包',
      en: 'Prune Unreferenced Packages from PNPM Global Store',
    },
    summary: {
      zh: '安全回收本机或构建机上不再被任何项目引用的历史依赖缓存，释放数 GB 磁盘空间。',
      en: 'Reclaim disk space by removing orphaned packages from the global pnpm content-addressable store.',
    },
    template: 'pnpm store prune',
    flags: [
      { flag: 'store prune', desc: { zh: '仅删除引用计数为 0 的孤立包，不影响现有正常项目', en: 'Removes only unreferenced packages without breaking active projects' } },
    ],
    scenario: {
      zh: '开发机或 CI Runner 磁盘空间不足时快速安全清理 Node 依赖缓存。',
      en: 'Safely free gigabytes on dev machines or CI runners.',
    },
    tags: ['pnpm', 'prune', 'disk', 'cache', '清理缓存', '磁盘'],
    playbooks: ['disk-full'],
  },
];
