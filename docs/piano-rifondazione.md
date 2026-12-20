# Piano di rifondazione di Vocal Trainer

Riferimento visivo: il canvas "Vocal Trainer – Redesign proposta" (18 schermate, mobile e desktop).
Stato al 19 dicembre 2026.

## 1. Obiettivo

Rifare l'app su una base pulita, senza toccare i dati né le pipeline di rilascio:

- ultima versione di Expo, con expo-router e un'interfaccia nuova solo in tema scuro;
- una vera PWA (installabile, usabile offline), più l'app Android già su Google Play;
- portare la logica (Firebase, audio, metronomo) adattandola, non riscriverla da zero.

Cosa **non** cambia:

- i dati su Firebase: Realtime Database `/families` e Storage `Uomo/<categoria>`;
- l'identità dell'app su Play: `com.VocalTrainer.app`, owner `gscripts`, slug `VocalTrainer`, `projectId` EAS;
- il flusso di rilascio basato sui tag `v*`.

## 2. Decisioni tecniche

| Area | Scelta | Perché |
|---|---|---|
| Framework | **Expo SDK 58** (React Native 0.88, React 19.3, Node ≥ 22.13) | È l'ultima versione. Va riverificata con `npx create-expo-app@latest` il giorno dello scaffold. |
| Navigazione | **expo-router** | URL veri per ogni schermata: sul web vuol dire link condivisibili e tasto indietro funzionante. |
| UI | **gluestack-ui v5**, inizializzato con `npx gluestack-ui init --nativewind` (NativeWind v4.2.x, Tailwind 3) | NativeWind v5 è ancora una *release candidate*, testata su Expo 57. Si passa a v5 quando diventa stabile. UniWind è da escludere perché serve solo su Expo e il web per noi è centrale. |
| Linguaggio | **TypeScript** | I dati di `/families` hanno una forma precisa: tipizzarla evita gli errori di oggi (`route.params?.…`). |
| Stato | **zustand** con `persist` (AsyncStorage su native, localStorage su web) | È già in uso. In più servono preferenze, progressi e ultima attività. |
| Firebase | JS SDK **modulare** (niente `firebase/compat`) | Oggi `compat` è usato in `useFirebaseInit`, `useStorage` e nella schermata di accesso. |
| Variabili d'ambiente | `EXPO_PUBLIC_*` al posto di `react-native-dotenv` (`@env`) | È il meccanismo nativo di Expo e non richiede un plugin Babel. ⚠️ Vanno rinominate anche nell'environment `production` di EAS. |
| Audio | **expo-audio** per click del metronomo e tracce | `expo-av` resta solo in `Esercizio.js`, che è codice morto. |
| Animazioni | **react-native-reanimated** (cerchio del respiro, equalizzatore) | È già una dipendenza. Va rispettato "riduci movimento" del sistema. |
| Durante l'esercizio | `expo-keep-awake` (su web: Wake Lock API) e `expo-haptics` | Schermo sempre acceso e vibrazione a ogni cambio di passo. |
| Font | Outfit (titoli) e Inter (testo), **inclusi nel bundle** con `expo-font` | Oggi Roboto viene caricato da un URL Google, e offline non funziona. |
| PWA | export web di Expo, `manifest.json` e service worker generato con **Workbox** dopo `expo export` | Expo non genera da solo il service worker. |

## 3. Branch e repository

1. La rifondazione parte da `dev`, sulla branch `features/mvp-redesign`.
2. `dev` non ha i 9 commit di `features/sdk_54` (SDK 54, pipeline di rilascio su tag, docs). Il workflow `release-android.yml`, `eas.json` e `.gitignore` sono stati copiati da lì; il README di rilascio no.
3. Lo scaffold si genera in una cartella temporanea e si porta nella branch **sostituendo** i file dell'app. Restano:
   - `.github/`, `eas.json`, `.nvmrc`, `.npmrc`, `.gitignore`, `README.md`, `docs/`;
   - `assets/sounds/`, `assets/splash.png` (logo 3D), `store-assets/`;
   - il file `.env` locale, con le chiavi rinominate.
