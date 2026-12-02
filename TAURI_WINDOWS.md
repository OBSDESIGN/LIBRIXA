# Librixa - Setup Tauri (Windows)

Questa cartella è stata configurata per Tauri v2 (wrapper desktop della web app Vite/React esistente).

## Prerequisiti (da installare sulla macchina di build)
1. **Node.js LTS** (già usato dal progetto)
2. **Rust (stable)** via rustup: https://rustup.rs/
   - dopo l'installazione verifica: `rustc -V` e `cargo -V`
3. **Microsoft Visual Studio C++ Build Tools** (o Visual Studio)
   - includi il workload: **"Sviluppo di applicazioni desktop con C++"**
4. **WebView2 Runtime** (normalmente già presente su Windows 10/11)
5. (Consigliato) Riavvia il terminale dopo aver installato Rust/Build Tools.

## Verifica ambiente
```powershell
node -v
npm -v
rustc -V
cargo -V
```

## Installazione dipendenze progetto
```powershell
npm install
```

## Sviluppo desktop (Tauri + Vite dev server)
```powershell
npm run tauri:dev
```
- Avvia il frontend Vite (`http://localhost:5173`) e apre la finestra Tauri.
- La prima esecuzione può richiedere tempo (download/compilazione dipendenze Rust).

## Build eseguibile/installatore Windows
```powershell
npm run tauri:build
```
Output atteso in: `src-tauri/target/release/bundle/`

> Nota: la prima build può richiedere diversi minuti.

## Configurazione principale
- `src-tauri/tauri.conf.json`
  - `identifier`: `com.librixa.app` (modificabile)
  - finestra: 1280x900 (min 1024x720)
  - `devUrl`: `http://localhost:5173`
  - `frontendDist`: `../dist`
  - comandi pre-dev/pre-build: `npm run dev` / `npm run build`
- `src-tauri/capabilities/default.json`
  - `core:default`, `dialog:default` (+ open/save), `fs:default` (+ read/write file/testo)
  - scope FS limitato a cartelle utente comuni (`$HOME`, `$DESKTOP`, `$DOCUMENT`, `$DOWNLOAD`)
- `src-tauri/icons/`: icone generate (puoi rigenerarle con `npx tauri icon public/logo.png --fit contain`)

## Integrazione nativa (web + desktop)
- Rilevamento ambiente Tauri con fallback web (`src/lib/platform.js`)
- Export PDF/DOCX/EPUB: in desktop usa dialogo nativo di salvataggio; nel browser usa download
- Backup JSON: salvataggio e apertura nativa in desktop (con fallback web)
- Backup automatico su file: supporto nativo Tauri (path) e File System Access API nel browser (quando disponibile)
- Import libri e selezione file via `<input type="file">` restano compatibili anche nel WebView Tauri

## Note
- L'app usa storage browser (IndexedDB/localStorage) nel contesto WebView: i dati restano locali sul dispositivo.
- Plugin Tauri integrati: `tauri-plugin-dialog`, `tauri-plugin-fs` (oltre a `tauri-plugin-log` in debug).
- Se aggiungi altre API native, aggiorna capability, dipendenze Rust/npm e codice frontend in modo mirato (minimo privilegio).
- Per distribuzione: valuta firma del codice (code signing) per ridurre avvisi SmartScreen.
- Rust non risulta installato nell'ambiente usato per questa configurazione, quindi `tauri dev/build` non è stato eseguito qui; la struttura e la configurazione sono pronte. Il build web (`npm run build`) è stato verificato con successo dopo le modifiche.
