# Changelog

All notable changes to **MacroHard Todo** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.5.1] - 2026-12-16

全面清理老仓库链接与旧品牌名、重做 macOS 毛玻璃风格分段控件与下拉菜单，并优化内置更新加速源自动兜底逻辑。

### Changed
- **全自动内置更新加速 + 失败兜底**：移除关于页的手动加速源配置项；下载安装包默认走内置 Cloudflare 加速源，若加速源异常则自动无缝回退 GitHub 官方直连。
- **全面清理旧仓库链接与名称**：将桌面端关于页、移动端资料页、官网、Agent Bridge 与构建脚本中全部 `lei-ctyh/MacroHardTodo` 链接和 `MacroHard Todo` 展示名称统一替换为 `wayner6/ATodoList` 与 `ATodoList`（保留内部存储 Key 不变，无缝继承现有数据与密码）。
- **macOS 毛玻璃风格设置控件重构**：重做设置页所有分段切换器（主题、通透度、字体大小、列表密度等）为内凹磨砂轨道 + 悬浮圆角滑块；将设置页全部 9 处原生 Windows 下拉框替换为自定义毛玻璃悬浮弹出菜单 `GlassSelect`。

## [0.5.0] - 2026-12-16

正式更名为 **ATodoList**，Windows 支持静默覆盖更新并自动重启，内置专属更新加速源（免用户手动配置），修复字体大小调节无效与透明桌面小组件深色壁纸可读性问题。

### Added
- **正式更名为 ATodoList**：桌面端窗口标题、标题栏、托盘、安装包名称、手机端应用名与关于页全面统一为 `ATodoList`（底层数据存储 ID 保持不变，现有数据无缝保留）。
- **Windows 一键静默覆盖更新并自动重启**：下载并校验 `SHA256SUMS.txt` 后，自动静默覆盖安装（`/S`）、退出旧进程并在更新完成后自动重启新版，无需手动卸载或点击安装向导；同时优化 GitHub Actions 发布流程，确保每次发版均自动生成校验文件并公开。
- **内置专属更新加速源（开箱即用）**：默认接入 `https://atodolist-update.wayne3602.workers.dev/` 加速下载安装包，检查更新优先直连 GitHub API 并在失败时自动回退镜像，普通用户无需任何配置。
- **桌面小组件一键明暗文字反色**：在桌面小组件顶栏新增 ☀️/🌙 一键切换按钮，并为透明模式增强文字描边/光晕对比度，解决 0 透明度下深色壁纸看不清的问题。

### Fixed
- **修复桌面端字体大小调节不生效**：修正 `styles-frosted.css` 中 `.task-title`、`.settings-row-title`、`.settings-row-desc` 等选择器类名，切换「小 / 标准 / 大」字号立即全局生效。

## [0.4.5] - 2026-12-16

全端支持改动后立即自动同步，桌面端新增快速添加属性栏并修复建议面板对齐，手机端全面优化默认启动页、设置入口、类别排序与毛玻璃卡片滑动体验，并新增国内更新加速源设置。

### Added
- **全平台改动后立即自动同步**：在 `@macrohard-todo/core` 中新增数据变更后的即时自动同步（0.6 秒微防抖合并连续编辑，同步期间的新改动自动顺延补推），增删改任务后无需再手动点同步。
- **桌面端快速添加快捷工具栏**：在 `QuickAdd` 输入框下方新增所属列表、截止日期、提醒时间、重要标星与添加按钮，与移动端体验对齐。
- **更新加速源设置（国内可选）**：桌面端与移动端设置页均新增「更新加速源」开关与自定义 HTTPS 代理前缀（仍强制校验官方 `SHA256SUMS.txt` 指纹），解决国内直连 GitHub 下载更新缓慢的问题。

### Fixed
- **移动端启动默认页与导航优化**：修复启动默认页为「我的一天」时未自动进入的问题，打开软件直接进入「我的一天」；顶部操作栏新增显眼的设置齿轮图标；侧边栏类别顺序统一调整为与桌面端完全一致（我的一天 → 任务 → 明天 → 重要 → 计划内 → 日历 → 全部 → 已完成）。
- **移动端毛玻璃卡片背面透字修复**：`SwipeableTaskCard` 背面左滑/右滑按钮在静止时完全透明隐藏，仅在滑动手势触发时平滑浮现，彻底消除透字干扰并完整保留左右滑操作。
- **桌面端「暂无建议」错位修复**：为 `SuggestionPanel` 空状态补齐 `.empty-inner` 居中容器，修复标题与说明文字横向错位。

