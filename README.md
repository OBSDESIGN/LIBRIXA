# Librixa

<p align="center">
  <img src="public/librixa-logo.png" alt="Librixa logo" width="180" />
</p>

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-Windows-blue.svg)](#)
[![Made with Tauri](https://img.shields.io/badge/built%20with-Tauri%20%2B%20React-24C8DB.svg)](https://tauri.app)

**Librixa** is a desktop book editor (Vite + React, packaged with Tauri) for writing and exporting books to **DOCX**, **PDF**, and **EPUB3**. Designed for authors who want a focused, offline-friendly workflow.

> Project by **OBS DESIGN** — created by **Omar Ben Sabyh**.

## Author & contact

- **Omar Ben Sabyh** — Instagram: [@OMARAMMOR78](https://www.instagram.com/OMARAMMOR78/)
- Email: bensabyh.comune.roma@gmail.com

## Screenshots

### Workspace (canvas / editor)
![Librixa workspace](docs/screenshots/canvas-workbook.png)

### Dashboard
![Librixa dashboard](docs/screenshots/dashboard.png)

## Download

- **Releases (installers):** check the [GitHub Releases](https://github.com/OBSDESIGN/LIBRIXA/releases) page for downloadable builds (when published).
- If no release is available yet, build from source (see below).

## Getting started (Windows)

### Run from source (web dev)
1. Install **Node.js** (LTS) from https://nodejs.org
2. In the project folder:
   ```powershell
   npm install
   npm run dev
   ```

### Desktop app (Tauri)
See [TAURI_WINDOWS.md](TAURI_WINDOWS.md) for full prerequisites (Rust, VS Build Tools, WebView2). Then:
```powershell
npm install
npm run tauri:dev
```

Build a Windows installer:
```powershell
npm run tauri:build
```
Output is typically under `src-tauri/target/release/bundle/`.

App data is stored locally (IndexedDB). Use **backup / restore (JSON)** from the home screen when needed.

## Features (overview)

- Page preview (side-by-side spreads) and full-book view
- Inline editing on the preview (click text, Enter for new paragraph, Esc to close)
- Sections list with drag & drop; special pages (front matter, copyright, dedication)
- Multiple styles, fonts, hyphenation; export to **DOCX**, **PDF**, **EPUB3** (validate EPUB before store uploads)
- Import: `.docx` (Heading 1 = chapter), `.epub`, `.txt`, `.md`
- Markdown-like shortcuts in content: `**bold**`, `*italic**`, `## subtitle`, `> quote`, `- list`, `1. numbered list`
- Templates for different book types (novel, essay, manual, poetry, etc.)

## Notes & limitations

- PDF export uses standard PDF fonts in the current build; DOCX/EPUB reference fonts by name.
- Always validate EPUB output (e.g. EPUBCheck / Kindle Previewer) before publishing to retailers.
- KDP margin rules in `src/lib/kdp.js` should be verified against current Amazon KDP docs.

## Contributing

Contributions, bug reports, and feature ideas are welcome!

- Open an [issue](https://github.com/OBSDESIGN/LIBRIXA/issues) to report bugs or propose features.
- For code changes: fork the repo, create a branch, run the app locally, then open a Pull Request with a clear description.

Please keep changes focused and test basic flows (import, edit, export) when possible.

## Community

- Questions or feedback? Open a GitHub issue.
- Follow updates via the repository **Releases** and commit history.

## License

This project is licensed under the **MIT License** — see [LICENSE](LICENSE).