# SQLite Viewer

> A lightweight, modern SQLite database desktop viewer tool

<div align="center">

![Version](https://img.shields.io/badge/version-0.1.0-blue)
![Tauri](https://img.shields.io/badge/Tauri-2.x-FFC131?logo=tauri)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript)
![License](https://img.shields.io/badge/license-MIT-green)

English | [简体中文](./README.md)

[Website](https://michaelooo.github.io/sqllite-view/) · [Download Latest](https://github.com/Michaelooo/sqllite-view/releases/latest)

</div>

---

## Introduction

SQLite Viewer is a cross-platform SQLite database management tool built with the Tauri framework, inspired by TablePlus but more streamlined and practical. This application focuses on providing a smooth database browsing and query experience without complex configuration.

### Why Choose SQLite Viewer?

- **Lightweight & Efficient**: Built with Tauri for small size, low resource usage, and fast startup
- **Modern & Beautiful**: Uses shadcn/ui components for a clean interface with dark mode support
- **Feature-Rich**: Covers core features including data viewing, SQL queries, and connection management
- **Completely Local**: All data is processed locally without internet connection, protecting your privacy

---

## Core Features

### 1. Database Connection Management

- **File Selection**: Select any `.db` or `.sqlite` file through the file dialog
- **Connection History**: Automatically saves connection history for one-click quick reconnect
- **Connection Info**: Displays the current database name and file path

### 2. Data Table Browsing

- **Table List**: Automatically retrieves all tables in the database with search filtering
- **Paginated View**: Large table data is loaded in pages to avoid loading too much data at once
- **Data Editing**: Edit cell data directly in the table, changes are saved immediately
- **Column Info**: Displays table column names and data types

### 3. SQL Query Editor

- **Syntax Highlighting**: SQL syntax highlighting based on CodeMirror 6
- **Smart Autocomplete**:
  - SQL keyword autocomplete
  - Table name suggestions
  - Column name suggestions
  - Function hints (COUNT, SUM, AVG, etc.)
- **Quick Templates**: Built-in common SQL query templates for one-click insertion
- **Query History**: Records recently executed SQL queries for easy reuse
- **Quick Execution**: Support `Cmd+Enter` shortcut to execute queries

### 4. Data Viewer

- **Large Field Viewer**: Fields over 100 characters automatically trigger code viewer
- **JSON Viewer**:
  - Tree structure display for JSON data
  - Expand/collapse nodes
  - Syntax highlighting (strings, numbers, booleans, etc.)
  - Type labels (Object, Array)
  - One-click copy of JSON data
- **Code Viewer**:
  - Switch between raw text and formatted JSON
  - Character count statistics
  - One-click copy functionality

### 5. Log Panel

- **Real-time Logs**: Records all database interaction operations
- **Detailed Info**: Displays SQL statements, execution time, and affected rows
- **Resizable**: Supports dragging up/down to adjust panel height
- **Collapse/Expand**: One-click collapse/expand log panel
- **Log Levels**: Supports info, success, error, warning levels
- **SQL Copy**: One-click copy SQL statements from logs
- **Clear Logs**: Support clearing historical log records

### 6. Table Data Operations

- **Quick Filter**: Filter data by column
- **Column Type Display**: Shows data type for each column
- **Pagination Navigation**: Navigate through large amounts of data
- **Status Bar**: Displays current table name, row count, query time, etc.

---

## Tech Stack

| Category | Technology | Description |
|----------|-----------|-------------|
| **Desktop Framework** | [Tauri 2.x](https://tauri.app/) | Cross-platform desktop app framework |
| **Frontend Framework** | [React 18](https://react.dev/) | UI framework |
| **Language** | [TypeScript 5.6](https://www.typescriptlang.org/) | Type safety |
| **UI Components** | [shadcn/ui](https://ui.shadcn.com/) | High-quality React components |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) | Utility-first CSS |
| **State Management** | [Zustand](https://zustand-demo.pmnd.rs/) | Lightweight state management |
| **Code Editor** | [CodeMirror 6](https://codemirror.net/) | SQL editor |
| **Database** | [Tauri SQL Plugin](https://v2.tauri.app/plugin/sql) | SQLite support |
| **File Dialog** | [Tauri Dialog Plugin](https://v2.tauri.app/plugin/dialog) | File selection |
| **Data Persistence** | [Tauri Store Plugin](https://v2.tauri.app/plugin/store) | Connection history storage |
| **Icons** | [Lucide React](https://lucide.dev/) | Beautiful icons |

---

## Development Guide

### Requirements

- **Node.js**: >= 18.x
- **pnpm**: >= 8.x (pnpm recommended)
- **Rust**: >= 1.70 (Required by Tauri)
- **System Dependencies**:
  - **macOS**: Xcode Command Line Tools
  - **Linux**: webkit2gtk-4.1, librust-openssl-dev
  - **Windows**: WebView2 Runtime (Built-in on Windows 10/11)

### Install Dependencies

```bash
# Clone the project
git clone https://github.com/Michaelooo/sqllite-view.git
cd sqllite-view

# Install frontend dependencies
pnpm install

# Rust dependencies will be auto-installed on first run
```

### Development Mode

```bash
# Start development server
pnpm tauri dev
```

The app will start in development mode with hot reload. Frontend changes trigger auto-refresh, Rust changes trigger auto-recompilation.

### Build Production Version

```bash
# Build app (generates platform-specific installers)
pnpm tauri build
```

Build artifacts are located in the `src-tauri/target/release/bundle/` directory.

### Project Structure

```
sqlite-viewer/
├── src/                        # Frontend source code
│   ├── components/             # React components
│   │   ├── ui/                 # shadcn/ui base components
│   │   ├── CodeViewer.tsx      # Code/JSON viewer
│   │   ├── DataTable.tsx       # Data table
│   │   ├── JsonViewer.tsx      # JSON tree viewer
│   │   ├── LogPanel.tsx        # Log panel
│   │   ├── QueryEditor.tsx     # SQL query editor
│   │   ├── Sidebar.tsx         # Sidebar
│   │   └── StatusBar.tsx       # Status bar
│   ├── lib/                    # Utility libraries
│   │   ├── db.ts               # Database operations wrapper
│   │   ├── store.ts            # Zustand state management
│   │   ├── storage.ts          # Persistent storage
│   │   └── types.ts            # TypeScript type definitions
│   ├── App.tsx                 # Main app component
│   ├── main.tsx                # App entry point
│   └── index.css               # Global styles
├── src-tauri/                  # Tauri Rust backend
│   ├── src/                    # Rust source code
│   ├── capabilities/           # Permissions config
│   ├── icons/                  # App icons
│   ├── Cargo.toml              # Rust dependencies
│   └── tauri.conf.json         # Tauri config
├── public/                     # Static assets
├── package.json                # Node.js dependencies
├── tsconfig.json               # TypeScript config
├── tailwind.config.js          # Tailwind CSS config
└── vite.config.ts              # Vite build config
```

### Common Commands

```bash
# Development
pnpm tauri dev           # Start dev mode

# Build
pnpm tauri build         # Build production version
pnpm tauri build --debug # Build debug version (faster)

# Type checking
pnpm type-check          # TypeScript type check
```

---

## FAQ

### Q: Which operating systems are supported?

**A:** Theoretically supports all major desktop operating systems:
- **macOS**: 10.15+
- **Windows**: Windows 10/11
- **Linux**: Mainstream distributions (Ubuntu, Fedora, Debian, etc.)

### Q: Can I open multiple databases at the same time?

**A:** The current version only supports a single database connection. Multi-database support is on the roadmap and will be implemented in future versions.

### Q: Are there any limitations on SQL queries?

**A:** Supports all standard SQLite syntax, including:
- Data queries (SELECT)
- Data modification (INSERT, UPDATE, DELETE)
- Table structure operations (CREATE TABLE, ALTER TABLE)
- Index management (CREATE INDEX, DROP INDEX)
- Transaction operations (BEGIN, COMMIT, ROLLBACK)

### Q: How is data security ensured?

**A:** SQLite Viewer design philosophy:
- Runs completely locally, collects no data
- No internet connection, no remote server communication
- Does not modify original database files (unless user actively edits)
- Connection history only stores local path information

---

## License

This project is licensed under the [MIT License](./LICENSE).