## [0.4.4] - 2026-12-15

修复桌面端 CI 构建测试缺少移动端加密依赖包的问题，并完善 GitHub Release 自动公开与仓库链接配置。

### Fixed
- **修复桌面端 CI 测试依赖缺失**：在根 `package.json` 的 `devDependencies` 中补充 `@noble/hashes` 与 `@noble/ciphers`，确保仅执行根 `npm ci` 的 Windows / Linux / macOS 打包任务也能顺利通过共享 MHT1 加密黄金向量测试。
- **完善自动发布流程**：在 `.github/workflows/release.yml` 中修正剩余仓库链接，并在全平台产物校验完成后自动取消草稿状态公开 Release。

## [0.4.3] - 2026-12-15

手机端（iOS & Android）全页面毛玻璃视觉统一、新增启动默认页面设置，并正式补齐与桌面端互通的 WebDAV MHT1 端到端加密（Argon2id + AES-256-GCM）。

### Added
- **手机端 WebDAV 端到端加密（MHT1）全端互通**：在 `apps/mobile` 接入纯 TypeScript 的 `@noble/hashes`（`argon2idAsync`）与 `@noble/ciphers`（AES-256-GCM）并注册为默认 MHT1 加密引擎，通过共享黄金向量字节级校验，同步页面正式开放 AES-256 端到端加密开关，实现 Windows / macOS / Linux / Android / iOS 全平台加密同步互通。
- **手机端全页面毛玻璃画布统一**：为任务列表页（无自定义壁纸/配色时）、任务详情页、搜索页、同步页与小组件快速添加页全面接入 `GlassCanvas` 柔和渐变画布。
- **手机端新增「启动默认页面」设置**：支持设置启动默认进入「我的一天 / 计划内 / 日历 / 所有任务 / 记住上次页面」，与桌面端体验一致。

## [0.4.2] - 2026-12-15

修复 GitHub Actions 云端打包 Android APK 缺少 CMake 3.31.6 的构建环境问题，完整发布全平台毛玻璃新版。

### Fixed
- **修复 Android 云端打包环境**：在 `release.yml` 与 `mobile-release.yml` 中自动安装 Android SDK `cmake;3.31.6`，解决 React Native 0.88 编译失败问题，并同步修正 Release 说明中的 iOS 侧载文档链接。

## [0.4.1] - 2026-12-15

Android 与 iOS 手机端同步升级为桌面端同源「毛玻璃通透风」视觉系统与可视化外观自定义面板。

### Added
- **手机端（iOS & Android）「毛玻璃通透风」全面同步**：重构 `usePalette()` 色板并引入 `GlassCanvas` 柔和渐变画布，首页、设置页与任务卡片全面升级为 16px/18px 圆角磨砂玻璃卡片（支持浅色与深色双模式）。
- **手机端设置页新增 5 项实时外观定制**：支持与桌面端完全一致的画布氛围色（冷雾蓝 / 极光紫 / 暖阳米 / 清新青 / 纯净灰）、6 种全局强调色、3 档毛玻璃通透度、3 档字体大小与 3 档列表密度实时调节，并将移动端关于页仓库链接同步更新为 `wayner6/ATodoList`。

## [0.4.0] - 2026-12-15

桌面端全新「毛玻璃通透风」UI 重构、一体化无边框顶栏与可视化外观/启动设置面板，以及全端数据安全、WebDAV 同步并发与跨端稳定性全面修复。

### Added
- **桌面端「毛玻璃通透风」UI 全面重构（浅色 + 深色双模式）**：采用冷雾柔和渐变画布、三栏独立悬浮 20px 圆角毛玻璃面板、玻璃卡片与宝石蓝发光选中态，全面升级按钮、圆角、复选框、分段胶囊、弹窗、设置页与极细滚动条视觉细节。
- **一体化无边框毛玻璃顶栏与 Windows 11 原生圆角**：移除生硬的原生系统标题栏，改为融于毛玻璃画布的定制透明顶栏（支持拖动、双击最大化与圆角窗口控制按钮），并为 Windows 11 无边框窗口启用 `DWMWCP_ROUND` 原生四角圆角。
- **侧栏底部显眼设置入口与 8 项全新个性化设置**：在左侧栏底部直接提供显眼的设置按钮（并支持 `Ctrl+,` 快捷键）；新增画布氛围色（冷雾蓝 / 极光紫 / 暖阳米 / 清新青 / 纯净灰）、毛玻璃通透度（轻柔 / 标准 / 强透）、6 种全局强调色、3 档字体大小、3 档列表密度、关闭按钮行为（缩小到托盘 / 直接退出）、启动默认页面（支持记住上次页面）与启动时静默缩到托盘。
- **应用内更新源切换**：自动更新检查与下载源指向 `wayner6/ATodoList` GitHub Releases，后续版本可在软件内直接一键检查、校验并覆盖升级。

