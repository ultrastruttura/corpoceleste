import type { Locale } from "./locales";

const it = {
  meta: {
    title: "Corpoceleste — maglie e stampe serigrafate a mano, Bergamo",
    description:
      "Corpoceleste a Nembro (BG): maglie serigrafate, shopper e stampe d’artista a un colore, a mano. Edizioni limitate, non print-on-demand. Spedizione Italia e UE.",
  },
  home: {
    title: "Maglie e stampe serigrafate a mano",
    lede: "Corpoceleste: serigrafia d’artista a un colore, stampata a mano a Nembro / Bergamo. Maglie serigrafate, shopper, stampe ed edizioni limitate — pezzi numerati, non print-on-demand. Spedizione in Italia e in Europa.",
    stageAlt: "Corpoceleste — stampa serigrafica olografica",
  },
  nav: {
    main: "Principale",
    shop: "Shop",
    artists: "Artisti",
    news: "News",
    workshops: "Corsi",
    bio: "Bio",
    contact: "Contatti",
    cart: "Carrello",
    menu: "Menu",
    language: "Lingua",
    skip: "Vai al contenuto",
    tagline: "Serigrafie d’autore",
    brandMark: "Corpoceleste",
    brandWord: "Corpoceleste",
  },
  footer: {
    studio: "Studio",
    subscribe: "Iscriviti",
    made: "Made in Bergamo.",
    social: "Social",
    terms: "Condizioni",
    privacy: "Privacy",
    cookies: "Cookie",
    account: "Area",
  },
  newsletterPopup: {
    title: "Iscriviti alla newsletter!",
    body: "NIENTE SPAM, promesso — solo aggiornamenti sui nuovi drop!",
    close: "Chiudi",
  },
  shop: {
    soldOut: "Esaurite",
    soldBadge: "Esaurito",
    preorderBadge: "Pre-order",
    lowStockBadge: "In esaurimento",
  },
  product: {
    size: "Taglia",
    add: "Aggiungi al carrello",
    sold: "Esaurita.",
    sizeOut: "Esaurita",
    stockLeft: (n: number) => (n === 1 ? "1 pezzo" : `${n} pezzi`),
    preorder: "Pre-order. Spedizione quando la stampa è pronta.",
    lowStock: "Pochi pezzi rimasti.",
    reprint: "Richiedi ristampa",
    printOne: "Serigrafia, un colore",
    vatIncluded: "Prezzo IVA inclusa",
    compositionLabel: "Come da etichetta cucita sul capo.",
    sizeChart: "Tabella taglie",
    sizeGuideLink: "Guida alle taglie",
    sizeChest: "A. Larghezza",
    sizeLength: "B. Lunghezza",
    sizeSleeve: "C. Manica",
    sizeUnit: "cm",
    sizeChartNote:
      "Misure del capo disteso, in centimetri. A = larghezza da cucitura a cucitura sotto le ascelle (non la circonferenza). Confronta con una maglia che ti sta. Se l’etichetta cucita indica una composizione diversa da quella in pagina, vale l’etichetta.",
    careGuideAlt: "Guida al lavaggio della maglia serigrafata Corpoceleste",
    galleryPrev: "Foto precedente",
    galleryNext: "Foto successiva",
    shipLine: "Spedizione in Italia e in Europa — costo calcolato in checkout.",
    /** Alt SEO commerciale: tipo + opera + artista + keyword vendita. */
    imageAlt: (kind: "shirt" | "print" | "shopper" | "edition", title: string, artist: string) => {
      const withArtist = artist && artist !== title;
      if (kind === "print") {
        return withArtist
          ? `Stampa d'artista «${title}» di ${artist}, edizione limitata Corpoceleste Bergamo`
          : `Stampa d'artista «${title}», edizione limitata Corpoceleste Bergamo`;
      }
      if (kind === "shopper") {
        return withArtist
          ? `Shopper serigrafata «${title}» di ${artist}, stampa a mano Corpoceleste Bergamo`
          : `Shopper serigrafata «${title}», stampa a mano Corpoceleste Bergamo`;
      }
      if (kind === "edition") {
        return withArtist
          ? `Edizione d'artista «${title}» di ${artist}, serigrafia a mano Corpoceleste Bergamo`
          : `Edizione d'artista «${title}», serigrafia a mano Corpoceleste Bergamo`;
      }
      return withArtist
        ? `Maglia serigrafata «${title}» di ${artist}, arte indossabile cotone stampata a mano a Bergamo — Corpoceleste`
        : `Maglia serigrafata «${title}», arte indossabile cotone stampata a mano a Bergamo — Corpoceleste`;
    },
    imageAltDetail: (base: string, n: number) => `${base} — dettaglio ${n}`,
    colors: {
      Nero: "Nero",
      Viola: "Viola",
    } as Record<string, string>,
    /** Composizione fibrosa (reg. UE 1007/2011): chiave in italiano, resa per lingua. */
    compositions: {
      "100% cotone": "100% cotone",
      "100% cotone biologico": "100% cotone biologico",
    } as Record<string, string>,
  },
  cart: {
    title: "Carrello",
    empty: "Il carrello è vuoto.",
    total: (n: number) => `Totale ${n} €`,
    totalLabel: "Totale",
    remove: "Rimuovi",
    close: "Chiudi",
    checkout: "Checkout",
    sizeOf: (title: string) => `Taglia ${title}`,
    qtyDown: "Diminuisci quantità",
    qtyUp: "Aumenta quantità",
    shipping: "Spedizione",
    shippingLater: "calcolata in seguito",
    viewPage: "Apri pagina carrello",
    sizeUnavailable: "Questa taglia non è più disponibile: scegline un’altra o rimuovi la riga.",
  },
  checkout: {
    title: "Checkout",
    empty: "Il carrello è vuoto.",
    shippingTitle: "Due parole sulle spedizioni",
    shippingBody:
      "Dietro questo shop c’è una sola persona: progetto, stampo, imballo e spedisco tutto io, a mano. Le spedizioni partono due volte a settimana e il codice di tracking ti arriva appena il pacco è affidato al corriere, quindi non sempre in giornata. Rispondo alle email appena posso, in genere entro qualche giorno lavorativo. Se ti serve il pacco per una data precisa, scrivimi prima di ordinare e ti dico se è fattibile.",
    termsLead: "Ho letto i tempi di spedizione e le ",
    termsLink: "condizioni di vendita",
    termsTail: ", recesso e garanzia inclusi.",
    vatIncluded: "Prezzi in euro, IVA inclusa. La spedizione è calcolata con Sendcloud per Italia e Unione europea.",
    payObligation: "Premendo il pulsante concludi un ordine con obbligo di pagamento.",
    readPrivacy: (privacy: string) => `Ho letto l’${privacy}.`,
    privacyLink: "informativa privacy",
    shipTo: "Spedizione",
    deliveryCourier: "Spedizione a domicilio",
    deliveryPickup: "Ritiro a mano zona Bergamo — 0 €",
    deliveryPickupNote:
      "Ci mettiamo d’accordo su luogo, giorni e orari compatibili con gli impegni di entrambi. Dopo l’ordine ti scrivo.",
    shipCountry: "Paese",
    shipZip: "Codice postale",
    italy: "Italia",
    europe: "Europa",
    shippingQuoteLoading: "Calcolo spedizione…",
    shippingQuoteError: "Spedizione non disponibile per questo paese o codice postale. Controlla o scrivimi.",
    shippingQuoteNeedZip: "Scegli il paese e il codice postale (Italia o UE) per calcolare la spedizione.",
    shippingPickupReady: "Ritiro a mano · 0,00 €",
    paypal: "PayPal",
    paypalBack: "Torna a Corpoceleste",
    payTitle: "Scegli il pagamento",
    methodPaypal: "PayPal (carta) / Apple Pay / Google Pay",
    applePay: "Apple Pay",
    googlePay: "Google Pay",
    bank: "Bonifico",
    bankNote:
      "L’importo da bonificare include merce e spedizione (stessa quote Sendcloud di PayPal). Invia il modulo: ti arriva subito una email con IBAN, importo e il numero d’ordine da scrivere in causale. L’ordine si conclude quando arriva il pagamento: fino ad allora il pezzo non è riservato.",
    bankAmountDue: "Importo da bonificare",
    bankAmountOfWhichShip: "di cui spedizione",
    name: "Nome e cognome",
    email: "Email",
    phone: "Telefono (facoltativo)",
    address: "Indirizzo (via e numero)",
    city: "Città",
    province: "Provincia / regione (facoltativo)",
    notes: "Note",
    sendOrder: "Ordine con obbligo di pagamento",
    unlockPay: "Accetta condizioni e privacy, completa i dati e (se spedisci) attendi il calcolo spedizione.",
  },
  account: {
    title: "Area personale",
    authTitle: "Accesso",
    loading: "Caricamento…",
    authStatus: "Verifica del link in corso…",
  },
  forms: {
    name: "Nome",
    email: "Email",
    message: "Messaggio",
    notes: "Note",
    send: "Invia",
    subscribe: "Iscriviti",
    newsletterEmail: "Email newsletter",
    privacy: "informativa privacy",
    privacyCheck: (privacy: string) => `Ho letto l’${privacy}.`,
    newsletterCheck: (privacy: string) =>
      `Voglio ricevere la newsletter. Ho letto l’${privacy}.`,
    privacyLead: "Ho letto l’",
    newsletterLead: "Voglio ricevere la newsletter. Ho letto l’",
    privacyTail: ".",
  },
  contact: {
    title: "Contatti",
    previousShop: "Shop precedente, 2012–2019.",
    paintings: "Pittura e progetti paralleli di Andrea Baldelli.",
    linksTitle: "Contatti e social",
    pastTitle: "Vecchi progetti",
    photoAlt: (name: string) =>
      `${name}, serigrafo Corpoceleste — studio di serigrafia artistica e maglie stampate a mano a Bergamo`,
  },
  workshops: {
    title: "Corsi",
    introTitle: "",
    intro:
      "Oltre all’aspetto pratico di stampa mi è sempre interessata la parte didattica della tecnica: insegno serigrafia da poco dopo aver iniziato a stampare, più o meno in tutta Italia e anche all’estero.\n\nSe vuoi partecipare a un mio corso di serigrafia controlla qui sotto la lista di quelli in programma, oppure iscriviti alla LISTA D’ATTESA tramite il form: quando raggiungiamo un certo numero di persone ne organizziamo uno nel mio studio a Bergamo.\n\nSe invece sei un’associazione, una scuola, una serigrafia, una galleria d’arte o comunque hai uno spazio a disposizione e vuoi organizzare un corso nella tua città, contattami nell’altro form (ORGANIZZAZIONE WORKSHOP) e ne parliamo.",
    waitlist: "Lista d’attesa",
    waitlistBody:
      "Workshop nel mio studio a Bergamo: fammi sapere che sei interessata/o, quando ho un certo numero di persone in attesa vi scrivo e fissiamo una data (un sabato o una domenica)",
    onSite: "Organizzazione workshop",
    onSiteBody:
      "Scrivimi per organizzare un workshop nella tua città. Ho una versione portatile di tutti i macchinari necessari, serve solo una stanza, un tavolo e dell’acqua corrente.",
    spaceName: "Nome e spazio",
    city: "Città / sede",
    archive: "Archivio",
    since: "Workshop di stampa tenuti in passato.",
    upcoming: "Prossimi workshop",
    upcomingLead: "Per iscriversi contatta l’organizzatore della data che ti interessa.",
    upcomingEmpty: "Nessuna data pubblica in programma. Usa la lista d’attesa sopra, oppure proponi un workshop presso di voi.",
    organizedBy: "Organizzato da",
    signup: "Iscriviti",
    studioAlt:
      "Corso di serigrafia artistica Corpoceleste a Bergamo — workshop di stampa a mano su telaio, maglie e carta",
  },
  bio: {
    title: "Bio",
    print: "Stampa",
    printBody: "Impianti, inchiostri, flussi di lavoro, formazione.",
    printCv:
      "Formazione del personale Za.Er. ad Asmara, in studio e in Eritrea. Responsabile R&D in Quaglia.",
    live: "Stampa dal vivo",
    liveBody: "Telai in sede durante eventi.",
    about: "Di cosa si tratta",
    optPrint: "Consulenza di stampa",
    optStaff: "Formazione personale",
    optLive: "Stampa dal vivo",
    optOther: "Altro",
  },
  news: {
    title: "News",
    empty: "Nessun post ancora.",
    imageAlt: (title: string) =>
      `${title} — news Corpoceleste, maglie serigrafate e stampe d'artista Bergamo`,
    imageAltGallery: (title: string, n: number) =>
      `${title} — galleria Corpoceleste, serigrafia artistica e arte indossabile (${n})`,
  },
  artists: {
    title: "Artisti",
    closed: "Elenco in aggiornamento — intanto Bio, Corsi o Contatti.",
  },
  sizeGuide: {
    title: "Guida alle taglie — modelli T-shirt",
    lede: "",
    howTitle: "Come misurare correttamente",
    howBody:
      "Prendi una maglia che ti sta bene, stendila su un piano e misura in centimetri con un metro da sarta (vedi figura):",
    howChest:
      "A — larghezza: da cucitura a cucitura sotto le ascelle (non la circonferenza del torace).",
    howLength:
      "B — lunghezza: dal punto più alto della spalla (accanto al collo) fino all’orlo.",
    figureAlt: "Maglia stesa con misure A larghezza e B lunghezza.",
    tipLabel: "Consigli sulla vestibilità:",
    tipRegular:
      "modello regular dal taglio casual. Se dopo aver preso le misure ed aver consultato la tabella scopri che sei a cavallo tra due taglie, ti consigliamo la taglia superiore.",
    tipStretch:
      "modello con vestibilità aderente al corpo. Se dopo aver preso le misure ed aver consultato la tabella scopri che sei a cavallo tra due taglie, dovrai decidere in funzione dei tuoi gusti e delle tue abitudini personali tra la taglia inferiore (più attillata) o quella superiore (più ampia).",
    colSize: "Taglia",
    colChest: "A. larghezza (cm)",
    colLength: "B. lunghezza (cm)",
    colSleeve: "C. manica (cm)",
    modelFallback: "Maglia in cotone",
    faqMeasureQ: "Come misuro la maglia per scegliere la taglia?",
    faqMeasureA:
      "Stendi una maglia che ti sta bene e misura in centimetri: A sotto le ascelle (larghezza), B dalla spalla all’orlo. Confronta con la tabella.",
    faqBetweenQ: "Sono a cavallo tra due taglie: quale prendo?",
    faqBetweenA:
      "Sul modello regular ti consigliamo la taglia superiore. Sul modello aderente scegli in base ai tuoi gusti tra inferiore (più attillata) e superiore (più ampia).",
    faqUnitQ: "Le misure sono in centimetri sul capo disteso?",
    faqUnitA:
      "Sì: tabella sul capo disteso in centimetri, non la circonferenza del corpo. Vale l’etichetta cucita se indica una composizione diversa.",
  },
  thanks: {
    received: "Ricevuto",
    order: "Ordine ricevuto",
    contact: "Ti rispondo per email.",
    newsletter: "Ti ho mandato una email di conferma: clicca il link per attivare la newsletter.",
    newsletterDoneTitle: "Grazie",
    newsletterDone: "Sei iscritto alla newsletter Corpoceleste. Ti scrivo quando ci sono novità dallo studio.",
    newsletterError:
      "Non sono riuscito a mandarti l’email di conferma. Riprova tra poco o scrivimi a info@corpoceleste.eu.",
    reprint: "Se ristampo, ti avviso.",
    waitlist: "Quando il gruppo c’è, fisso la data.",
    bank: "Controlla la email: trovi IBAN, importo e il numero d’ordine da scrivere in causale. L’ordine si conclude quando arriva il pagamento.",
    bankWithRef: (ref: string) =>
      `Il tuo ordine è il numero ${ref}. Controlla la email: IBAN, importo e causale. Scrivi ${ref} nella causale quando fai il bonifico. L’ordine si conclude quando arriva il pagamento.`,
    paypal:
      "Grazie per l’ordine: se il sistema di pagamento che hai scelto conferma la transazione, riceverai a breve una email di conferma.",
    withdrawal:
      "Recesso registrato. Ricevi via email l’avviso di ricevimento con contenuto, data e ora; poi ti scrivo come rimandare indietro l’articolo.",
  },
  notFound: {
    title: "Pagina non trovata",
    body: "Questa pagina non c’è.",
  },
  privacy: {
    title: "Privacy",
    lede: "Chi tratta i dati, perché, e a chi arrivano.",
    updated: "Ultimo aggiornamento: 23 novembre 2026 (versione informativa 2026-11-23).",
    controller: "Titolare",
    controllerBody: (name: string, sede: string) =>
      `${name}, per il sito Corpoceleste. Sede: ${sede}.`,
    vat: (id: string) => `P. IVA ${id}.`,
    contact: "Contatto:",
    cookies: "Cookie e storage",
    cookiesP1:
      "Niente cookie di profilazione o pubblicità: per questo non c’è un banner (Linee guida Garante 10/06/2021: banner solo se ci sono tracker non tecnici). Il carrello resta solo nel tuo browser. Umami Analytics produce statistiche aggregate su questo solo sito, senza cookie sul dispositivo e senza profilazione, e rispetta Do Not Track — configurato come analytics assimilabile a strumento tecnico. Nell’area artisti usiamo un cookie tecnico di sessione HttpOnly (cc_portal_session), necessario al login.",
    cookiesP3:
      "Il carrello e il riepilogo ordine stanno sul tuo dispositivo, non su un server nostro.",
    cookiesPaypal:
      "In checkout, solo dopo che accetti condizioni e privacy, carichiamo gli script di PayPal (anche carta e Apple Pay) e di Google Pay, necessari al pagamento: valgono i loro cookie e le loro informative",
    cookiesMore: "Dettaglio nella",
    cookiesMoreLink: "cookie policy",
    data: "Quali dati, perché",
    dataIntro: "Trattiamo solo ciò che ci scrivi tu:",
    dataOrder:
      "nome, email, telefono, indirizzo, ordine — per spedire e per i conti.",
    dataPaypal: "se paghi con PayPal, carta, Apple Pay o Google Pay, i dati di pagamento li gestisce PayPal; nome, email, telefono e indirizzo arrivano anche a me per l’ordine e la spedizione.",
    dataForms: "nome, email, messaggio — per risponderti, poi li tolgo.",
    dataNewsletter: (email: string) =>
      `solo l’email, se spunti la casella. Conserviamo prova del consenso (data, versione informativa, IP e user-agent al momento della conferma). Revoca quando vuoi scrivendo a ${email} o dal link in fondo alle mail.`,
    noProfiling: "Niente profilazione a fini pubblicitari.",
    basis: "Perché trattiamo i dati e per quanto li teniamo",
    basisItems: [
      "Ordini, spedizioni, fatture — esecuzione del contratto e obblighi fiscali (art. 6.1 b e c GDPR). Conservati 10 anni, come richiesto per le scritture contabili.",
      "Recesso e garanzia — obbligo di legge (art. 6.1 c). Conservati insieme all’ordine.",
      "Contatti, corsi, consulenza, ristampe — risposta a una tua richiesta (art. 6.1 b). Cancellati entro 12 mesi dall’ultimo scambio.",
      "Newsletter — consenso (art. 6.1 a), fino alla disiscrizione. Dopo resta solo l’indirizzo segnato come «disiscritto», per non scriverti più.",
      "Area artisti — contratto con l’artista (art. 6.1 b), per la durata della collaborazione e poi 10 anni per i conti.",
      "Protezione da abusi dei moduli — legittimo interesse (art. 6.1 f). Indirizzo IP cancellato entro 24 ore.",
      "Statistiche Umami — analytics senza cookie, aggregate e limitate a questo sito, con Do Not Track; assimilabili a strumenti tecnici secondo le Linee guida Garante cookie 2021 (no profilazione, no ricombinazione con altri archivi nostri). Conservazione presso Umami secondo la loro informativa.",
    ],
    basisTail:
      "I dati d’ordine servono per spedire; tutto il resto è facoltativo. Nessuna decisione automatizzata.",
    recipients: "Chi riceve i dati",
    transfers: "Trasferimenti extra-UE",
    transfersBody:
      "Pagine su GitHub (USA). Magazzino, webhook PayPal, form e mail su Vercel e Resend (USA). Database di ordini, newsletter e area artisti su Turso (società USA). Statistiche di visita su Umami Cloud (società USA). Pagamenti su PayPal. I form del sito passano solo dall’API Vercel (niente FormSubmit in produzione). Dove non c’è una decisione di adeguatezza della Commissione europea, i trasferimenti verso questi fornitori avvengono con le Clausole Contrattuali Standard (SCC) della Commissione e/o, se il fornitore è certificato, nell’ambito del EU–US Data Privacy Framework (DPF), oltre alle misure tecniche del servizio (HTTPS, accessi limitati).",
    formsubmit:
      "non usato in produzione. Se compare qui, l’API form non è configurata. Società USA. Informativa:",
    paypalRecv: "se paghi con PayPal (sede europea, gruppo anche USA).",
    github: "hosting delle pagine pubbliche. Informativa su github.com.",
    vercel: "webhook PayPal, magazzino, form del sito, area artisti, mail di conferma. Dati d’ordine, non la carta.",
    resend: "invio delle mail (ordini, recesso, contatti, newsletter, corsi), mittente Corpoceleste.",
    umami:
      "statistiche aggregate su questo solo sito, senza cookie e senza profilazione; assimilabili a strumenti tecnici (Linee guida Garante 2021); rispetta Do Not Track. Informativa:",
    turso: "database di ordini, iscritti alla newsletter e area artisti.",
    sendcloud: "calcolo della spedizione in checkout (paese e CAP) ed etichette di spedizione (nome, indirizzo, telefono).",
    googlePay: "se paghi con Google Pay: il pagamento passa poi da PayPal.",
    couriers: "Corrieri, solo per spedire un ordine.",
    noSell: "I dati non si vendono e non si cedono per marketing di terzi.",
    minors: "Minori",
    minorsBody:
      "Il sito e lo shop non sono destinati ai minori di 18 anni. Non raccogliamo consapevolmente dati di minori.",
    rights: "Diritti",
    rightsBody:
      "Puoi chiedere accesso, rettifica, cancellazione, limitazione, opposizione e, dove applicabile, portabilità, scrivendo a",
    rightsTail:
      "Indica nella email quale diritto eserciti e un modo per identificarti (es. email usata per l’ordine o la newsletter). Rispondo di norma entro 30 giorni. Revoca la newsletter quando vuoi (link in fondo alle mail o scrivimi). Reclamo: Garante privacy,",
    orderBank: "Ordine (bonifico)",
    payPaypal: "Pagamento PayPal",
    formsLabel: "Contatti, corsi, consulenza, richiesta ristampa",
    newsletter: "Newsletter",
  },
  cookiePolicy: {
    title: "Cookie policy",
    lede: "Niente profilazione. Carrello nel browser. Analytics senza cookie. PayPal e Google Pay in checkout solo dopo l’accettazione.",
    updated: "Ultimo aggiornamento: 23 novembre 2026.",
    noBanner: "Niente banner",
    noBannerBody:
      "Niente cookie di profilazione o pubblicità e niente pixel ads: per questo non c’è un banner. Le Linee guida Garante (10/06/2021) richiedono il banner solo se si usano tracker non tecnici. Umami è configurato come analytics assimilabile a strumento tecnico (aggregato, un solo sito, senza cookie, Do Not Track).",
    onSite: "Sul tuo browser",
    onSiteBody:
      "Carrello e riepilogo dopo il checkout restano sul tuo dispositivo (localStorage / sessionStorage), non su un server nostro. Servono solo a far funzionare lo shop. Nell’area artisti, dopo il login, impostiamo un cookie tecnico HttpOnly di sessione (nome: cc_portal_session), necessario all’autenticazione e non di profilazione.",
    third: "Terze parti",
    thirdBody:
      "Umami Analytics: statistiche aggregate, senza cookie; con Do Not Track attivo lo script non traccia. In checkout, solo dopo condizioni e privacy, carichiamo gli script PayPal e Google Pay necessari al pagamento. Se scrivi il CAP, solo paese e CAP vanno a zippopotam.us per suggerirti la città.",
    table: "Tabella strumenti",
    colName: "Nome",
    colCategory: "Categoria",
    colDuration: "Durata",
    colProvider: "Fornitore / dove",
    rows: [
      {
        name: "Carrello / riepilogo (localStorage, sessionStorage)",
        category: "Tecnico — strettamente necessario allo shop",
        duration: "Fino a svuotamento carrello o cancellazione dati sito",
        provider: "Solo sul tuo dispositivo (prima parte)",
      },
      {
        name: "cc_portal_session",
        category: "Tecnico — sessione area artisti",
        duration: "Sessione / scadenza cookie di login",
        provider: "Corpoceleste (HttpOnly, Vercel API)",
      },
      {
        name: "Umami Analytics (script, senza cookie)",
        category: "Analytics assimilabile a tecnico (Garante 2021)",
        duration: "Nessun cookie sul dispositivo; retention lato Umami secondo la loro policy",
        provider: "Umami Software, Inc. (USA) — umami.is/privacy",
      },
      {
        name: "PayPal SDK / cookie di pagamento",
        category: "Necessario al pagamento richiesto",
        duration: "Secondo PayPal (spesso sessione + cookie account se sei loggato)",
        provider: "PayPal — caricato in checkout solo dopo accettazione termini/privacy",
      },
      {
        name: "Google Pay (pay.js)",
        category: "Necessario al pagamento richiesto (se usi Google Pay)",
        duration: "Secondo Google / PayPal",
        provider: "Google — caricato in checkout solo dopo accettazione termini/privacy",
      },
      {
        name: "zippopotam.us (richiesta CAP→città)",
        category: "Tecnico — autocomplete indirizzo",
        duration: "Transito; non conservato da Corpoceleste",
        provider: "zippopotam.us — solo paese e CAP",
      },
    ],
    manage: "Come toglierli",
    manageBody:
      "Impostazioni del browser → dati del sito. Oppure svuota il carrello da qui. Per l’area artisti, esci dall’account (il cookie di sessione scade). Per PayPal, gestisci i cookie dal tuo account o dalle impostazioni del browser. Per Umami puoi usare un content blocker oppure, in console: localStorage.setItem('umami.disabled', '1').",
    privacyLink: "Informativa privacy completa",
    contact: "Contatto titolare:",
  },
  terms: {
    title: "Condizioni di vendita",
    lede: "Chi vende, cosa compri, come si paga, come si recede.",
    updated: "Ultimo aggiornamento: 23 novembre 2026.",
    seller: "Venditore",
    vatLabel: "Partita IVA:",
    reaLabel: "REA:",
    sdiLabel: "Codice SDI:",
    pecLabel: "PEC:",
    ibanLabel: "IBAN:",
    ibanHolderLabel: "Intestatario:",
    vatMissing: "Partita IVA: la pubblico quando è attiva.",
    contactLabel: "Contatto:",
    contactPrimaryEmail:
      "Il contatto principale per informazioni precontrattuali e assistenza è l’email indicata (e la PEC, se pubblicata). Un numero di telefono verrà aggiunto qui quando disponibile.",
    scope: "Cosa regolano",
    scopeBody:
      "Queste condizioni valgono per gli acquisti fatti su questo sito. Sono scritte per chi compra come consumatore, cioè fuori da attività d’impresa o professione. Il sito e lo shop non sono destinati ai minori di 18 anni. Comprando accetti queste condizioni nella versione pubblicata al momento dell’ordine.",
    products: "Cosa vendo",
    productsBody:
      "Serigrafie stampate a mano, una per volta, in tiratura limitata: maglie, stampe su carta, pezzi numerati. Essendo stampa manuale, piccole differenze di registro, inchiostro e posizione fanno parte del pezzo e non sono difetti. Le foto sono indicative: colore e resa possono variare leggermente da schermo a schermo.",
    prices: "Prezzi",
    pricesBody:
      "I prezzi sono in euro e IVA inclusa, salvo diversa indicazione. La spedizione è a parte: in checkout, per Italia e Unione europea, Sendcloud calcola il corriere più economico da paese e codice postale; il costo entra nel totale da pagare (PayPal o bonifico).",
    order: "Come si conclude l’ordine",
    orderBody:
      "Con PayPal, carta, Apple Pay o Google Pay il contratto si conclude quando completi il pagamento in checkout, e ricevi la conferma via email. Con bonifico si conclude quando ricevo l’accredito (vedi Pagamenti). Se un pezzo non c’è più dopo il pagamento, ti avviso e ti rimborso.",
    payment: "Pagamenti",
    paymentBody:
      "PayPal (anche con carta, tramite PayPal) oppure bonifico bancario. Non tratto né conservo i dati della tua carta: se paghi con PayPal, il pagamento avviene sui sistemi di PayPal. Con bonifico, inviare il modulo è una richiesta d’ordine: il contratto si conclude quando ricevo l’accredito. Fino ad allora il pezzo non è riservato: se nel frattempo si esaurisce ti avviso e, se hai già pagato, ti rimborso per intero.",
    shipping: "Spedizione e consegna",
    shippingBody: (days: string) =>
      `Imballo e spedisco io dallo studio, di norma entro ${days} giorni lavorativi dalla conferma del pagamento. In ogni caso consegno entro 30 giorni dalla conclusione del contratto, salvo diverso accordo scritto. Il rischio di perdita o danno passa a te alla consegna del pacco. Se il pacco arriva visibilmente danneggiato, accetta con riserva e scrivimi.`,
    withdrawal: "Diritto di recesso: 14 giorni",
    withdrawalBody:
      "Hai 14 giorni per recedere senza dover dare motivazioni. Il termine parte dal giorno in cui tu (o una persona da te indicata) ricevi fisicamente il pacco; se l’ordine contiene più pezzi consegnati separatamente, dall’ultimo.",
    withdrawalHow: "Per recedere puoi usare il modulo online, oppure scrivermi via email:",
    withdrawalLink: "apri il modulo",
    withdrawalEffects:
      "Dopo la comunicazione hai 14 giorni per rispedire il pezzo. Rimborso tutto quello che hai pagato, spedizione standard di andata compresa, entro 14 giorni dal giorno in cui ricevo la tua comunicazione di recesso, con lo stesso mezzo di pagamento che hai usato. Posso sospendere il rimborso finché non ricevo il pezzo o la prova che l’hai rispedito, se arriva prima. Il costo della restituzione è a tuo carico. Rispondi della diminuzione di valore se hai usato il pezzo oltre quanto serve a verificarne natura e caratteristiche: provalo come faresti in negozio.",
    withdrawalExceptions:
      "Il recesso non si applica ai pezzi realizzati su tua misura o chiaramente personalizzati su tua richiesta (art. 59 Codice del consumo). Su ogni pezzo personalizzato lo segnalo prima dell’acquisto.",
    warranty: "Garanzia legale di conformità",
    warrantyBody:
      "Su tutto quello che vendo vale la garanzia legale di 2 anni dalla consegna (artt. 128 e seguenti Codice del consumo). Se il pezzo è difettoso o diverso da quanto descritto, hai diritto a riparazione o sostituzione senza spese e, se non sono possibili o non risolvono, a riduzione del prezzo o risoluzione del contratto con rimborso. Scrivimi con foto e numero d’ordine: le spese di reso per difetto di conformità sono a mio carico. La garanzia legale è distinta dal recesso e vale anche dopo i 14 giorni.",
    complaints: "Reclami e controversie",
    complaintsBody:
      "Per qualsiasi problema scrivimi prima a me: rispondo entro pochi giorni e nella pratica si risolve così. Non aderisco a un organismo ADR specifico. Se non troviamo un accordo, puoi comunque rivolgerti a un organismo iscritto all’elenco del Ministero delle imprese e del made in Italy. La piattaforma europea ODR è stata dismessa nel luglio 2025 e non è più utilizzabile.",
    law: "Legge applicabile",
    lawBody:
      "Legge italiana. Se vivi in un altro paese UE, restano le tutele più favorevoli di lì. Foro: dove abiti tu.",
  },
  withdrawal: {
    title: "Recesso",
    entry: "Modulo di recesso",
    lede: "Comunica il recesso di un ordine fatto su questo sito. Hai 14 giorni dalla consegna.",
    intro:
      "Compila i dati, rileggi il riepilogo e conferma. Dopo la conferma ricevi via email l’avviso di ricevimento con il contenuto della dichiarazione, la data e l’ora di trasmissione.",
    legend: "Dichiarazione di recesso",
    declaration:
      "Con la presente comunico il recesso dal contratto di vendita dei beni sotto indicati, ai sensi dell’art. 52 del Codice del consumo.",
    name: "Nome e cognome",
    email: "Email per l’avviso di ricevimento",
    orderRef: "Ordine da cui recedi",
    orderRefHelp: "Numero d’ordine se ce l’hai, oppure data d’acquisto e pezzi ordinati.",
    received: "Data di consegna (se la ricordi)",
    note: "Note",
    noteHelp: "Facoltative. Non devi motivare il recesso.",
    continue: "Continua",
    reviewTitle: "Rileggi e conferma",
    edit: "Modifica",
    confirm: "Conferma recesso",
    after:
      "Dopo la conferma ti scrivo entro pochi giorni con l’indirizzo per la restituzione. Hai 14 giorni dalla comunicazione per rispedire il pezzo; il costo del reso è a tuo carico.",
    termsLead: "Costi, tempi di rimborso ed eccezioni sono nelle ",
    termsLink: "condizioni di vendita",
    alt: "In alternativa puoi scrivere una dichiarazione esplicita via email a",
  },
};

