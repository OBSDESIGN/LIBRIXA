# Librixa

Desktop book editor built with **Vite + React** and packaged with **Tauri** (Windows-focused workflow).

## Author

- **Omar Ben Sabyh** — [Instagram: @OMARAMMOR78](https://www.instagram.com/OMARAMMOR78/)
- Contact: bensabyh.comune.roma@gmail.com
- Project by **OBS DESIGN**

## Screenshots

### Workspace (canvas / editor area)
![Librixa workspace](docs/screenshots/canvas-workbook.png)

### Dashboard
![Librixa dashboard](docs/screenshots/dashboard.png)

## Getting started (Windows)

1. Install **Node.js** (LTS) from https://nodejs.org
2. Run `INSTALLA.bat` (or `npm install`)
3. Run `AVVIA_LIBRIXA.bat` / `npm run dev` for the web app, or use Tauri commands below for the desktop app

App data is stored locally (IndexedDB). Use **backup / restore (JSON)** from the home screen when needed.

## Status

This project is under active development. Before relying on a build, run install/build locally and verify on your machine.

## Features (overview)

- UI inspired by a modern design system (palette, typography, tabs, pills, etc.)
- Page preview (side-by-side spreads) and “full book” view (all spreads, including cover)
- Inline editing on the preview (click text, Enter for new paragraph, Esc to close)
- Sections list with drag & drop
- Special pages: front matter, copyright, dedication (pre-filled options)
- Multiple styles, fonts, hyphenation support
- Export to **DOCX**, **PDF**, and **EPUB3** (with cover and TOC) for Kindle workflows (validate EPUB with EPUBCheck/Kindle Previewer before publishing)
- Import from home: `.docx` (Heading 1 = chapter), `.epub`, `.txt`, `.md` (chapters, cover, metadata where possible)
- Rich text shortcuts in content: `**bold**`, `*italic*`, `## subtitle`, `> quote`, `- list`, `1. numbered list`
- Automatic table of contents page and running headers (where applicable)
- Chapter opening styles in preview/PDF (e.g. “Giant number”, “Modern editorial”, “Elegant curtain”)
- Chapters vs subchapters behavior (chapter starts on a new page when numbered; subchapter continues in flow)
- DOCX import recognizes parts/chapters/subtitles, preface/copyright hints, bold/italic
- Front cover styles and many dedication presets
- Book templates from home (blank, novel, essay, manual, cookbook, poetry, dictionary, kids, memoir, travel diary, thesis, etc.)

## Notes and limitations

- No rich formatting toolbar beyond the supported shortcuts in some flows; no automatic print index in the same way as some DTP tools; no publisher logo editing; no bleed/hardcover tooling in-app.
- PDF export uses standard PDF fonts (Times/Helvetica/Courier) in the current implementation; DOCX/EPUB reference fonts by name. Validate final EPUB before uploading to stores (e.g. KDP).
- KDP margin guidelines in `src/lib/kdp.js` should be verified against current Amazon/KDP documentation.

## Tauri (desktop)

See [TAURI_WINDOWS.md](TAURI_WINDOWS.md) for prerequisites, `tauri:dev`, `tauri:build`, and configuration notes.

## License

Add a license file (e.g. MIT) if you plan to publish this repository publicly under a specific license.