### Fixed
- **核心存储与 WebDAV 同步防丢数据**：修复 `syncNow` 同步期间本地编辑被旧快照覆盖的问题；修复 412 冲突重试丢弃 `If-Match` 导致并发覆写的问题；为 `store`、桌面 Rust `storage.rs` 及移动端 `mobileAdapter.ts` 增加串行写锁与安全原子替换（含 Windows `.bak` 回滚防双删）；托盘退出及直接关闭窗口前强制 `flushSave()` 落盘。
- **安全与隐私加固**：修复 TS 日志与 agent-bridge URL 脱敏正则遇邮箱 `@` 截断导致密码明文泄露的问题；为 Microsoft Graph 分页 `next_link` 增加 `https://graph.microsoft.com/` 域名白名单校验；更新器限制重定向域名、仅在 SHA-256 校验通过后启动安装器并对下载进度 IPC 节流；收紧桌面端 CSP。
- **跨端逻辑与细节修复**：修复重复任务复活软删除子步骤、`nextOccurrenceOnOrAfter` 绕过总次数上限、Graph 导入 UTC 时区偏移、DST 切换日标签错位、农历腊八/除夕月份匹配、小组件 Timeline 计数与事件渲染、事件已过期分组无法折叠、React `listen()` 清理竞态、系统深浅色联动、移动端后台同步等待落盘与小组件冷启动就绪、agent-bridge 日程语义/HTTP 会话清理/notes 清空，以及官网 Demo 重复规则与脚本参数解析问题。

## [0.3.0] - 2026-12-14

日历视图与待办/日程语义分家、双端桌面小组件、明天规划与我的一天顺延、中国法定工作日重复、Markdown 备注、应用内安全更新与移动端全面对齐及 Fluent 2 体验精修。

### Added
- **日历时间看板与清单周历排期（Timeblocking）（#9）**：双端新增「日历」跨清单时间看板（月视图 / 周时间轴 / 混合议程列表），统一同时展示全部清单的日程与带排期/时段待办，支持**清单主题色条映射**、顶栏独立「已结束」回顾开关（默认开启，一键隐藏已完成待办与已过去日程）、底部/新建栏 **`[日程 | 待办]`** 切换、中国农历与法定节假日/调休角标、快速年月选择与返回今天；新增独立于截止日期的待办**专注时间块（`Task.timeblock`）**——桌面端各个清单与待办视图右上角提供「周历排期」入口，一键在列表旁展开全高周日历分栏，直接将当前清单的待办拖入 30 分钟吸附时间轴（默认 60 分钟，虚线预览）、跨天/跨时段拖拽、拖拽底边按 15 分钟调时长、原地勾选完成或拖回列表取消排块；桌面端（Fluent 浮层「开始时间 + 专注时长」选择器）与移动端任务详情均支持设置/清除「安排时段」并跨端同步。
- **待办与日程语义分家（`Task.kind`）与清单并排切换**：明确区分**待办**（按日期管理与勾选完成）与**日程**（支持单日时间段、跨天范围、全天模式与重要标星）；所有自定义清单、默认「任务」清单、「重要」与「全部」视图右上角均提供 **`[待办 | 日程]`** 分段切换（互不混排，日程按日期时间线展示含可折叠「已过去」分组，且底部快速添加栏自动切换为 `+ 添加日程` 归属当前清单）；右键/长按菜单完整对齐日程语义并支持「移至今天 / 移至明天 / 选择日期」等距快捷改期；「我的一天」与「明天」以对称可折叠的「今日日程 / 今日任务」（及明日对应分组）呈现。
- **「明天」规划与「我的一天」未完成顺延（#11）**：支持在「我的一天」中原地切换「今天 / 明天」视图（含明日建议面板），新增「我的一天」未完成任务次日顺延模式（关闭 / 提示 / 自动）与已逾期任务自动纳入开关。
- **中国法定工作日重复规则（#7）**：内置中国大陆法定节假日与调休补班日历表（未覆盖年份自动回退至标准周一至周五），重复任务支持按真实放假与调休日期自动计算下一周期。
- **任务备注 Markdown 渲染与编辑（#8）**：桌面端与移动端支持安全 Markdown 备注预览与编辑（纯文本存储、XSS 过滤，支持标题、列表、粗斜体、行内/多行代码块、引用与安全链接）。
- **桌面端悬浮小组件与 Android 桌面小组件（#10）**：PC 桌面端新增独立悬浮小组件窗口（支持置顶 / 贴桌面、迷你月历、实时状态同步、托盘与设置快捷开关）；Android 新增「我的一天」任务列表、快速添加与进度统计 3 种原生桌面小组件。
- **应用内版本检测与安全更新下载（#4）**：桌面端与移动端新增应用内检查更新；桌面端支持校验 GitHub Release `SHA256SUMS.txt` 后自动下载安装包，Linux AppImage 构建流水线自动嵌入 `gh-releases-zsync` 增量更新元数据并发布 `.zsync` 文件。
- **Fluent 2 双端完成音效、移动端分级震动与 SVG 空态插画**：桌面端升级 Web Audio 物理建模铝板琴任务与步骤完成音；移动端接入 `expo-audio`（纯播放、零录音权限）提供同源 WAV 提示音，并新增独立「触觉震动反馈」开关（按完成 / 选择 / 轻交互分级震动）；移动端日历与各任务列表新增 Fluent 2 风格双色 SVG 空态插画。

