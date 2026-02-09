# SQLite Viewer

> 一款轻量级、现代化的 SQLite 数据库桌面查看工具

<div align="center">

![Version](https://img.shields.io/badge/version-0.1.0-blue)
![Tauri](https://img.shields.io/badge/Tauri-2.x-FFC131?logo=tauri)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript)
![License](https://img.shields.io/badge/license-MIT-green)

[English](./README_EN.md) | 简体中文

</div>

---

## 项目简介

SQLite Viewer 是一款基于 Tauri 框架开发的跨平台 SQLite 数据库管理工具，灵感来源于 TablePlus，但更加简洁实用。本应用专注于提供流畅的数据库浏览和查询体验，无需复杂配置即可快速上手。

### 为什么选择 SQLite Viewer？

- **轻量高效**：基于 Tauri 构建，体积小、资源占用低、启动迅速
- **美观现代**：使用 shadcn/ui 组件库，界面简洁、支持深色模式
- **功能全面**：涵盖数据查看、SQL 查询、连接管理等核心功能
- **完全本地**：所有数据均在本地处理，无需联网，保护隐私

---

## 核心功能

### 1. 数据库连接管理

- **文件选择**：支持通过文件对话框选择任意 `.db` 或 `.sqlite` 文件
- **连接历史**：自动保存历史连接记录，支持一键快速重连
- **连接信息**：显示当前连接的数据库名称和文件路径

### 2. 数据表浏览

- **表列表**：自动获取数据库中的所有表，支持搜索过滤
- **分页查看**：大表数据分页加载，避免一次性加载过多数据
- **数据编辑**：直接在表格中编辑单元格数据，修改即时保存
- **列信息**：显示表的列名和数据类型

### 3. SQL 查询编辑器

- **语法高亮**：基于 CodeMirror 6 的 SQL 语法高亮
- **智能提示**：
  - SQL 关键字自动补全
  - 表名智能提示
  - 列名智能提示
  - 函数提示（COUNT、SUM、AVG 等）
- **快速模板**：内置常用 SQL 查询模板，一键插入
- **查询历史**：记录最近执行的 SQL 查询，方便复用
- **快捷执行**：支持 `Cmd+Enter` 快捷键执行查询

### 4. 数据查看器

- **大字段查看**：超过 100 字符的字段自动触发代码查看器
- **JSON 查看器**：
  - 树状结构展示 JSON 数据
  - 支持展开/折叠节点
  - 语法高亮（字符串、数字、布尔值等）
  - 类型标签显示（Object、Array）
  - 一键复制 JSON 数据
- **代码查看器**：
  - 支持原始文本和格式化 JSON 切换
  - 字符数统计
  - 一键复制功能

### 5. 日志面板

- **实时日志**：记录所有数据库交互操作
- **详细信息**：显示 SQL 语句、执行时间、影响行数
- **可拖动调整**：支持上下拖动调整面板高度
- **折叠展开**：可一键收起/展开日志面板
- **日志级别**：支持 info、success、error、warning 四种级别
- **SQL 复制**：一键复制日志中的 SQL 语句
- **清空日志**：支持清空历史日志记录

### 6. 表格数据操作

- **快速筛选**：支持按列快速筛选数据
- **列类型显示**：显示每列的数据类型
- **分页导航**：支持翻页查看大量数据
- **状态栏**：显示当前表名、行数、查询耗时等信息

---

## 技术栈

| 类别 | 技术 | 说明 |
|------|------|------|
| **桌面框架** | [Tauri 2.x](https://tauri.app/) | 跨平台桌面应用框架 |
| **前端框架** | [React 18](https://react.dev/) | UI 框架 |
| **开发语言** | [TypeScript 5.6](https://www.typescriptlang.org/) | 类型安全 |
| **UI 组件** | [shadcn/ui](https://ui.shadcn.com/) | 高质量 React 组件 |
| **样式方案** | [Tailwind CSS](https://tailwindcss.com/) | 原子化 CSS |
| **状态管理** | [Zustand](https://zustand-demo.pmnd.rs/) | 轻量级状态管理 |
| **代码编辑** | [CodeMirror 6](https://codemirror.net/) | SQL 编辑器 |
| **数据库** | [Tauri SQL Plugin](https://v2.tauri.app/plugin/sql) | SQLite 支持 |
| **文件对话框** | [Tauri Dialog Plugin](https://v2.tauri.app/plugin/dialog) | 文件选择 |
| **数据持久化** | [Tauri Store Plugin](https://v2.tauri.app/plugin/store) | 连接历史存储 |
| **图标库** | [Lucide React](https://lucide.dev/) | 精美图标 |

---

## 开发指南

### 环境要求

- **Node.js**：>= 18.x
- **pnpm**：>= 8.x（推荐使用 pnpm）
- **Rust**：>= 1.70（Tauri 需要）
- **系统依赖**：
  - **macOS**：Xcode Command Line Tools
  - **Linux**：webkit2gtk-4.1, librust-openssl-dev
  - **Windows**：WebView2 Runtime（Windows 10/11 自带）

### 安装依赖

```bash
# 克隆项目
git clone https://github.com/your-username/sqlite-viewer.git
cd sqlite-viewer

# 安装前端依赖
pnpm install

# 安装 Rust 依赖（首次运行时自动安装）
```

### 开发模式

```bash
# 启动开发服务器
pnpm tauri dev
```

应用将在开发模式下启动，支持热重载。修改前端代码后自动刷新，修改 Rust 代码后自动重新编译。

### 构建生产版本

```bash
# 构建应用（会生成对应平台的安装包）
pnpm tauri build
```

构建产物位于 `src-tauri/target/release/bundle/` 目录。

### 项目结构

```
sqlite-viewer/
├── src/                        # 前端源代码
│   ├── components/             # React 组件
│   │   ├── ui/                 # shadcn/ui 基础组件
│   │   ├── CodeViewer.tsx      # 代码/JSON 查看器
│   │   ├── DataTable.tsx       # 数据表格
│   │   ├── JsonViewer.tsx      # JSON 树状查看器
│   │   ├── LogPanel.tsx        # 日志面板
│   │   ├── QueryEditor.tsx     # SQL 查询编辑器
│   │   ├── Sidebar.tsx         # 侧边栏
│   │   └── StatusBar.tsx       # 状态栏
│   ├── lib/                    # 工具库
│   │   ├── db.ts               # 数据库操作封装
│   │   ├── store.ts            # Zustand 状态管理
│   │   ├── storage.ts          # 持久化存储
│   │   └── types.ts            # TypeScript 类型定义
│   ├── App.tsx                 # 主应用组件
│   ├── main.tsx                # 应用入口
│   └── index.css               # 全局样式
├── src-tauri/                  # Tauri Rust 后端
│   ├── src/                    # Rust 源代码
│   ├── capabilities/           # 权限配置
│   ├── icons/                  # 应用图标
│   ├── Cargo.toml              # Rust 依赖配置
│   └── tauri.conf.json         # Tauri 配置文件
├── public/                     # 静态资源
├── package.json                # Node.js 依赖配置
├── tsconfig.json               # TypeScript 配置
├── tailwind.config.js          # Tailwind CSS 配置
└── vite.config.ts              # Vite 构建配置
```

### 常用命令

```bash
# 开发
pnpm tauri dev           # 启动开发模式

# 构建
pnpm tauri build         # 构建生产版本
pnpm tauri build --debug # 构建调试版本（更快）

# 代码检查
pnpm type-check          # TypeScript 类型检查
```

---

## 开源协议

本项目采用 [MIT License](./LICENSE) 开源协议。

### 使用规范

您可以自由地使用、修改和分发本软件，包括用于商业目的。但需遵守以下条件：

1. **版权声明**：在所有副本或实质性部分中包含版权声明
2. **免责声明**：软件按"原样"提供，不提供任何明示或暗示的保证
3. **责任限制**：作者不对任何索赔或损害负责

### 贡献指南

欢迎贡献代码！请遵循以下流程：

1. **Fork** 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 [Pull Request](https://github.com/your-username/sqlite-viewer/pulls)

### 代码规范

- **代码风格**：遵循 ESLint 和 Prettier 配置
- **提交信息**：使用清晰的提交信息（建议使用 Conventional Commits）
- **类型安全**：确保 TypeScript 类型正确，避免使用 `any`
- **组件设计**：保持组件单一职责，复用性优先

### 行为准则

- 尊重所有贡献者
- 欢迎不同观点和建设性反馈
- 专注于对社区最有利的事情

---

## 路线图

- [ ] 支持多数据库同时连接
- [ ] 数据导入/导出（CSV、JSON）
- [ ] SQL 查询历史持久化
- [ ] 表结构可视化编辑器
- [ ] 数据备份/还原功能
- [ ] 自定义主题配置
- [ ] 插件系统支持
- [ ] 多语言国际化

---

## 常见问题

### Q: 为什么选择 Tauri 而不是 Electron？

**A:** Tauri 相比 Electron 有以下优势：
- 更小的安装包体积（~10MB vs ~150MB）
- 更低的内存占用
- 更好的性能（使用系统原生 WebView）
- Rust 后端提供更好的安全性

### Q: 支持哪些操作系统？

**A:** 理论上支持所有主流桌面操作系统：
- **macOS**：10.15+
- **Windows**：Windows 10/11
- **Linux**：主流发行版（Ubuntu、Fedora、Debian 等）

### Q: 可以同时打开多个数据库吗？

**A:** 目前版本仅支持单个数据库连接。多数据库支持已在路线图中，将在后续版本中实现。

### Q: SQL 查询有限制吗？

**A:** 支持 SQLite 的所有标准 SQL 语法，包括：
- 数据查询（SELECT）
- 数据修改（INSERT、UPDATE、DELETE）
- 表结构操作（CREATE TABLE、ALTER TABLE）
- 索引管理（CREATE INDEX、DROP INDEX）
- 事务操作（BEGIN、COMMIT、ROLLBACK）

### Q: 数据安全性如何保障？

**A:** SQLite Viewer 设计理念：
- 完全本地运行，不收集任何数据
- 不联网，无远程服务器通信
- 不修改原始数据库文件（除非用户主动编辑）
- 连接历史仅存储本地路径信息


