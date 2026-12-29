# Spese Amazon

[English](README.md) · **Italiano**

Estensione per Chrome che legge i tuoi ordini su Amazon e mostra quanto hai speso: in totale, per anno e per categoria.

![Il riepilogo: una frase con il totale, una tabella di categorie per anno e l'elenco degli articoli](docs/screenshot-it.png)

*Ordini inventati.*

L'interfaccia è in italiano se Chrome è in italiano, altrimenti in inglese.

## Paesi

| Sito | Valuta | Stato |
|---|---|---|
| amazon.it | € | Verificato su un account reale |
| amazon.de, amazon.es, amazon.fr | € | Sperimentale |
| amazon.co.uk | £ | Sperimentale |
| amazon.com | $ | Sperimentale |

**Sperimentale** vuol dire che nessuno ha ancora verificato i totali su un account reale: l'estensione è stata provata solo su pagine simulate. Prima di fidarti confronta qualche ordine con Amazon, soprattutto quelli con un rimborso o un buono regalo. Se un ordine contiene una voce che l'estensione non riconosce, un avviso sotto il totale dice quale: apri una segnalazione con quel testo, senza dati personali.

Il paese si sceglie accanto al titolo. Ognuno ha i suoi ordini e il suo totale; paesi diversi non vengono mai sommati. Le pagine di Amazon possono essere in italiano, inglese, tedesco, spagnolo o francese.

## Installazione

Non è nel Chrome Web Store, quindi si carica a mano:

1. Premi **Code > Download ZIP** in questa pagina ed estrai il file in una cartella che terrai.
2. Apri `chrome://extensions` e attiva **Modalità sviluppatore** in alto a destra.
3. Premi **Carica estensione non pacchettizzata** e scegli la cartella che contiene `manifest.json`.
4. Accedi al tuo sito Amazon come fai di solito.
5. Premi l'icona dell'estensione, scegli il paese, poi premi **Analizza i miei ordini**. Fuori dall'Italia, la prima volta Chrome chiede il permesso di accedere a quel sito.

**Per aggiornarla**, sostituisci i file nella stessa cartella e premi il pulsante di ricarica nella scheda dell'estensione. Non rimuovere l'estensione e non spostare la cartella: per Chrome sarebbe un'estensione nuova, senza i tuoi dati.

## Privacy

- Gli ordini sono salvati in `chrome.storage.local`, solo in questo profilo di Chrome. Non ci sono server, account o statistiche d'uso, e niente viene sincronizzato.
- Può accedere a `https://www.amazon.it` e, solo se lo consenti quando Chrome lo chiede, al sito Amazon dell'altro paese che hai scelto. Lì apre le pagine dei tuoi ordini in una scheda, come faresti tu.
- Il manifest vieta alle pagine dell'estensione e alla sua parte in background di fare richieste di rete (`connect-src 'none'`).
- Non legge mai password o dati di pagamento. Accesso e controlli di sicurezza li completi tu, sulla pagina di Amazon.
- **Altro > Cancella i dati salvati** elimina tutto, per tutti i paesi. Lo fa anche la disinstallazione.

Da cosa non può proteggerti: gli ordini salvati non sono cifrati, quindi chi può usare il tuo account del computer o il tuo profilo di Chrome può vederli. Lo stesso vale per i file CSV che esporti.

## Come funziona la scansione

L'estensione apre una scheda di Amazon in secondo piano e la usa in due fasi:

1. **Lista ordini**, un anno alla volta: data, totale e prodotti. I primi totali compaiono subito.
2. **Dettaglio di ogni ordine**: prezzi dei singoli articoli, buoni regalo e rimborsi. È la fase più lunga, perché apre una pagina per ordine con una pausa di 1-2 secondi fra l'una e l'altra.

Puoi chiudere il riepilogo e usare altre schede, ma lascia aperti Chrome e la scheda di Amazon. Se la scansione si interrompe, **Riprendi** continua da dove era arrivata. Se Amazon chiede l'accesso o un controllo di sicurezza, completalo nella sua scheda: la scansione riparte da sola.

**Aggiorna** legge gli ordini nuovi e ricontrolla quelli degli ultimi 90 giorni, per i rimborsi arrivati dopo.

## Come si legge il riepilogo

La tabella incrocia categorie e anni: più la cella è scura (chiara con il tema scuro), più hai speso. Premi un anno, una categoria o una cella per filtrare la frase in alto e l'elenco degli articoli. Premi di nuovo, o usa **Mostra tutto**, per tornare indietro. Da tastiera: Tab per entrare nella tabella, frecce per muoverti, Invio per filtrare, Esc per togliere il filtro.

## Come sono calcolati gli importi

- **Speso** = totale dell'ordine + parte pagata con buoni regalo - rimborsi. La casella in alto esclude i buoni regalo.
- Spedizione e sconti sono divisi fra gli articoli in proporzione al prezzo.
- Un rimborso pari al prezzo di un solo articolo è attribuito a quell'articolo, altrimenti è diviso fra tutti.
- L'anno è quello dell'ordine, anche se il rimborso è arrivato dopo.
- Restano fuori ordini annullati, acquisti digitali e abbonamento Prime.

Se qualcosa può rendere il totale inesatto (ordini non letti, resi senza importo), sotto la frase con il totale compare un link agli avvisi.

## Categorie

La categoria è ricavata dal titolo del prodotto, quindi qualcuna sarà sbagliata. Se la cambi nell'elenco, la scelta vale per tutti gli acquisti dello stesso prodotto e resta salvata; per qualche secondo puoi premere **Annulla**. Per correggerne molti insieme, filtra o cerca e usa **Sposta tutti in**.

Le parole chiave sono in `src/lib/keywords.js`, divise per lingua. Gli elenchi tedesco, spagnolo e francese sono nuovi e non sono stati provati su acquisti reali.

## Sviluppo

```
npm install
npm test
```

| File | Contenuto |
|---|---|
| `src/parser.js` | Lettura delle pagine Amazon: è il file da aggiornare se Amazon cambia il sito |
| `src/background.js` | Scansione, pause, ripresa |
| `src/lib/markets.js` | I siti Amazon che può leggere |
| `src/lib/` | Categorie, calcoli, CSV, salvataggio |
| `dashboard/` | Pagina di riepilogo |
| `_locales/` | Testi dell'interfaccia, inglese e italiano |
| `tests/` | Test su pagine simulate |

## Licenza

Codice: [MIT](LICENSE). Il carattere Archivo è sotto [SIL Open Font License](dashboard/archivo-OFL.txt).

È un progetto indipendente, non affiliato ad Amazon né approvato da Amazon. Amazon è un marchio di Amazon.com, Inc. o delle sue affiliate.