### Changed
- **移动端全面对齐桌面端与 Fluent 2 交互规范**：补齐移动端标签搜索/快速新建与多自定义提醒管理（与桌面端 `TaskDetail` 行为一致）；日程日期选取改为直观的纯两步区间点选；全端底部抽屉统一四档高度规范（打开/关闭自动收起键盘与背景输入焦点）；「今天 / 明天」切换改为原地丝滑过渡动画；Android `versionCode` 升级至 `3` 并新增原生小组件 R8 ProGuard 保留规则。
- **桌面端侧栏与设置页升级**：左侧边栏支持折叠为 44px 紧凑图标栏；桌面设置页重构为 Fluent 2 双栏卡片布局。

### Fixed
- **修复 Android 15+ 输入框被输入法遮挡与列表滑动手势冲突（#24）**：全端 `KeyboardAvoidingView` 统一适配 Android 15+ Edge-to-Edge `behavior="padding"`；`QuickAddBar` 打开选择器前主动失焦并锁定编辑态避免键盘与抽屉重叠；`ReanimatedSwipeable` 收紧水平滑动触发阈值并配合 RNGH `FlatList` 与长按手势约束，解决多任务上下滚动卡顿与误触发左右滑的问题。
- **修复移动端提醒、日程与详情体验细节**：消除时间滚轮与日期网格高度跳动、统一自定义提醒删除与会话恢复状态、并在日程详情中隐藏不适用的子步骤与类型切换入口。

## [0.2.3] - 2026-12-07

移动端体验与性能优化、双端步骤调序及桌面端高 DPI 任务栏角标修复。

### Added
- **移动端「我的一天」建议面板（#5）**：新增 `SuggestionSheet`，复用共享内核 `myDaySuggestionGroups`（已逾期 / 今天 / 稍后 / 最近添加分组），支持一键 `+` 加入「我的一天」、直接勾选完成或点击查看详情，支持按住顶部拖动条在**半屏 ↔ 全屏**间丝滑伸缩与下拉关闭；同时为「我的一天」补齐日期副标题与空态悬浮「建议」胶囊入口。
- **双端任务步骤调序（#6）**：桌面端 `TaskDetail` 接入 `@dnd-kit` 步骤拖拽句柄并在 `...` 菜单补充「上移 / 下移」；移动端 `TaskDetailScreen` 新增 `DraggableStepList` 拖拽句柄支持直接上下拖拽重排步骤；补充 `packages/core/tests/steps.test.ts` 覆盖步骤调序与 `mergeDB` 跨端同步。
- **双语官网与统一工程质量门禁**：上线双语项目官网与交互式 Demo，建立统一脱敏结构化日志规范（`@macrohard-todo/core` + Rust 轮转 `logs/app.log`）、渐进式覆盖率门禁与 `npm run verify` / `npm run check:release` 一键发版自检。