4. Le cartelle `android/` e `ios/` sono già ignorate (CNG): le rigenera EAS.
5. Versione `4.0.0`. Si rilascia solo quando tutta la checklist del § 9 è verde.

## 4. Struttura del progetto

```
app/
  _layout.tsx                     provider, font, tema dark, controllo dell'accesso
  (auth)/login.tsx                Accesso: email e password, "Crea account"
  (tabs)/_layout.tsx              tab bar su mobile, barra laterale da 1024px in su
  (tabs)/index.tsx                Oggi (home)
  (tabs)/breathe.tsx              Respira: categorie (/families)
  breathe/[family].tsx            elenco esercizi di una categoria
  (tabs)/vocal.tsx                Vocalizzi: categorie (CATEGORY_LIST)
  vocal/[category].tsx            tracce + mini-player
  (tabs)/piano.tsx                tastiera (orizzontale su native)
  training/[family]/[id].tsx      esercizio a schermo intero, fuori dalle tab
  completed.tsx                   fine sessione
  profile.tsx                     profilo e impostazioni
(nomi di file e cartelle sempre in inglese: sono anche gli URL)
src/
  theme/        token, font, componenti base
  components/   Screen, Card, Tile, PrimaryButton, IconButton, Stepper,
                SegmentedControl, ProgressSegments, Switch, BreathOrb,
                MiniPlayer, NavBar (tab bar / barra laterale)
  features/
    breathing/  tipi, servizio RTDB, motore dell'esercizio, hook
    vocal/      servizio Storage, store del player
    piano/      tastiera, note, campioni
    progress/   giorni di fila, obiettivo, ultima attività, preferiti
  lib/          firebase.ts, storage.ts, platform.ts
```

## 5. Token di design (tema scuro unico)

Sono gli stessi colori del canvas. Vanno messi nel blocco `dark` di `components/ui/gluestack-ui-provider/config.ts`. Il provider va fissato a `mode="dark"` e `app.json` a `userInterfaceStyle: "dark"`.

| Ruolo | Colore | Token gluestack |
|---|---|---|
| Sfondo | `#0E1325` | `background-0` |
| Card | `#171E36` | `background-50` |
| Controlli secondari | `#212A4A` | `background-100` |
| Bordi | `#2B3558` | `outline-100` |
| Testo | `#F2F4FF` | `typography-900` |
| Testo secondario | `#A9B3D3` | `typography-500` |
| **Azione principale** e accento (Play, "Continua", link, cerchio del respiro) | `#8ED1FF` | `primary-500` |
| Testo sopra l'azione | `#0E1325` | `typography-0` |
| Stato (passi fatti, avanzamento, anello obiettivo) | `#F2F4FF` | `typography-900` |

Regole: una sola azione principale per schermata, area di tocco di almeno 44px, contrasto del testo almeno 4.5:1.

## 6. Fasi

Ogni fase finisce con l'app avviabile su Android, su iOS (simulatore) e sul web.

