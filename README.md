# AI Control Room

Desktop application for governing multiple AI systems.
Native window with cockpit-style interface, drag & drop modules, mouse interaction.

## Prerequisites

- **Rust 1.75+** — https://rustup.rs
- **Node.js 18+** — https://nodejs.org
- **Tauri CLI** — `cargo install tauri-cli --version "^2"`
- **Windows**: Visual Studio Build Tools, WebView2 runtime

## Setup

```bash
cd ai-control-room
npm install
```

## First run (Windows)

Tauri requires an icon file on Windows. Generate one from any PNG:

```bash
npx tauri icon path/to/image.png
```

Or create icons/ folder manually with a valid icon.ico.

## Run (development)

```bash
cargo tauri dev
```

First build takes a few minutes (compiling Rust + Tauri). Subsequent runs are fast.

## Build (production)

```bash
cargo tauri build
```

## Usage

| Shortcut | Action |
|----------|--------|
| `a` | Open module picker |
| `?` | Show keyboard shortcuts |
| `click x` | Close a module |
| `double-click title` | Maximize / restore |
| `right-click` | Context menu (Close, Maximize, Duplicate, Color) |
| `drag title bar` | Reposition module |
| `drag corner` | Resize module |
| `Ctrl+S` | Save file (in file manager) |
| `Esc` | Close picker / overlay |

## Features

- Composable module grid (drag, drop, resize)
- Module color accents (cyan, purple, amber, green, blue, red)
- Layout presets (Cockpit, Overview, Dev, Clear)
- Save / Load custom layouts with exact positions
- 6 real panels: Missions, Step Runner, Model Registry, Event Log, Dev Console, File Manager
- Clickable sub-tabs per panel
- Toast notifications
- Shortcut overlay
- Context menu on right-click
- Maximize module (double-click or button)
- Backend logging (tracing) to terminal + JSON file
- File manager with editor, line numbers, CRUD

## Available Modules

| Module | Status | Description |
|--------|--------|-------------|
| missions | Real | Mission list from YAML files |
| step-runner | Real | Step grid with Config sub-tab |
| models | Real | Model registry table |
| events | Real | Event log stream |
| dev-console | Real | Backend log viewer |
| files | Real | File browser + editor |
| output | Placeholder | AI model response viewer |
| artifacts | Placeholder | Artifact browser |
| inspector | Placeholder | Run/step inspector |
| replay | Placeholder | Run replay |
| compare | Placeholder | Model comparison |

## Project Structure

```
ai-control-room/
  src/                    React frontend
  src-tauri/              Tauri backend (Rust)
  crates/                 Rust domain crates
    acr-domain/           Mission, Step, Policy, ModelDef
    acr-registry/         YAML loaders
    acr-engine/           AI adapters (stub)
    acr-execution/        Mission runner (stub)
    acr-storage/          SQLite (stub)
    acr-telemetry/        Audit/replay (stub)
  missions/               Mission YAML definitions
  models/                 Model YAML definitions
  instructions/           Versioned instruction files
  data/logs/              Runtime logs (gitignored)
```