### Fixed
- **移动端大量待办卡顿（#2）**：将任务列表页与搜索页从全量渲染 `ScrollView` 升级为虚拟化 `FlatList`；`SwipeableTaskCard` 引入 `React.memo` 与稳定回调签名；新增 `QuickAddBar` 隔离快速添加输入态避免打字重渲染列表；`DraggableTaskList` 通过 `requestAnimationFrame` 合并布局测量；`mobileAdapter` 缓存目录与当日备份状态减少重复原生文件 I/O。
- **Windows PC 桌面端任务栏角标在多分辨率/DPI 下的偏移问题（#3）**：通过 Win32 `GetSystemMetricsForDpi(SM_CXSMICON, dpi)`（隐藏/最小化时回退查询 `Shell_TrayWnd` DPI）生成系统期望的精确像素尺寸，修复 `draw_badge_text` 字形墨水盒水平/垂直居中偏移，并在 `WindowEvent::ScaleFactorChanged` 与托盘恢复显示时自动按最新 DPI 重绘角标（附 Rust `badge_tests` 单测覆盖 `16/20/24/28/32px`）。

## [0.2.2] - 2026-12-03

Windows 桌面端启动稳定性热修复。

### Fixed
- **桌面端全局快捷键冲突导致启动闪退**：修复 Windows 11 等环境下，当 `Ctrl+Alt+T` 已被其他软件（如 QQ 等）占用时，`apps/desktop/src-tauri/src/lib.rs` 在 `.setup()` 中注册全局热键失败触发 panic 导致主窗口闪一下即退出的问题；同时为系统托盘初始化增加非致命降级（无托盘时关闭窗口直接退出，避免无法唤回），并新增 `%APPDATA%\com.macrohardtodo.app\startup.log` 启动日志与 panic 落盘以便排查现场问题。

## [0.2.1] - 2026-12-02

Android 正式包启动崩溃修复、AI Agent Bridge npm 一键接入与全端双语演示素材更新。

### Fixed
- **Android 正式包 R8 启动崩溃**：新增 Expo Config Plugin（`apps/mobile/plugins/withAndroidProguardRules.js`），在 `expo prebuild --clean` 时自动向 `proguard-rules.pro` 写入 `RoomDatabase`、`WorkDatabase_Impl`、`ListenableWorker` 与 `androidx.startup.Initializer` 的 keep 规则，修复 Android Release 包在 R8 full mode 下因 `NoSuchMethodException: androidx.work.impl.WorkDatabase_Impl.<init>` 导致启动即闪退的问题。
- **移动端后台任务模块容错**：为 `apps/mobile/src/sync/backgroundSync.ts` 增加原生 `ExpoTaskManager` 模块缺失兜底，保证在 Expo Go 或旧版开发包中前台功能与同步依然正常可用。

### Changed
- **AI Agent Bridge 发布为独立 npm 包（`macrohard-todo-mcp`）**：`apps/agent-bridge` 更名为 `macrohard-todo-mcp` 并配置为零运行时依赖的公开 npm 包（同时提供 `macrohard-todo-mcp`、`todo-mcp` 与 `todo` 命令）；应用内「AI Agent 接入」弹窗与 `docs/ai-agent-bridge.md` 默认引导升级为 `npx -y macrohard-todo-mcp` 免源码构建一行接入；Release CI 新增可选 `publish-npm` 任务（配置 `NPM_TOKEN` 时随 `v*` tag 自动发包）。
- **双语 README 与全端视觉素材**：补齐桌面端（含原创矢量壁纸、14 套主题面板与 `npx` MCP 弹窗）与移动端（我的一天、任务详情、深色计划内）中英文高清截图及核心交互演示 GIF。

## [0.2.0] - 2026-12-02

多端协同与 AI Agent 生态大版本更新。

### Added
- **移动端 App（Android / iOS）**：基于 Expo SDK 58 + React Native 落地完整移动端应用，支持全部智能视图、列表/分组管理与拖拽排序、滑动任务卡片、滚轮日期/时间/提醒/重复选择器、备注页与附件、个人资料与头像同步、以及基于 `expo-background-task` 的 WebDAV 后台同步；接入 GitHub Releases 自动发布 Android APK 与 iOS 未签名 IPA（并计入 `SHA256SUMS.txt`），同时保留手动 `mobile-build.yml` / `mobile-release.yml` 流水线与文档（`docs/mobile-dev-build.md`）。
- **AI Agent 桥接（CLI / MCP）**：新增 `apps/agent-bridge`（`@macrohard-todo/agent-bridge`），提供 `todo` CLI 与 `todo-mcp`（stdio / HTTP）MCP 服务器，经 WebDAV 协同维护待办、调度提醒及确认式创建列表/分组，配套完整指南（`docs/ai-agent-bridge.md`）。
- **软件内 AI Agent 接入引导**：桌面端与移动端「设置 → 同步与数据」新增 **AI Agent 接入** 入口，自动检测 WebDAV 就绪状态、一键跳转同步配置、支持「MCP 客户端 / CLI · 环境变量」双分页脱敏配置一键复制或系统分享。
- **中英文双语国际化（i18n）**：共享内核、桌面端（含系统托盘与 Rust 错误文案）与移动端全面支持简体中文与英文，自动识别操作系统语言并支持在设置中实时切换。
- **通知提醒与角标**：跨桌面端与移动端统一本地提醒调度与多种应用图标角标模式（我的一天 / 今天及已逾期 / 关闭）。
- **列表分组拖拽排序**：桌面端与移动端均支持列表分组拖拽重排并跨端同步。

