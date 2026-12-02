# LIBRIXA
Windows: 1) installa Node.js (nodejs.org) 2) INSTALLA.bat 3) AVVIA_LIBRIXA.bat. Dati in IndexedDB; backup/ripristino JSON dalla home.

## Stato: NON testato
Mai eseguiti `npm install` / `npm run build`: provali e segnala gli errori.

## Funzioni
UI basata sul design system del CRM caricato (palette, Inter/Poppins, bottoni, tab, pillole). Anteprima a pagine affiancate e "Libro intero" (tutte le doppie pagine, con copertina). PNG/JPEG nella pagina copyright. Home stile Netflix con copertine importabili; editor direttamente sull'anteprima (clic sul testo, Invio = nuovo paragrafo, Esc = chiudi); lista sezioni con drag & drop; frontespizio, copyright e dedica come pagine speciali precompilate; 8 stili, 14 font, sillabazione; export DOCX, PDF ed EPUB3 (con copertina e indice) per Kindle.

## Limiti
Niente grassetto/corsivo/elenchi, indice automatico nel libro stampato, logo editore, bleed/hardcover. Il PDF usa i font standard PDF (Times/Helvetica/Courier), non incorpora i font scelti; DOCX ed EPUB li citano per nome. L'EPUB non è stato validato con EPUBCheck né con Kindle Previewer: validalo prima di caricarlo su KDP. Margini minimi KDP in `src/lib/kdp.js` da verificare sulle pagine ufficiali.

Importa libro dalla home: .docx (stile Titolo 1 = capitolo), .epub, .txt, .md; capitoli, copertina e metadati vengono precompilati.
Stili: **grassetto**, *corsivo*, '## ' sottotitolo, '> ' citazione, '- ' elenco, '1. ' numerato. Indice automatico (pagina 'Indice') e intestazioni correnti.

Stili con apertura capitolo originale: Numero gigante, Editoriale moderno, Sipario elegante (visibili in anteprima e PDF).
Capitolo = numerato (apre su pagina nuova); Sottocapitolo = solo titolo, senza numero, continua nel testo (Titolo 2 in DOCX).
Import DOCX: riconosce parti, capitoli, sottotitoli, prefazione/copyright, grassetto/corsivo. Frontespizi: 10 stili. Dediche: 55 preimpostate.
Modelli (home > Nuovo libro): vuoto, romanzo, saggio, manuale, ricettario, poesie, dizionario, ragazzi, memorie, diario di viaggio, tesi.