### F0 · Preparazione (½ giorno)
- [ ] Fondere `features/sdk_54` su `master`, poi creare `features/rifondazione`.
- [ ] Esportare un backup di RTDB (già fatto il 19/12) e salvare l'elenco delle tracce su Storage.
- [ ] Decidere cosa fare del nodo legacy `Respirazione` su RTDB (l'app legge solo `/families`).

### F1 · Scaffold e strumenti (1 giorno)
- [ ] `npx create-expo-app@latest` (template di default, con expo-router e TypeScript).
- [ ] `app.json`: nome, slug, owner, package Android, `projectId`, versione 4.0.0, `userInterfaceStyle: "dark"`, plugin (`expo-font`, `expo-audio`, `expo-screen-orientation`).
- [ ] Alias `@/`, ESLint e Prettier come nel progetto attuale (tab, virgolette singole).
- [ ] Variabili `EXPO_PUBLIC_FIREBASE_*`, `EXPO_PUBLIC_STORAGE_PATH`, `EXPO_PUBLIC_CATEGORY_LIST`. Rinominarle anche su expo.dev, nell'environment `production`.
- [ ] `npx expo-doctor` senza errori.

### F2 · Design system (1–2 giorni)
- [ ] `npx gluestack-ui init --nativewind`, poi i token del § 5 e i font inclusi nel bundle.
- [ ] Componenti base del § 4, ognuno con il suo stato attivo, disattivato e "premuto".
- [ ] `NavBar` responsive: tab bar in basso sotto i 1024px, barra laterale sopra.

### F3 · Dati e accesso (1–2 giorni)
- [ ] `lib/firebase.ts`: `initializeApp`. Persistenza dell'accesso con `getReactNativePersistence(AsyncStorage)` su native e `browserLocalPersistence` sul web.
- [ ] Controllo dell'accesso nel layout radice: chi non ha fatto l'accesso va su `(auth)/login`.
- [ ] Tipi per `/families` (forma salvata in memoria di progetto):
  `Family { id, exercises: Exercise[] }`;
  `Exercise { id, name, description, total_duration, skip_metronome?, cycles: { duration, bullets: { definition, duration }[] }[] }`.
- [ ] Servizi `breathing` (RTDB) e `vocal` (Storage: `list` e `getDownloadURL`, percorso `Uomo/<categoria>`, con "Apertura Vocali" che diventa la cartella `AperturaVocali`).
- [ ] Cache locale delle famiglie, per avere gli esercizi anche offline.

### F4 · Schermate, in ordine di valore
1. **Accesso**: email e password, "Crea account", mostra/nascondi password, "Password dimenticata?" (`sendPasswordResetEmail`). Errori leggibili al posto dei codici Firebase.
2. **Allenamento**, la parte più importante:
   - motore puro e testabile: `(exercise, bpm) →` sequenza di battiti, con passo e ciclo correnti;
   - la durata dei passi è in **battiti del metronomo**, non in secondi;
   - fase ricavata dall'inizio del testo: "Inspir…" = espandi, "Espir…" = contrai, il resto = trattieni;
   - cicli con durate diverse (Esercizio 5);
   - esercizi senza metronomo (`skip_metronome`): passi manuali con "Avanti" al posto del Play;
   - click1/click2 con expo-audio, vibrazione a ogni passo, schermo sempre acceso;
   - esercizio precedente e successivo; sul web, Spazio e frecce.
3. **Elenco esercizi** di una categoria, con lo stato (fatto, in corso, da fare) e "Allena in sequenza".
4. **Fine sessione**: riepilogo, "Prossimo", "Ripeti".
5. **Oggi (home)**: giorni di fila, obiettivo, "Continua" (ultima attività di qualsiasi tipo), una riga per Respirazione e una per Vocalizzi, la card del Piano.
6. **Vocalizzi e tracce**: voce femminile mostrata come "Presto". Il player è uno store globale, con mini-player persistente.
7. **Piano**: verificare se `react-native-piano-keyboard` funziona con SDK 58 e la New Architecture; se no, tastiera propria con campioni audio. Orizzontale su native; sul web, tasti A–J.
8. **Profilo**: obiettivo, schermo acceso, suono del metronomo, offline, installazione, logout.

### F5 · Progressi (1–2 giorni)
- [ ] Giorni di fila, minuti di oggi, esercizi completati, ultima attività e preferiti, salvati in locale.
- [ ] Sincronizzazione opzionale su RTDB in `/users/{uid}/progress`. Richiede di aggiornare le regole di sicurezza del database.

### F6 · PWA e web (1–2 giorni)
- [ ] `expo export -p web` e deploy su Netlify, dove il README indica la demo.
- [ ] `manifest.json`: nome, icone 192 e 512 più una *maskable* (dal logo 3D), `theme_color` e `background_color` `#0E1325`, `display: standalone`, scorciatoie Respirazione e Piano.
- [ ] Service worker Workbox: precache dell'interfaccia; cache runtime di font, click e tracce già ascoltate (gli URL di Firebase Storage contengono un token: la chiave della cache va scelta su percorso e nome del file).
- [ ] Richiesta di installazione personalizzata, mostrata dopo la prima sessione completata.
- [ ] `viewport-fit=cover`, `100dvh`, niente rimbalzo dello scroll.

### F7 · Qualità (1–2 giorni)
- [ ] Test unitari (`jest-expo`) sul motore dell'allenamento e sul calcolo dei giorni di fila.
- [ ] Prova manuale su Android reale, simulatore iOS, Chrome desktop e Safari mobile.
- [ ] Accessibilità: etichette sui bottoni con sola icona, area di tocco, contrasto, "riduci movimento".

### F8 · Rilascio
- [ ] Build `preview` su EAS e test interno.
- [ ] Fusione su `master`, tag `v4.0.0`: il workflow esistente fa build e invio su Play (track alpha).
- [ ] `.nvmrc` è `22`: va bene per SDK 58 se la CI installa almeno la 22.13.

## 7. Dipendenze

| Oggi | Destino |
|---|---|
| `expo-av`, `react-native-countdown-component` (fork GitHub), `Esercizio.js` | **Via** (codice morto o sostituito dal nuovo allenamento) |
| `tone`, `tonal`, `react-native-web-lottie`, `react-native-webview`, `react-native-element-timer`, `@lottiefiles/*`, `redux-devtools-extension` | **Via**: nessun file le importa |
| `lottie-react-native` (Loader, CardPlay, Piano) | **Via**: sostituito da skeleton e animazioni Reanimated |
| `pressto`, `usehooks-ts`, `expo-linear-gradient` | **Via**: bastano Pressable, hook propri e colori pieni |
| `react-native-dotenv` | **Via**, sostituito da `EXPO_PUBLIC_*` |
| `firebase` (compat) | **Resta**, ma solo l'API modulare |
| `zustand`, `expo-audio`, `react-native-reanimated`, `expo-screen-orientation`, `lucide-react-native` | **Restano** |
| `react-native-piano-keyboard` | **Da verificare** in F4 |
| `@gluestack-ui/*` v1/v0.1 | **Sostituiti** dai componenti v5 copiati con la CLI |

## 8. Rischi e domande aperte

- **NativeWind v5** è ancora RC: si parte da v4 e si migra dopo. Il costo è basso perché i token sono centralizzati.
- **Variabili su EAS**: se non vengono rinominate, la build di produzione parte senza Firebase. Va fatto prima del primo tag.
- **Tastiera del piano**: la libreria potrebbe non supportare la New Architecture.
- **Firebase su web**: la persistenza dell'accesso è diversa da native. Va provata la PWA installata dopo un riavvio.
- **Voce femminile**: le tracce non ci sono ancora. Il percorso resta parametrico (`Uomo` / `Donna`).
- **Numero di tracce per categoria**: non è noto, si ricava da Storage con `list()`.
- **Nodo `Respirazione`** su RTDB: sembra un duplicato legacy, da confermare prima di eliminarlo.

## 9. Pronto per il rilascio quando

- [ ] Tutte le schermate del canvas sono implementate, su mobile e desktop.
- [ ] Gli esercizi di `/families` (anche Esercizio 5 e quelli senza metronomo) funzionano dall'inizio alla fine.
- [ ] Le tracce partono, si mettono in pausa e si fermano. Il mini-player resta visibile cambiando schermata.
- [ ] La PWA si installa e apre gli esercizi senza rete.
- [ ] `expo-doctor` e i test sono verdi, e la build `preview` è stata provata su un dispositivo reale.

## 10. Stima

Lavorando a tempo parziale, circa **3–4 settimane**: F0–F3 la prima settimana, F4 due settimane, F5–F8 l'ultima.