### Changed
- **全新原创品牌 Logo 与矢量壁纸管道**：全端更换为全新蓝色折带对勾原创矢量 Logo（保留 `packages/assets/logo.svg` 矢量源并重生成桌面与移动端全套图标）；14 套内置壁纸升级为原创矢量 SVG（桌面横屏矢量 + 移动端竖屏 1800×3200 WebP），桌面端通过 Vite 白名单插件隔离移动端冗余资源。
- **Monorepo 架构与工程卫生**：抽离 `@macrohard-todo/core` 并按 `domain/store/sync/theme/i18n` 子域组织；对齐 `apps/desktop/src` 分层与组件分组；抽离根 `tsconfig.base.json`，使用 Vitest 3.2 `test.projects` 统一编排全仓单测；补齐 CI 对 `agent-bridge` 与 `core` 隔离检查的覆盖，清理移动端异常根依赖与无用 Tauri 移动图标。
- **同步设置精简**：默认隐藏尚未就绪的端到端加密开关（仅对历史已开启加密的用户保留关闭入口）。

### Fixed
- 修复移动端列表重命名弹窗样式不统一、后台同步任务加载时机与并发 `syncNow` 竞态问题。
- 修复桌面端侧边栏分组拖拽视觉反馈与列表拖拽不一致的问题。
- 修复 Release CI 草稿发布重复创建及 `gh release` 校验和上传参数问题。

## [0.1.0] - 2026-11-27

首个公开版本发布。

### Added
- **核心任务管理**：自定义列表、列表分组与拖拽排序、固定默认「任务」清单、子步骤（支持勾选进度与「提升为任务」）、截止日期/时间、系统通知提醒、重要星标、重复规则（含工作日/自定义/逾期一键跳转当前周期）、标签、本地附件与备注。
- **智能视图**：我的一天（含欢迎卡片与右侧可开合「建议」面板）、重要、计划内（按已逾期 / 今天 / 明天 / 接下来 5 天 / 以后分组）、全部（按列表分组）、已完成（独立归档与恢复）。
- **高频交互**：任务右键菜单（含移动到列表自适应子菜单与快捷键 `Ctrl+T` / `Ctrl+D` / `Delete`）、列表右键菜单、全局搜索、底部快速添加栏、系统托盘与全局快捷键 `Ctrl+Alt+T`。
- **主题与暗色模式**：浅色 / 深色 / 跟随系统三种模式；14 套 CC0 高清实景摄影壁纸 + 14 套纯色主题 + 本地自定义图片；暗色模式下纯色主题自动转为深灰底 + 主题前景强调色，壁纸主题采用深灰半透明磨砂胶囊与中性强调色。
- **独立设置中心**：个人资料（自定义昵称/副标题/头像）、常规偏好（新任务位置、星标置顶、完成提示音、删除确认、每周起始日、智能列表显隐与自动隐藏空列表、今天到期自动进我的一天）、开机自启、关闭最小化到托盘、自动清理已完成任务。
- **数据主权与同步迁移**：本地自动保存、最近 21 天每日备份、JSON / CSV 导入导出；WebDAV 多端同步（坚果云 / Nextcloud / 群晖预设、时间戳合并、墓碑删除、可选 AES-256-GCM 端到端加密）；Microsoft To Do 一键迁移向导（Microsoft Graph 设备码登录）。
- **工程与发版流水线**：GitHub Actions CI（前端类型检查/单测/构建 + 三平台 Rust 检查）与多平台 Release CD（Windows NSIS 中文安装向导 & 便携 zip、macOS arm64/x64 DMG、Linux AppImage/DEB、SHA256 校验），新增 `npm run bump` 一键版本号同步脚本。