const en: typeof it = {
  meta: {
    title: "Corpoceleste — hand screen-printed shirts & prints, Bergamo",
    description:
      "Corpoceleste, Andrea Baldelli in Nembro (Bergamo): hand screen-printed shirts, totes and artist prints. Limited editions, not print-on-demand. Shipping to Italy & the EU.",
  },
  home: {
    title: "Hand screen-printed shirts and prints",
    lede: "Corpoceleste: one-colour artist screen printing, hand-printed in Nembro / Bergamo. Screen-printed shirts, totes, artist prints and limited editions — numbered pieces, not print-on-demand. Shipping across Italy and Europe.",
    stageAlt: "Corpoceleste — holographic screen print",
  },
  nav: {
    main: "Main",
    shop: "Shop",
    artists: "Artists",
    news: "News",
    workshops: "Workshops",
    bio: "Bio",
    contact: "Contact",
    cart: "Cart",
    menu: "Menu",
    language: "Language",
    skip: "Skip to content",
    tagline: "Artist screen prints",
    brandMark: "Corpoceleste",
    brandWord: "Corpoceleste",
  },
  footer: {
    studio: "Studio",
    subscribe: "Subscribe",
    made: "Made in Bergamo.",
    social: "Social",
    terms: "Terms",
    privacy: "Privacy",
    cookies: "Cookies",
    account: "Account",
  },
  newsletterPopup: {
    title: "Sign up to our newsletter!",
    body: "NO SPAM, I promise — just updates on new drops!",
    close: "Close",
  },
  shop: {
    soldOut: "Sold out",
    soldBadge: "Sold out",
    preorderBadge: "Pre-order",
    lowStockBadge: "Low stock",
  },
  product: {
    size: "Size",
    add: "Add to cart",
    sold: "Sold out.",
    sizeOut: "Sold out",
    stockLeft: (n: number) => (n === 1 ? "1 left" : `${n} left`),
    preorder: "Pre-order. Ships when the print is ready.",
    lowStock: "Only a few left.",
    reprint: "Request a reprint",
    printOne: "Screen print, one colour",
    vatIncluded: "Price includes VAT",
    compositionLabel: "As on the sewn-in label.",
    sizeChart: "Size chart",
    sizeGuideLink: "Size guide",
    sizeChest: "A. Width",
    sizeLength: "B. Length",
    sizeSleeve: "C. Sleeve",
    sizeUnit: "cm",
    sizeChartNote:
      "Garment laid flat, in centimetres. A = width seam to seam under the arms (not circumference). Compare with a shirt that fits you. If the sewn-in label states a different fibre composition, the label prevails.",
    careGuideAlt: "Care guide for Corpoceleste screen-printed shirts",
    galleryPrev: "Previous photo",
    galleryNext: "Next photo",
    shipLine: "Shipping in Italy and across Europe — cost calculated at checkout.",
    imageAlt: (kind: "shirt" | "print" | "shopper" | "edition", title: string, artist: string) => {
      const withArtist = artist && artist !== title;
      if (kind === "print") {
        return withArtist
          ? `Artist print “${title}” by ${artist}, limited edition Corpoceleste Bergamo`
          : `Artist print “${title}”, limited edition Corpoceleste Bergamo`;
      }
      if (kind === "shopper") {
        return withArtist
          ? `Screen-printed tote “${title}” by ${artist}, hand-printed Corpoceleste Bergamo`
          : `Screen-printed tote “${title}”, hand-printed Corpoceleste Bergamo`;
      }
      if (kind === "edition") {
        return withArtist
          ? `Artist edition “${title}” by ${artist}, hand screen print Corpoceleste Bergamo`
          : `Artist edition “${title}”, hand screen print Corpoceleste Bergamo`;
      }
      return withArtist
        ? `Screen-printed shirt “${title}” by ${artist}, cotton hand-printed in Bergamo — Corpoceleste`
        : `Screen-printed shirt “${title}”, cotton hand-printed in Bergamo — Corpoceleste`;
    },
    imageAltDetail: (base: string, n: number) => `${base} — detail ${n}`,
    colors: {
      Nero: "Black",
      Viola: "Purple",
    },
    compositions: {
      "100% cotone": "100% cotton",
      "100% cotone biologico": "100% organic cotton",
    },
  },
  cart: {
    title: "Cart",
    empty: "Your cart is empty.",
    total: (n: number) => `Total ${n} €`,
    totalLabel: "Total",
    remove: "Remove",
    close: "Close",
    checkout: "Checkout",
    sizeOf: (title: string) => `Size ${title}`,
    qtyDown: "Decrease quantity",
    qtyUp: "Increase quantity",
    shipping: "Shipping",
    shippingLater: "calculated later",
    viewPage: "Open cart page",
    sizeUnavailable: "This size is no longer available — pick another or remove the line.",
  },
  checkout: {
    title: "Checkout",
    empty: "Your cart is empty.",
    shippingTitle: "A few words on shipping",
    shippingBody:
      "There’s just one person behind this shop: I design, print, pack and ship everything myself, by hand. Orders ship twice a week, and you’ll get your tracking code as soon as the parcel is handed over to the courier, so not always on the same day. I reply to emails as soon as I can, usually within a few working days. If you need your parcel by a specific date, write to me before ordering and I’ll let you know if it’s doable.",
    termsLead: "I have read the shipping times and the ",
    termsLink: "terms of sale",
    termsTail: ", including withdrawal and legal guarantee.",
    vatIncluded: "Prices in euro, VAT included. Shipping is calculated with Sendcloud for Italy and the EU.",
    payObligation: "Pressing the button places an order with an obligation to pay.",
    readPrivacy: (privacy: string) => `I have read the ${privacy}.`,
    privacyLink: "privacy notice",
    shipTo: "Shipping",
    deliveryCourier: "Home delivery",
    deliveryPickup: "Local pickup in the Bergamo area — €0",
    deliveryPickupNote:
      "We’ll agree on a place, day and time that works for both of us. I’ll write after you order.",
    shipCountry: "Country",
    shipZip: "Postcode",
    italy: "Italy",
    europe: "Europe",
    shippingQuoteLoading: "Calculating shipping…",
    shippingQuoteError: "Shipping is not available for this country or postcode. Check it or write to me.",
    shippingQuoteNeedZip: "Choose country and postcode (Italy or EU) to calculate shipping.",
    shippingPickupReady: "Local pickup · €0.00",
    paypal: "PayPal",
    paypalBack: "Back to Corpoceleste",
    payTitle: "Choose how to pay",
    methodPaypal: "PayPal (card) / Apple Pay / Google Pay",
    applePay: "Apple Pay",
    googlePay: "Google Pay",
    bank: "Bank transfer",
    bankNote:
      "The amount to transfer includes goods and shipping (same Sendcloud quote as PayPal). Send the form: you get an email right away with IBAN, amount and the order number to put in the payment reference. The order is confirmed when payment arrives — until then the piece isn’t reserved.",
    bankAmountDue: "Amount to transfer",
    bankAmountOfWhichShip: "of which shipping",
    name: "Full name",
    email: "Email",
    phone: "Phone (optional)",
    address: "Address (street and number)",
    city: "City",
    province: "Province / region (optional)",
    notes: "Notes",
    sendOrder: "Order with obligation to pay",
    unlockPay: "Accept terms and privacy, complete your details, and (if shipping) wait for the quote.",
  },
  account: {
    title: "Account",
    authTitle: "Sign in",
    loading: "Loading…",
    authStatus: "Checking your link…",
  },
  forms: {
    name: "Name",
    email: "Email",
    message: "Message",
    notes: "Notes",
    send: "Send",
    subscribe: "Subscribe",
    newsletterEmail: "Newsletter email",
    privacy: "privacy notice",
    privacyCheck: (privacy: string) => `I have read the ${privacy}.`,
    newsletterCheck: (privacy: string) =>
      `I want the newsletter. I have read the ${privacy}.`,
    privacyLead: "I have read the ",
    newsletterLead: "I want the newsletter. I have read the ",
    privacyTail: ".",
  },
  contact: {
    title: "Contact",
    previousShop: "Previous shop, 2012–2019.",
    paintings: "Painting and parallel projects by Andrea Baldelli.",
    linksTitle: "Contact and social",
    pastTitle: "Past projects",
    photoAlt: (name: string) =>
      `${name}, Corpoceleste screen printer — artist screen-printing studio and hand-printed shirts in Bergamo`,
  },
  workshops: {
    title: "Workshops",
    introTitle: "",
    intro:
      "Beyond the practical side of printing, I’ve always cared about teaching the craft: I’ve taught screen printing almost since I started printing, more or less across Italy and abroad too.\n\nIf you want to join one of my screen-printing courses, check the upcoming list below, or sign up to the WAITING LIST via the form: when we reach enough people we run one in my Bergamo studio.\n\nIf you’re an association, a school, a print shop, an art gallery, or you have a space and want to organise a course in your city, write through the other form (WORKSHOP ORGANISATION) and we’ll talk.",
    waitlist: "Waiting list",
    waitlistBody:
      "Workshop in my Bergamo studio: let me know you’re interested; when I have enough people on the list I’ll write to you and we’ll set a date (a Saturday or a Sunday).",
    onSite: "Workshop organisation",
    onSiteBody:
      "Write to me to organise a workshop in your city. I have a portable version of all the equipment needed — you only need a room, a table and running water.",
    spaceName: "Name / venue",
    city: "City / venue",
    archive: "Archive",
    since: "Past screen-printing workshops.",
    upcoming: "Upcoming workshops",
    upcomingLead: "To sign up, contact the organiser of the date you’re interested in.",
    upcomingEmpty: "No public dates right now. Use the waiting list above, or propose a workshop at your space.",
    organizedBy: "Organised by",
    signup: "Sign up",
    studioAlt:
      "Corpoceleste artist screen-printing workshop in Bergamo — hand-printing class on shirts and paper",
  },
  bio: {
    title: "Bio",
    print: "Printing",
    printBody: "Setups, inks, workflow, training.",
    printCv:
      "Staff training for Za.Er. in Asmara, in the studio and in Eritrea. Head of R&D at Quaglia.",
    live: "Live printing",
    liveBody: "Screens on site at events.",
    about: "What’s this about",
    optPrint: "Print consulting",
    optStaff: "Staff training",
    optLive: "Live printing",
    optOther: "Other",
  },
  news: {
    title: "News",
    empty: "No posts yet.",
    imageAlt: (title: string) =>
      `${title} — Corpoceleste news, screen-printed shirts and artist prints Bergamo`,
    imageAltGallery: (title: string, n: number) =>
      `${title} — Corpoceleste gallery, artist screen printing and wearable art (${n})`,
  },
  artists: {
    title: "Artists",
    closed: "List coming soon — for now see Bio, Workshops or Contact.",
  },
  sizeGuide: {
    title: "Size guide — T-shirt models",
    lede: "",
    howTitle: "How to measure correctly",
    howBody:
      "Take a shirt that fits you well, lay it flat, and measure in centimetres with a tape measure (see figure):",
    howChest:
      "A — width: seam to seam under the arms (not the body circumference).",
    howLength:
      "B — length: from the top of the shoulder (next to the neck) down to the hem.",
    figureAlt: "Shirt laid flat with A width and B length measurements.",
    tipLabel: "Fit tips:",
    tipRegular:
      "regular fit, casual cut. If you’re between two sizes after measuring and checking the chart, we recommend the larger size.",
    tipStretch:
      "closer fit to the body. If you’re between two sizes after measuring and checking the chart, choose by taste between the smaller (tighter) and the larger (roomier).",
    colSize: "Size",
    colChest: "A. width (cm)",
    colLength: "B. length (cm)",
    colSleeve: "C. sleeve (cm)",
    modelFallback: "Cotton shirt",
    faqMeasureQ: "How do I measure a shirt to pick a size?",
    faqMeasureA:
      "Lay flat a shirt that fits you and measure in centimetres: A under the arms (width), B from shoulder to hem. Compare with the chart.",
    faqBetweenQ: "I’m between two sizes — which should I take?",
    faqBetweenA:
      "On the regular model we recommend the larger size. On the slim model choose by taste between the smaller (tighter) and the larger (wider).",
    faqUnitQ: "Are measurements in centimetres on the garment laid flat?",
    faqUnitA:
      "Yes: chart on the garment laid flat in centimetres, not body circumference. If the sewn-in label lists a different composition, the label wins.",
  },
  thanks: {
    received: "Received",
    order: "Order received",
    contact: "I’ll write back by email.",
    newsletter: "I sent you a confirmation email: click the link to activate the newsletter.",
    newsletterDoneTitle: "Thank you",
    newsletterDone: "You’re subscribed to the Corpoceleste newsletter. I’ll write when there’s news from the studio.",
    newsletterError:
      "I couldn’t send the confirmation email. Try again in a moment, or write to info@corpoceleste.eu.",
    reprint: "If I reprint, I’ll let you know.",
    waitlist: "When the group is together, I’ll set the date.",
    bank: "Check your email: IBAN, amount and the order number for the payment reference are there. The order is confirmed when payment arrives.",
    bankWithRef: (ref: string) =>
      `Your order number is ${ref}. Check your email: IBAN, amount and payment reference. Write ${ref} in the payment reference when you transfer. The order stands when payment arrives.`,
    paypal:
      "Thank you for your order: if the payment method you chose confirms the transaction, you’ll receive a confirmation email shortly.",
    withdrawal:
      "Withdrawal registered. You’ll get an acknowledgement by email with its content, date and time; then I’ll write about sending the item back.",
  },
  notFound: {
    title: "Page not found",
    body: "This page isn’t here.",
  },
  privacy: {
    title: "Privacy",
    lede: "Who processes the data, why, and who receives it.",
    updated: "Last updated: 23 November 2026 (notice version 2026-11-23).",
    controller: "Controller",
    controllerBody: (name: string, sede: string) =>
      `${name}, for the Corpoceleste site. Address: ${sede}.`,
    vat: (id: string) => `VAT ${id}.`,
    contact: "Contact:",
    cookies: "Cookies and storage",
    cookiesP1:
      "No profiling or advertising cookies: that is why there is no banner (Italian DPA guidelines of 10/06/2021: a banner is required only for non-technical trackers). The cart stays only in your browser. Umami Analytics produces aggregated statistics for this site only, without cookies on your device and without profiling, and respects Do Not Track — configured as analytics equivalent to a technical tool. In the artist area we use a technical HttpOnly session cookie (cc_portal_session), required for login.",
    cookiesP3:
      "The cart and order summary stay on your device, not on a server of ours.",
    cookiesPaypal:
      "At checkout, only after you accept the terms and privacy notice, we load the PayPal scripts (also for card and Apple Pay) and Google Pay, needed for payment; their cookies and privacy notices apply",
    cookiesMore: "Detail in the",
    cookiesMoreLink: "cookie policy",
    data: "What data, and why",
    dataIntro: "We only process what you send us:",
    dataOrder:
      "name, email, phone, address, order — to ship and for the accounts.",
    dataPaypal: "if you pay with PayPal, card, Apple Pay or Google Pay, payment data is handled by PayPal; name, email, phone and address also reach me for the order and shipping.",
    dataForms: "name, email, message — to reply, then we delete them.",
    dataNewsletter: (email: string) =>
      `email only, if you tick the box. We keep proof of consent (date, notice version, IP and user-agent at confirmation). Withdraw whenever you want by writing to ${email} or via the link in emails.`,
    noProfiling: "No advertising profiling.",
    basis: "Why we process data and how long we keep it",
    basisItems: [
      "Orders, shipping, invoices — performance of the contract and tax obligations (art. 6(1)(b) and (c) GDPR). Kept 10 years, as required for accounting records.",
      "Withdrawal and guarantee — legal obligation (art. 6(1)(c)). Kept together with the order.",
      "Contact, workshops, consulting, reprints — answering your request (art. 6(1)(b)). Deleted within 12 months of the last exchange.",
      "Newsletter — consent (art. 6(1)(a)), until you unsubscribe. Afterwards only the address marked “unsubscribed” is kept, so we never write again.",
      "Artist area — contract with the artist (art. 6(1)(b)), for the length of the collaboration and then 10 years for the accounts.",
      "Form abuse protection — legitimate interest (art. 6(1)(f)). IP address deleted within 24 hours.",
      "Umami statistics — cookieless, aggregated analytics limited to this site, with Do Not Track; treated as equivalent to technical tools under the Italian DPA cookie guidelines 2021 (no profiling, not combined with our other files). Retention at Umami under their notice.",
    ],
    basisTail:
      "Order data is needed to ship; everything else is optional. No automated decision-making.",
    recipients: "Who receives the data",
    transfers: "Transfers outside the EU",
    transfersBody:
      "Pages on GitHub (USA). Stock, PayPal webhook, forms and mail on Vercel and Resend (USA). Orders, newsletter and artist-area database on Turso (US company). Visit statistics on Umami Cloud (US company). Payments on PayPal. Site forms go only through the Vercel API (no FormSubmit in production). Where there is no European Commission adequacy decision, transfers to these providers rely on the Commission’s Standard Contractual Clauses (SCCs) and/or, if the provider is certified, the EU–US Data Privacy Framework (DPF), together with the service’s technical measures (HTTPS, limited access).",
    formsubmit:
      "not used in production. If it appears here, the form API is not configured. US company. Notice:",
    paypalRecv: "if you pay with PayPal (European seat, group also in the USA).",
    github: "hosts the public pages. Notice on github.com.",
    vercel: "PayPal webhook, stock, site forms, artist area, confirmation mail. Order data, not the card.",
    resend: "sends mail (orders, withdrawal, contact, newsletter, workshops), from Corpoceleste.",
    umami:
      "aggregated statistics for this site only, no cookies and no profiling; treated as equivalent to technical tools (Italian DPA 2021); respects Do Not Track. Notice:",
    turso: "database for orders, newsletter subscribers and the artist area.",
    sendcloud: "shipping quote at checkout (country and postcode) and shipping labels (name, address, phone).",
    googlePay: "if you pay with Google Pay; the payment then goes through PayPal.",
    couriers: "Couriers, only to ship an order.",
    noSell: "Data is not sold or passed on for third-party marketing.",
    minors: "Minors",
    minorsBody:
      "The site and shop are not directed at anyone under 18. We do not knowingly collect data from minors.",
    rights: "Rights",
    rightsBody:
      "You can ask for access, rectification, erasure, restriction, objection and, where it applies, portability, by writing to",
    rightsTail:
      "In the email say which right you are exercising and how we can identify you (e.g. the email used for the order or newsletter). I normally reply within 30 days. Withdraw the newsletter whenever you want (link in emails or write to me). Complaint: Garante privacy,",
    orderBank: "Order (bank transfer)",
    payPaypal: "PayPal payment",
    formsLabel: "Contact, workshops, consulting, reprint request",
    newsletter: "Newsletter",
  },
  cookiePolicy: {
    title: "Cookie policy",
    lede: "No profiling. Cart in the browser. Cookieless analytics. PayPal and Google Pay at checkout only after acceptance.",
    updated: "Last updated: 23 November 2026.",
    noBanner: "No banner",
    noBannerBody:
      "No profiling or advertising cookies and no ad pixels: that is why there is no banner. The Italian DPA guidelines (10/06/2021) require a banner only for non-technical trackers. Umami is configured as analytics equivalent to a technical tool (aggregated, single site, no cookies, Do Not Track).",
    onSite: "On your browser",
    onSiteBody:
      "Cart and post-checkout summary stay on your device (localStorage / sessionStorage), not on a server of ours. They only make the shop work. In the artist area, after login, we set a technical HttpOnly session cookie (name: cc_portal_session), required for authentication and not for profiling.",
    third: "Third parties",
    thirdBody:
      "Umami Analytics: aggregated statistics, no cookies; with Do Not Track on, the script does not track. At checkout, only after terms and privacy, we load the PayPal and Google Pay scripts needed for payment. Typing a postcode sends only country and postcode to zippopotam.us to suggest the city.",
    table: "Tool table",
    colName: "Name",
    colCategory: "Category",
    colDuration: "Duration",
    colProvider: "Provider / where",
    rows: [
      {
        name: "Cart / summary (localStorage, sessionStorage)",
        category: "Technical — strictly necessary for the shop",
        duration: "Until you empty the cart or clear site data",
        provider: "Only on your device (first party)",
      },
      {
        name: "cc_portal_session",
        category: "Technical — artist-area session",
        duration: "Session / login cookie expiry",
        provider: "Corpoceleste (HttpOnly, Vercel API)",
      },
      {
        name: "Umami Analytics (script, no cookies)",
        category: "Analytics equivalent to technical (Italian DPA 2021)",
        duration: "No cookie on device; retention at Umami under their policy",
        provider: "Umami Software, Inc. (USA) — umami.is/privacy",
      },
      {
        name: "PayPal SDK / payment cookies",
        category: "Necessary for the requested payment",
        duration: "Per PayPal (often session + account cookies if signed in)",
        provider: "PayPal — loaded at checkout only after terms/privacy acceptance",
      },
      {
        name: "Google Pay (pay.js)",
        category: "Necessary for the requested payment (if you use Google Pay)",
        duration: "Per Google / PayPal",
        provider: "Google — loaded at checkout only after terms/privacy acceptance",
      },
      {
        name: "zippopotam.us (postcode→city request)",
        category: "Technical — address autocomplete",
        duration: "Transit only; not stored by Corpoceleste",
        provider: "zippopotam.us — country and postcode only",
      },
    ],
    manage: "How to remove them",
    manageBody:
      "Browser settings → site data. Or empty the cart from here. For the artist area, sign out (the session cookie expires). For PayPal, manage cookies in your account or browser settings. For Umami you can use a content blocker or, in the console: localStorage.setItem('umami.disabled', '1').",
    privacyLink: "Full privacy notice",
    contact: "Controller contact:",
  },
  terms: {
    title: "Terms of sale",
    lede: "Who sells, what you buy, how you pay, how you withdraw.",
    updated: "Last updated: 23 November 2026.",
    seller: "Seller",
    vatLabel: "VAT number:",
    reaLabel: "Business register:",
    sdiLabel: "SDI code:",
    pecLabel: "PEC:",
    ibanLabel: "IBAN:",
    ibanHolderLabel: "Account holder:",
    vatMissing: "VAT number: I’ll publish it when it is active.",
    contactLabel: "Contact:",
    contactPrimaryEmail:
      "The main contact for pre-contract information and support is the email shown (and PEC, if published). A phone number will be added here when available.",
    scope: "What these terms cover",
    scopeBody:
      "These terms apply to purchases made on this site. They are written for people buying as consumers, that is outside a business or profession. The site and shop are not directed at anyone under 18. By ordering you accept the version published at the time of your order.",
    products: "What I sell",
    productsBody:
      "Hand-pulled screen prints in limited runs: shirts, prints on paper, numbered pieces. Because printing is manual, small differences in registration, ink and placement are part of the piece and are not defects. Photos are indicative: colour can vary slightly from screen to screen.",
    prices: "Prices",
    pricesBody:
      "Prices are in euro and include VAT unless stated otherwise. Shipping is charged separately: at checkout, from country and postcode, Sendcloud picks the cheapest carrier and the cost is added to the total you pay (PayPal or bank transfer).",
    order: "How the order is concluded",
    orderBody:
      "With PayPal, card, Apple Pay or Google Pay the contract is concluded when you complete payment at checkout, and you receive the confirmation by email. With bank transfer it is concluded when the money arrives (see Payment). If a piece is gone after payment, I tell you and refund you.",
    payment: "Payment",
    paymentBody:
      "PayPal (card payments also go through PayPal) or bank transfer. I never receive or store your card details: with PayPal the payment happens on PayPal’s systems. With bank transfer, sending the form is an order request: the contract is concluded when the money arrives. Until then the piece is not reserved: if it sells out meanwhile I tell you and, if you have already paid, refund you in full.",
    shipping: "Shipping and delivery",
    shippingBody: (days: string) =>
      `I pack and ship from the studio myself, normally within ${days} working days of confirmed payment. In any case I deliver within 30 days of the contract, unless we agree otherwise in writing. Risk of loss or damage passes to you on delivery of the parcel. If a parcel arrives visibly damaged, accept it with reservation and write to me.`,
    withdrawal: "Right of withdrawal: 14 days",
    withdrawalBody:
      "You have 14 days to withdraw without giving any reason. The period starts the day you (or someone you nominate) physically receive the parcel; if the order contains several pieces delivered separately, from the last one.",
    withdrawalHow: "To withdraw you can use the online form, or email me:",
    withdrawalLink: "open the form",
    withdrawalEffects:
      "After notifying me you have 14 days to send the piece back. I refund everything you paid, including standard outbound shipping, within 14 days of the day I receive your withdrawal notice, using the same payment method you used. I may withhold the refund until I have the piece back or proof that you sent it, whichever comes first. Return shipping is at your cost. You are liable for any diminished value if you handled the piece beyond what is needed to establish its nature and characteristics: try it as you would in a shop.",
    withdrawalExceptions:
      "Withdrawal does not apply to pieces made to your measurements or clearly personalised at your request (art. 59 Consumer Code). I flag any personalised piece before purchase.",
    warranty: "Legal guarantee of conformity",
    warrantyBody:
      "Everything I sell carries the 2-year legal guarantee from delivery (arts. 128 ff. Consumer Code). If a piece is faulty or not as described, you are entitled to free repair or replacement and, if those are impossible or fail, to a price reduction or to cancel the contract with a refund. Write to me with photos and your order number: return costs for a conformity defect are on me. The legal guarantee is separate from withdrawal and applies well beyond the 14 days.",
    complaints: "Complaints and disputes",
    complaintsBody:
      "For any problem write to me first: I answer within a few days and in practice that settles it. I do not adhere to a specific ADR body. If we cannot agree, you can still turn to a body listed by the Italian Ministry of Enterprise. The European ODR platform was shut down in July 2025 and is no longer available.",
    law: "Applicable law",
    lawBody:
      "Italian law. If you live in another EU country, the more favourable protections there still apply. Court: where you live.",
  },
  withdrawal: {
    title: "Withdrawal",
    entry: "Withdrawal form",
    lede: "Tell me you want to withdraw from an order on this site. You have 14 days from delivery.",
    intro:
      "Fill in the details, read the summary and confirm. After confirming you receive an acknowledgement by email with the content of the declaration and the date and time it was sent.",
    legend: "Declaration of withdrawal",
    declaration:
      "I hereby give notice of withdrawal from the contract of sale of the goods indicated below, under art. 52 of the Italian Consumer Code.",
    name: "Full name",
    email: "Email for the acknowledgement",
    orderRef: "Order you are withdrawing from",
    orderRefHelp: "Order number if you have it, otherwise purchase date and items ordered.",
    received: "Delivery date (if you remember it)",
    note: "Notes",
    noteHelp: "Optional. You do not have to give a reason.",
    continue: "Continue",
    reviewTitle: "Read and confirm",
    edit: "Edit",
    confirm: "Confirm withdrawal",
    after:
      "After you confirm I write within a few days with the return address. You have 14 days from the notice to send the piece back; return shipping is at your cost.",
    termsLead: "Costs, refund times and exceptions are in the ",
    termsLink: "terms of sale",
    alt: "Alternatively you can send an explicit statement by email to",
  },
};

const de: typeof it = {
  meta: {
    title: "Corpoceleste — Shirts und Drucke im Handsiebdruck, Bergamo",
    description:
      "Corpoceleste, Andrea Baldelli in Nembro (Bergamo): Shirts, Shopper und Künstlerdrucke im Handsiebdruck. Limitierte Editionen, kein Print-on-Demand. Versand nach Italien und in die EU.",
  },
  home: {
    title: "Shirts und Drucke im Handsiebdruck",
    lede: "Corpoceleste: einfarbiger Künstlersiebdruck, von Hand gedruckt in Nembro / Bergamo. Siebgedruckte Shirts, Shopper, Künstlerdrucke und limitierte Editionen — nummerierte Stücke, kein Print-on-Demand. Versand in Italien und Europa.",
    stageAlt: "Corpoceleste — holographischer Siebdruck",
  },
  nav: {
    main: "Hauptnavigation",
    shop: "Shop",
    artists: "Künstler",
    news: "News",
    workshops: "Kurse",
    bio: "Bio",
    contact: "Kontakt",
    cart: "Warenkorb",
    menu: "Menü",
    language: "Sprache",
    skip: "Zum Inhalt",
    tagline: "Künstlerischer Siebdruck",
    brandMark: "Corpoceleste",
    brandWord: "Corpoceleste",
  },
  footer: {
    studio: "Atelier",
    subscribe: "Abonnieren",
    made: "Made in Bergamo.",
    social: "Social",
    terms: "AGB",
    privacy: "Datenschutz",
    cookies: "Cookies",
    account: "Konto",
  },
  newsletterPopup: {
    title: "Melde dich für den Newsletter an!",
    body: "KEIN SPAM, versprochen — nur Updates zu neuen Drops!",
    close: "Schließen",
  },
  shop: {
    soldOut: "Ausverkauft",
    soldBadge: "Ausverkauft",
    preorderBadge: "Pre-order",
    lowStockBadge: "Fast ausverkauft",
  },
  product: {
    size: "Größe",
    add: "In den Warenkorb",
    sold: "Ausverkauft.",
    sizeOut: "Ausverkauft",
    stockLeft: (n: number) => (n === 1 ? "1 Stück" : `${n} Stück`),
    preorder: "Pre-order. Versand, sobald der Druck fertig ist.",
    lowStock: "Nur noch wenige Stück.",
    reprint: "Nachdruck anfragen",
    printOne: "Siebdruck, eine Farbe",
    vatIncluded: "Preis inkl. MwSt.",
    compositionLabel: "Wie auf dem eingenähten Etikett.",
    sizeChart: "Größentabelle",
    sizeGuideLink: "Größenratgeber",
    sizeChest: "A. Breite",
    sizeLength: "B. Länge",
    sizeSleeve: "C. Ärmel",
    sizeUnit: "cm",
    sizeChartNote:
      "Maß des flach liegenden Kleidungsstücks, in Zentimetern. A = Breite Naht zu Naht unter den Achseln (nicht der Umfang). Vergleich mit einem Shirt, das dir passt. Steht auf dem eingenähten Etikett eine andere Faserzusammensetzung, gilt das Etikett.",
    careGuideAlt: "Pflegehinweise für siebgedruckte Corpoceleste-Shirts",
    galleryPrev: "Vorheriges Foto",
    galleryNext: "Nächstes Foto",
    shipLine: "Versand in Italien und Europa — Kosten an der Kasse.",
    imageAlt: (kind: "shirt" | "print" | "shopper" | "edition", title: string, artist: string) => {
      const withArtist = artist && artist !== title;
      if (kind === "print") {
        return withArtist
          ? `Künstlerdruck „${title}“ von ${artist}, limitierte Edition Corpoceleste Bergamo`
          : `Künstlerdruck „${title}“, limitierte Edition Corpoceleste Bergamo`;
      }
      if (kind === "shopper") {
        return withArtist
          ? `Siebgedruckte Shopper „${title}“ von ${artist}, handgedruckt Corpoceleste Bergamo`
          : `Siebgedruckte Shopper „${title}“, handgedruckt Corpoceleste Bergamo`;
      }
      if (kind === "edition") {
        return withArtist
          ? `Künstleredition „${title}“ von ${artist}, handgemachter Siebdruck Corpoceleste Bergamo`
          : `Künstleredition „${title}“, handgemachter Siebdruck Corpoceleste Bergamo`;
      }
      return withArtist
        ? `Siebgedrucktes Shirt „${title}“ von ${artist}, Baumwolle handgedruckt in Bergamo — Corpoceleste`
        : `Siebgedrucktes Shirt „${title}“, Baumwolle handgedruckt in Bergamo — Corpoceleste`;
    },
    imageAltDetail: (base: string, n: number) => `${base} — Detail ${n}`,
    colors: {
      Nero: "Schwarz",
      Viola: "Violett",
    },
    compositions: {
      "100% cotone": "100% Baumwolle",
      "100% cotone biologico": "100% Bio-Baumwolle",
    },
  },
  cart: {
    title: "Warenkorb",
    empty: "Der Warenkorb ist leer.",
    total: (n: number) => `Summe ${n} €`,
    totalLabel: "Summe",
    remove: "Entfernen",
    close: "Schließen",
    checkout: "Kasse",
    sizeOf: (title: string) => `Größe ${title}`,
    qtyDown: "Menge verringern",
    qtyUp: "Menge erhöhen",
    shipping: "Versand",
    shippingLater: "später berechnet",
    viewPage: "Warenkorb-Seite öffnen",
    sizeUnavailable: "Diese Größe ist nicht mehr verfügbar — wähle eine andere oder entferne die Zeile.",
  },
  checkout: {
    title: "Kasse",
    empty: "Der Warenkorb ist leer.",
    shippingTitle: "Kurz zum Versand",
    shippingBody:
      "Hinter diesem Shop steht nur eine Person: Ich entwerfe, drucke, verpacke und verschicke alles selbst, von Hand. Der Versand erfolgt zweimal pro Woche, und den Tracking-Code erhältst du, sobald das Paket an den Paketdienst übergeben wurde, also nicht immer am selben Tag. Ich beantworte E-Mails, sobald ich kann, in der Regel innerhalb weniger Werktage. Wenn du das Paket zu einem bestimmten Termin brauchst, schreib mir bitte vor der Bestellung, dann sage ich dir, ob es machbar ist.",
    termsLead: "Ich habe die Versandzeiten und die ",
    termsLink: "Verkaufsbedingungen",
    termsTail: " gelesen, inklusive Widerruf und Gewährleistung.",
    vatIncluded: "Preise in Euro, inklusive MwSt. Versand wird mit Sendcloud für Italien und die EU berechnet.",
    payObligation: "Mit dem Button gibst du eine zahlungspflichtige Bestellung ab.",
    readPrivacy: (privacy: string) => `Ich habe die ${privacy} gelesen.`,
    privacyLink: "Datenschutzhinweise",
    shipTo: "Versand",
    deliveryCourier: "Lieferung nach Hause",
    deliveryPickup: "Abholung in der Region Bergamo — 0 €",
    deliveryPickupNote:
      "Ort, Tag und Uhrzeit stimmen wir so ab, dass es für beide passt. Nach der Bestellung schreibe ich dir.",
    shipCountry: "Land",
    shipZip: "Postleitzahl",
    italy: "Italien",
    europe: "Europa",
    shippingQuoteLoading: "Versand wird berechnet…",
    shippingQuoteError: "Versand für dieses Land oder diese PLZ nicht verfügbar. Prüfe sie oder schreib mir.",
    shippingQuoteNeedZip: "Land und Postleitzahl wählen (Italien oder EU), um den Versand zu berechnen.",
    shippingPickupReady: "Abholung · 0,00 €",
    paypal: "PayPal",
    paypalBack: "Zurück zu Corpoceleste",
    payTitle: "Zahlung wählen",
    methodPaypal: "PayPal (Karte) / Apple Pay / Google Pay",
    applePay: "Apple Pay",
    googlePay: "Google Pay",
    bank: "Überweisung",
    bankNote:
      "Der Überweisungsbetrag enthält Ware und Versand (gleiche Sendcloud-Quote wie PayPal). Schick das Formular: du bekommst sofort eine E-Mail mit IBAN, Betrag und der Bestellnummer für den Verwendungszweck. Die Bestellung kommt mit Zahlungseingang zustande; bis dahin ist das Stück nicht reserviert.",
    bankAmountDue: "Zu überweisender Betrag",
    bankAmountOfWhichShip: "davon Versand",
    name: "Vor- und Nachname",
    email: "E-Mail",
    phone: "Telefon (optional)",
    address: "Adresse (Straße und Hausnummer)",
    city: "Ort",
    province: "Provinz / Region (optional)",
    notes: "Anmerkungen",
    sendOrder: "Zahlungspflichtig bestellen",
    unlockPay: "AGB und Datenschutz akzeptieren, Daten ausfüllen und (bei Versand) die Berechnung abwarten.",
  },
  account: {
    title: "Konto",
    authTitle: "Anmeldung",
    loading: "Wird geladen…",
    authStatus: "Link wird geprüft…",
  },
  forms: {
    name: "Name",
    email: "E-Mail",
    message: "Nachricht",
    notes: "Anmerkungen",
    send: "Senden",
    subscribe: "Abonnieren",
    newsletterEmail: "E-Mail für den Newsletter",
    privacy: "Datenschutzhinweise",
    privacyCheck: (privacy: string) => `Ich habe die ${privacy} gelesen.`,
    newsletterCheck: (privacy: string) =>
      `Ich möchte den Newsletter. Ich habe die ${privacy} gelesen.`,
    privacyLead: "Ich habe die ",
    newsletterLead: "Ich möchte den Newsletter. Ich habe die ",
    privacyTail: " gelesen.",
  },
  contact: {
    title: "Kontakt",
    previousShop: "Vorheriger Shop, 2012–2019.",
    paintings: "Malerei und parallele Projekte von Andrea Baldelli.",
    linksTitle: "Kontakt und Social",
    pastTitle: "Frühere Projekte",
    photoAlt: (name: string) =>
      `${name}, Siebdrucker Corpoceleste — Atelier für künstlerischen Siebdruck und handgedruckte Shirts in Bergamo`,
  },
  workshops: {
    title: "Kurse",
    introTitle: "",
    intro:
      "Neben dem praktischen Druck hat mich die Didaktik der Technik immer interessiert: ich unterrichte Siebdruck schon seit kurz nach meinem Anfang, mehr oder weniger in ganz Italien und auch im Ausland.\n\nWenn du an einem meiner Siebdruckkurse teilnehmen willst, schau unten in die Liste der Termine, oder trag dich über das Formular in die WARTELISTE ein: wenn wir genug Leute sind, machen wir einen in meinem Atelier in Bergamo.\n\nBist du ein Verein, eine Schule, eine Siebdruckerei, eine Galerie oder hast du einen Raum und willst einen Kurs in deiner Stadt organisieren, schreib über das andere Formular (WORKSHOP-ORGANISATION) und wir sprechen darüber.",
    waitlist: "Warteliste",
    waitlistBody:
      "Workshop in meinem Atelier in Bergamo: melde dich, wenn du interessiert bist; sobald genug Leute auf der Liste sind, schreibe ich euch und wir legen einen Termin fest (Samstag oder Sonntag).",
    onSite: "Workshop-Organisation",
    onSiteBody:
      "Schreib mir, um einen Workshop in deiner Stadt zu organisieren. Ich habe eine transportable Version aller nötigen Maschinen — es braucht nur einen Raum, einen Tisch und fließendes Wasser.",
    spaceName: "Name und Ort",
    city: "Stadt / Ort",
    archive: "Archiv",
    since: "Frühere Siebdruck-Workshops.",
    upcoming: "Nächste Workshops",
    upcomingLead: "Zur Anmeldung kontaktiere den Organisator des Termins, der dich interessiert.",
    upcomingEmpty: "Keine öffentlichen Termine. Nutze die Warteliste oben, oder schlage einen Workshop bei euch vor.",
    organizedBy: "Organisiert von",
    signup: "Anmelden",
    studioAlt:
      "Corpoceleste Siebdruck-Workshop in Bergamo — Kurs für Handdruck auf Shirts und Papier",
  },
  bio: {
    title: "Bio",
    print: "Druck",
    printBody: "Anlagen, Farben, Abläufe, Schulung.",
    printCv:
      "Schulung des Personals von Za.Er. in Asmara, im Atelier und in Eritrea. Leiter F&E bei Quaglia.",
    live: "Live-Druck",
    liveBody: "Siebe vor Ort bei Veranstaltungen.",
    about: "Worum geht es",
    optPrint: "Druckberatung",
    optStaff: "Personalschulung",
    optLive: "Live-Druck",
    optOther: "Anderes",
  },
  news: {
    title: "News",
    empty: "Noch keine Beiträge.",
    imageAlt: (title: string) =>
      `${title} — Corpoceleste News, siebgedruckte Shirts und Künstlerdrucke Bergamo`,
    imageAltGallery: (title: string, n: number) =>
      `${title} — Corpoceleste Galerie, künstlerischer Siebdruck und tragbare Kunst (${n})`,
  },
  artists: {
    title: "Künstler",
    closed: "Liste in Vorbereitung — vorerst Bio, Kurse oder Kontakt.",
  },
  sizeGuide: {
    title: "Größenratgeber — T-Shirt-Modelle",
    lede: "",
    howTitle: "Richtig messen",
    howBody:
      "Nimm ein Shirt, das dir gut passt, lege es flach hin und miss in Zentimetern mit dem Maßband (siehe Abbildung):",
    howChest:
      "A — Breite: Naht zu Naht unter den Achseln (nicht der Körperumfang).",
    howLength:
      "B — Länge: vom höchsten Punkt der Schulter (neben dem Hals) bis zum Saum.",
    figureAlt: "Flach liegendes Shirt mit Maßen A Breite und B Länge.",
    tipLabel: "Passform-Tipps:",
    tipRegular:
      "Regular Fit mit lässigem Schnitt. Liegt man nach dem Messen und der Tabelle zwischen zwei Größen, empfehlen wir die größere.",
    tipStretch:
      "engerer Schnitt am Körper. Liegt man nach dem Messen und der Tabelle zwischen zwei Größen, wählt man nach Geschmack die kleinere (enger) oder die größere (weiter).",
    colSize: "Größe",
    colChest: "A. Breite (cm)",
    colLength: "B. Länge (cm)",
    colSleeve: "C. Ärmel (cm)",
    modelFallback: "Baumwoll-Shirt",
    faqMeasureQ: "Wie messe ich ein Shirt für die richtige Größe?",
    faqMeasureA:
      "Lege ein Shirt, das dir passt, flach hin und miss in Zentimetern: A unter den Achseln (Breite), B von der Schulter zum Saum. Vergleiche mit der Tabelle.",
    faqBetweenQ: "Ich liege zwischen zwei Größen — welche nehmen?",
    faqBetweenA:
      "Beim Regular-Modell empfehlen wir die größere. Beim engen Modell nach Geschmack die kleinere (enger) oder die größere (weiter).",
    faqUnitQ: "Sind die Maße in Zentimetern am flach liegenden Kleidungsstück?",
    faqUnitA:
      "Ja: Tabelle am flach liegenden Kleidungsstück in Zentimetern, nicht Körperumfang. Weicht das eingenähte Etikett in der Zusammensetzung ab, gilt das Etikett.",
  },
  thanks: {
    received: "Erhalten",
    order: "Bestellung eingegangen",
    contact: "Ich antworte per E-Mail.",
    newsletter: "Ich habe dir eine Bestätigungs-E-Mail geschickt: Link klicken, um den Newsletter zu aktivieren.",
    newsletterDoneTitle: "Danke",
    newsletterDone: "Du bist für den Corpoceleste-Newsletter angemeldet. Ich schreibe, wenn es Neuigkeiten aus dem Atelier gibt.",
    newsletterError:
      "Die Bestätigungs-E-Mail konnte ich nicht senden. Versuch es gleich noch einmal oder schreib an info@corpoceleste.eu.",
    reprint: "Wenn ich nachdrucke, gebe ich Bescheid.",
    waitlist: "Wenn die Gruppe steht, lege ich den Termin fest.",
    bank: "Prüfe deine E-Mail: IBAN, Betrag und die Bestellnummer für den Verwendungszweck stehen dort. Die Bestellung kommt mit Zahlungseingang zustande.",
    bankWithRef: (ref: string) =>
      `Deine Bestellnummer ist ${ref}. Prüfe die E-Mail: IBAN, Betrag und Verwendungszweck. Schreib ${ref} in den Verwendungszweck der Überweisung. Die Bestellung kommt mit Zahlungseingang zustande.`,
    paypal:
      "Danke für deine Bestellung: wenn das von dir gewählte Zahlungssystem die Transaktion bestätigt, erhältst du in Kürze eine Bestätigungs-E-Mail.",
    withdrawal:
      "Widerruf erfasst. Du erhältst per E-Mail eine Empfangsbestätigung mit Inhalt, Datum und Uhrzeit; danach schreibe ich zur Rücksendung.",
  },
  notFound: {
    title: "Seite nicht gefunden",
    body: "Diese Seite gibt es nicht.",
  },
  privacy: {
    title: "Datenschutz",
    lede: "Wer die Daten verarbeitet, wozu, und wer sie erhält.",
    updated: "Stand: 23. November 2026 (Hinweisversion 2026-11-23).",
    controller: "Verantwortlicher",
    controllerBody: (name: string, sede: string) =>
      `${name}, für die Website Corpoceleste. Sitz: ${sede}.`,
    vat: (id: string) => `USt-IdNr. ${id}.`,
    contact: "Kontakt:",
    cookies: "Cookies und Speicher",
    cookiesP1:
      "Keine Profiling- oder Werbe-Cookies: deshalb gibt es kein Banner (Leitlinien der italienischen Datenschutzbehörde vom 10.06.2021: Banner nur bei nicht technischen Trackern). Der Warenkorb bleibt nur in deinem Browser. Umami Analytics erzeugt aggregierte Statistiken nur für diese Website, ohne Cookies auf dem Gerät und ohne Profiling, und respektiert Do Not Track — konfiguriert als Analytics, die technischen Mitteln gleichgestellt sind. Im Künstlerbereich nutzen wir ein technisches HttpOnly-Sitzungs-Cookie (cc_portal_session), nötig für den Login.",
    cookiesP3:
      "Warenkorb und Bestellübersicht bleiben auf deinem Gerät, nicht auf einem Server von uns.",
    cookiesPaypal:
      "An der Kasse laden wir erst nach Annahme von AGB und Datenschutz die für die Zahlung nötigen Skripte von PayPal (auch Karte und Apple Pay) und Google Pay; es gelten deren Cookies und Datenschutzhinweise",
    cookiesMore: "Details in der",
    cookiesMoreLink: "Cookie-Richtlinie",
    data: "Welche Daten, wozu",
    dataIntro: "Wir verarbeiten nur, was du uns schreibst:",
    dataOrder:
      "Name, E-Mail, Telefon, Adresse, Bestellung — zum Versand und für die Buchhaltung.",
    dataPaypal: "zahlst du mit PayPal, Karte, Apple Pay oder Google Pay, verarbeitet PayPal die Zahlungsdaten; Name, E-Mail, Telefon und Adresse erhalte auch ich für Bestellung und Versand.",
    dataForms: "Name, E-Mail, Nachricht — zum Antworten, dann löschen wir sie.",
    dataNewsletter: (email: string) =>
      `nur die E-Mail, wenn du das Kästchen ankreuzst. Wir speichern den Nachweis der Einwilligung (Datum, Hinweisversion, IP und User-Agent bei der Bestätigung). Widerruf jederzeit an ${email} oder über den Link in den Mails.`,
    noProfiling: "Kein Profiling für Werbung.",
    basis: "Warum wir Daten verarbeiten und wie lange wir sie speichern",
    basisItems: [
      "Bestellungen, Versand, Rechnungen — Vertragserfüllung und steuerliche Pflichten (Art. 6 Abs. 1 lit. b und c DSGVO). 10 Jahre gespeichert, wie für Buchhaltungsunterlagen vorgeschrieben.",
      "Widerruf und Gewährleistung — rechtliche Verpflichtung (Art. 6 Abs. 1 lit. c). Zusammen mit der Bestellung gespeichert.",
      "Kontakt, Kurse, Beratung, Nachdrucke — Beantwortung deiner Anfrage (Art. 6 Abs. 1 lit. b). Gelöscht spätestens 12 Monate nach dem letzten Austausch.",
      "Newsletter — Einwilligung (Art. 6 Abs. 1 lit. a), bis zur Abmeldung. Danach bleibt nur die als „abgemeldet“ markierte Adresse, damit wir dir nicht mehr schreiben.",
      "Künstlerbereich — Vertrag mit dem Künstler (Art. 6 Abs. 1 lit. b), für die Dauer der Zusammenarbeit und danach 10 Jahre für die Abrechnung.",
      "Schutz der Formulare vor Missbrauch — berechtigtes Interesse (Art. 6 Abs. 1 lit. f). IP-Adresse innerhalb von 24 Stunden gelöscht.",
      "Umami-Statistiken — cookielose, aggregierte Analytics nur für diese Website mit Do Not Track; den technischen Mitteln gleichgestellt nach den Cookie-Leitlinien der italienischen Behörde 2021 (kein Profiling, keine Verknüpfung mit unseren anderen Dateien). Speicherung bei Umami gemäß deren Hinweis.",
    ],
    basisTail:
      "Bestelldaten sind für den Versand nötig; alles andere ist freiwillig. Keine automatisierten Entscheidungen.",
    recipients: "Wer die Daten erhält",
    transfers: "Übermittlungen außerhalb der EU",
    transfersBody:
      "Seiten auf GitHub (USA). Bestand, PayPal-Webhook, Formulare und Mails auf Vercel und Resend (USA). Datenbank für Bestellungen, Newsletter und Künstlerbereich auf Turso (US-Unternehmen). Besuchsstatistiken auf Umami Cloud (US-Unternehmen). Zahlungen auf PayPal. Formulare laufen nur über die Vercel-API (kein FormSubmit in Produktion). Liegt kein Angemessenheitsbeschluss der Europäischen Kommission vor, erfolgen Übermittlungen an diese Anbieter über die Standardvertragsklauseln (SCC) der Kommission und/oder — sofern der Anbieter zertifiziert ist — im Rahmen des EU–US Data Privacy Framework (DPF), ergänzt durch die technischen Maßnahmen des Dienstes (HTTPS, eingeschränkte Zugänge).",
    formsubmit:
      "in Produktion nicht genutzt. Wenn es hier erscheint, ist die Formular-API nicht konfiguriert. US-Unternehmen. Hinweise:",
    paypalRecv: "wenn du mit PayPal zahlst (Sitz in Europa, Gruppe auch in den USA).",
    github: "hostet die öffentlichen Seiten. Hinweise auf github.com.",
    vercel: "PayPal-Webhook, Bestand, Formulare, Künstlerbereich, Bestätigungsmails. Bestelldaten, keine Karte.",
    resend: "versendet Mails (Bestellung, Widerruf, Kontakt, Newsletter, Kurse), Absender Corpoceleste.",
    umami:
      "aggregierte Statistiken nur für diese Website, ohne Cookies und ohne Profiling; technischen Mitteln gleichgestellt (italienische Behörde 2021); respektiert Do Not Track. Hinweise:",
    turso: "Datenbank für Bestellungen, Newsletter-Abonnenten und Künstlerbereich.",
    sendcloud: "Versandberechnung an der Kasse (Land und PLZ) und Versandetiketten (Name, Adresse, Telefon).",
    googlePay: "wenn du mit Google Pay zahlst; die Zahlung läuft dann über PayPal.",
    couriers: "Paketdienste, nur zum Versand einer Bestellung.",
    noSell: "Daten werden nicht verkauft und nicht für Werbung Dritter weitergegeben.",
    minors: "Minderjährige",
    minorsBody:
      "Website und Shop richten sich nicht an Personen unter 18 Jahren. Wir erheben wissentlich keine Daten von Minderjährigen.",
    rights: "Rechte",
    rightsBody:
      "Du kannst Auskunft, Berichtigung, Löschung, Einschränkung, Widerspruch und, soweit es gilt, Datenübertragbarkeit verlangen, per Mail an",
    rightsTail:
      "Schreib in der E-Mail, welches Recht du ausübst, und wie wir dich erkennen können (z. B. die E-Mail der Bestellung oder des Newsletters). Ich antworte in der Regel innerhalb von 30 Tagen. Newsletter jederzeit widerrufen (Link in den Mails oder schreib mir). Beschwerde: Garante privacy,",
    orderBank: "Bestellung (Überweisung)",
    payPaypal: "PayPal-Zahlung",
    formsLabel: "Kontakt, Kurse, Beratung, Nachdruck",
    newsletter: "Newsletter",
  },
  cookiePolicy: {
    title: "Cookie-Richtlinie",
    lede: "Kein Profiling. Warenkorb im Browser. Analytics ohne Cookies. PayPal und Google Pay an der Kasse erst nach Zustimmung.",
    updated: "Stand: 23. November 2026.",
    noBanner: "Kein Banner",
    noBannerBody:
      "Keine Profiling- oder Werbe-Cookies und keine Ad-Pixel: deshalb gibt es kein Banner. Die Leitlinien der italienischen Datenschutzbehörde (10.06.2021) verlangen ein Banner nur bei nicht technischen Trackern. Umami ist als Analytics konfiguriert, die technischen Mitteln gleichgestellt sind (aggregiert, eine Website, keine Cookies, Do Not Track).",
    onSite: "In deinem Browser",
    onSiteBody:
      "Warenkorb und Zusammenfassung nach dem Checkout bleiben auf deinem Gerät (localStorage / sessionStorage), nicht auf einem Server von uns. Sie dienen nur dem Shop. Im Künstlerbereich setzen wir nach dem Login ein technisches HttpOnly-Sitzungs-Cookie (Name: cc_portal_session), nötig zur Authentifizierung und nicht zum Profiling.",
    third: "Dritte",
    thirdBody:
      "Umami Analytics: aggregierte Statistiken, ohne Cookies; bei aktivem Do Not Track trackt das Skript nicht. An der Kasse laden wir erst nach AGB und Datenschutz die für die Zahlung nötigen Skripte von PayPal und Google Pay. Gibst du eine PLZ ein, gehen nur Land und PLZ an zippopotam.us.",
    table: "Tabelle der Werkzeuge",
    colName: "Name",
    colCategory: "Kategorie",
    colDuration: "Dauer",
    colProvider: "Anbieter / wo",
    rows: [
      {
        name: "Warenkorb / Übersicht (localStorage, sessionStorage)",
        category: "Technisch — für den Shop unbedingt nötig",
        duration: "Bis zum Leeren des Warenkorbs oder Löschen der Website-Daten",
        provider: "Nur auf deinem Gerät (erste Partei)",
      },
      {
        name: "cc_portal_session",
        category: "Technisch — Sitzung Künstlerbereich",
        duration: "Sitzung / Ablauf des Login-Cookies",
        provider: "Corpoceleste (HttpOnly, Vercel-API)",
      },
      {
        name: "Umami Analytics (Skript, keine Cookies)",
        category: "Analytics ≈ technisch (italienische Behörde 2021)",
        duration: "Kein Cookie auf dem Gerät; Speicherung bei Umami laut deren Policy",
        provider: "Umami Software, Inc. (USA) — umami.is/privacy",
      },
      {
        name: "PayPal SDK / Zahlungs-Cookies",
        category: "Für die angeforderte Zahlung nötig",
        duration: "Laut PayPal (oft Sitzung + Konto-Cookies bei Login)",
        provider: "PayPal — an der Kasse erst nach Annahme von AGB/Datenschutz",
      },
      {
        name: "Google Pay (pay.js)",
        category: "Für die angeforderte Zahlung nötig (bei Google Pay)",
        duration: "Laut Google / PayPal",
        provider: "Google — an der Kasse erst nach Annahme von AGB/Datenschutz",
      },
      {
        name: "zippopotam.us (PLZ→Ort)",
        category: "Technisch — Adress-Autocomplete",
        duration: "Nur Transit; nicht von Corpoceleste gespeichert",
        provider: "zippopotam.us — nur Land und PLZ",
      },
    ],
    manage: "Wie du sie entfernst",
    manageBody:
      "Browser-Einstellungen → Website-Daten. Oder den Warenkorb hier leeren. Im Künstlerbereich: abmelden (das Sitzungs-Cookie läuft ab). Bei PayPal: Cookies im Konto oder in den Browser-Einstellungen. Für Umami Content-Blocker oder in der Konsole: localStorage.setItem('umami.disabled', '1').",
    privacyLink: "Vollständiger Datenschutzhinweis",
    contact: "Kontakt Verantwortlicher:",
  },
  terms: {
    title: "Verkaufsbedingungen",
    lede: "Wer verkauft, was du kaufst, wie bezahlt wird, wie du widerrufst.",
    updated: "Stand: 23. November 2026.",
    seller: "Verkäufer",
    vatLabel: "USt-IdNr.:",
    reaLabel: "Handelsregister:",
    sdiLabel: "SDI-Code:",
    pecLabel: "PEC:",
    ibanLabel: "IBAN:",
    ibanHolderLabel: "Kontoinhaber:",
    vatMissing: "USt-IdNr.: ich veröffentliche sie, sobald sie aktiv ist.",
    contactLabel: "Kontakt:",
    contactPrimaryEmail:
      "Hauptkontakt für vorvertragliche Informationen und Support ist die angegebene E-Mail (und die PEC, falls veröffentlicht). Eine Telefonnummer wird hier ergänzt, sobald verfügbar.",
    scope: "Geltungsbereich",
    scopeBody:
      "Diese Bedingungen gelten für Käufe auf dieser Website. Sie sind für Verbraucher geschrieben, also für Käufe außerhalb einer gewerblichen oder beruflichen Tätigkeit. Website und Shop richten sich nicht an Personen unter 18 Jahren. Mit der Bestellung akzeptierst du die zum Zeitpunkt der Bestellung veröffentlichte Fassung.",
    products: "Was ich verkaufe",
    productsBody:
      "Von Hand gedruckte Siebdrucke in limitierter Auflage: Shirts, Papierdrucke, nummerierte Stücke. Weil von Hand gedruckt wird, gehören kleine Abweichungen bei Register, Farbe und Position zum Stück und sind keine Mängel. Fotos sind Anhaltspunkte: Farben können je nach Bildschirm leicht abweichen.",
    prices: "Preise",
    pricesBody:
      "Preise verstehen sich in Euro und inklusive MwSt., sofern nicht anders angegeben. Der Versand wird getrennt berechnet: an der Kasse ermittelt Sendcloud aus Land und PLZ den günstigsten Carrier und der Betrag fließt in die zu zahlende Summe (PayPal oder Überweisung).",
    order: "Zustandekommen der Bestellung",
    orderBody:
      "Mit PayPal, Karte, Apple Pay oder Google Pay kommt der Vertrag zustande, wenn du die Zahlung an der Kasse abschließt, und du erhältst die Bestätigung per E-Mail. Bei Überweisung kommt er mit Zahlungseingang zustande (siehe Zahlung). Ist ein Stück nach der Zahlung weg, melde ich mich und erstatte.",
    payment: "Zahlung",
    paymentBody:
      "PayPal (auch Kartenzahlung läuft über PayPal) oder Banküberweisung. Ich erhalte und speichere keine Kartendaten: bei PayPal läuft die Zahlung über die Systeme von PayPal. Bei Überweisung ist das Absenden des Formulars eine Bestellanfrage: der Vertrag kommt mit Zahlungseingang zustande. Bis dahin ist das Stück nicht reserviert: ist es inzwischen ausverkauft, sage ich dir Bescheid und erstatte bereits Gezahltes vollständig.",
    shipping: "Versand und Lieferung",
    shippingBody: (days: string) =>
      `Ich packe und verschicke selbst aus dem Atelier, in der Regel innerhalb von ${days} Werktagen nach bestätigter Zahlung. In jedem Fall liefere ich innerhalb von 30 Tagen nach Vertragsschluss, sofern nichts anderes schriftlich vereinbart ist. Die Gefahr von Verlust oder Beschädigung geht bei Übergabe des Pakets auf dich über. Kommt ein Paket sichtbar beschädigt an, nimm es unter Vorbehalt an und schreib mir.`,
    withdrawal: "Widerrufsrecht: 14 Tage",
    withdrawalBody:
      "Du hast 14 Tage Zeit, ohne Angabe von Gründen zu widerrufen. Die Frist beginnt an dem Tag, an dem du (oder eine von dir benannte Person) das Paket in Besitz nimmst; bei mehreren getrennt gelieferten Stücken ab dem letzten.",
    withdrawalHow: "Zum Widerruf kannst du das Online-Formular nutzen oder mir eine E-Mail schreiben:",
    withdrawalLink: "Formular öffnen",
    withdrawalEffects:
      "Nach der Mitteilung hast du 14 Tage, um das Stück zurückzuschicken. Ich erstatte alles, was du gezahlt hast, inklusive Standardversand hin, innerhalb von 14 Tagen ab dem Tag, an dem mich dein Widerruf erreicht, über dasselbe Zahlungsmittel. Ich kann die Erstattung zurückhalten, bis ich das Stück zurückhabe oder du den Rückversand nachweist, je nachdem, was früher eintritt. Die Rücksendekosten trägst du. Für einen Wertverlust haftest du, wenn du das Stück über das hinaus benutzt hast, was zur Prüfung von Beschaffenheit und Eigenschaften nötig ist: probier es wie im Laden.",
    withdrawalExceptions:
      "Kein Widerrufsrecht besteht bei Stücken, die nach deinen Maßen gefertigt oder eindeutig auf deine Wünsche zugeschnitten sind (Art. 59 Verbrauchergesetzbuch). Personalisierte Stücke kennzeichne ich vor dem Kauf.",
    warranty: "Gesetzliche Gewährleistung",
    warrantyBody:
      "Für alles, was ich verkaufe, gilt die gesetzliche Gewährleistung von 2 Jahren ab Lieferung (Art. 128 ff. Verbrauchergesetzbuch). Ist ein Stück mangelhaft oder nicht wie beschrieben, hast du Anspruch auf kostenlose Nachbesserung oder Ersatz und, wenn das unmöglich ist oder nicht hilft, auf Minderung oder Vertragsauflösung mit Erstattung. Schreib mir mit Fotos und Bestellnummer: Rücksendekosten bei Mangel trage ich. Die Gewährleistung ist etwas anderes als der Widerruf und gilt weit über die 14 Tage hinaus.",
    complaints: "Beschwerden und Streitigkeiten",
    complaintsBody:
      "Bei Problemen schreib zuerst mir: ich antworte innerhalb weniger Tage, und in der Praxis erledigt sich das so. Ich bin keiner bestimmten AS-Stelle angeschlossen. Kommen wir nicht zusammen, kannst du dich trotzdem an eine beim italienischen Unternehmensministerium gelistete Stelle wenden. Die europäische OS-Plattform wurde im Juli 2025 abgeschaltet und steht nicht mehr zur Verfügung.",
    law: "Anwendbares Recht",
    lawBody:
      "Italienisches Recht. Wohnst du in einem anderen EU-Land, bleiben die günstigeren Schutzvorschriften von dort. Gericht: wo du wohnst.",
  },
  withdrawal: {
    title: "Widerruf",
    entry: "Widerrufsformular",
    lede: "Teile den Widerruf einer Bestellung auf dieser Website mit. Du hast 14 Tage ab Lieferung.",
    intro:
      "Daten ausfüllen, Zusammenfassung lesen, bestätigen. Nach der Bestätigung bekommst du per E-Mail eine Empfangsbestätigung mit dem Inhalt der Erklärung sowie Datum und Uhrzeit der Übermittlung.",
    legend: "Widerrufserklärung",
    declaration:
      "Hiermit widerrufe ich den Kaufvertrag über die unten angegebenen Waren gemäß Art. 52 des italienischen Verbrauchergesetzbuchs.",
    name: "Vor- und Nachname",
    email: "E-Mail für die Empfangsbestätigung",
    orderRef: "Betroffene Bestellung",
    orderRefHelp: "Bestellnummer, falls vorhanden, sonst Kaufdatum und bestellte Stücke.",
    received: "Lieferdatum (falls bekannt)",
    note: "Anmerkungen",
    noteHelp: "Freiwillig. Eine Begründung ist nicht nötig.",
    continue: "Weiter",
    reviewTitle: "Lesen und bestätigen",
    edit: "Ändern",
    confirm: "Widerruf bestätigen",
    after:
      "Nach der Bestätigung schreibe ich dir innerhalb weniger Tage die Rücksendeadresse. Du hast 14 Tage ab der Mitteilung, um das Stück zurückzuschicken; die Rücksendekosten trägst du.",
    termsLead: "Kosten, Erstattungsfristen und Ausnahmen stehen in den ",
    termsLink: "Verkaufsbedingungen",
    alt: "Alternativ kannst du eine eindeutige Erklärung per E-Mail schicken an",
  },
};

export const ui = { it, en, de } satisfies Record<Locale, typeof it>;
export type Ui = typeof it;
