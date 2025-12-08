# 🎄 Lahja-arvonta - Jouluinen Lahjojen Vaihto 🎁

Perheen jouluinen lahja-arvontasovellus, joka arpoo automaattisesti joka vuosi lahjojen antajat ja saajat. Sovellus käyttää älykästä algoritmia, joka maksimoi vaihtelun vuosien välillä.

## ✨ Ominaisuudet

- 🎲 **Manuaalinen arvonta**: Aloita arvonta napin painalluksella
- 📊 **Älykkäs algoritmi**: Maksimoi vaihtelun historiallisten tulosten perusteella
- 📜 **Historiallinen näkymä**: Katso aikaisempien vuosien tuloksia
- 🎨 **Kaunis UI**: Moderni, joulun henkinen käyttöliittymä
- 📱 **Responsiivinen**: Toimii sekä mobiilissa että työpöydällä
- 💰 **Ilmainen**: Toimii Firebase Spark-planilla (ei maksullista tiliä vaadita)

## 🚀 Käyttöönotto

### 1. Firebase-projektin luominen

1. Mene [Firebase Consoleen](https://console.firebase.google.com/)
2. Luo uusi projekti nimellä "lahja-arvonta" (tai valitse oma nimi)
3. Ota käyttöön seuraavat palvelut:
   - **Firestore Database** (tuotantotila, aloita locked-tilassa)
   - **Firebase Hosting**
   - **Cloud Functions** (Spark-plan riittää - ILMAINEN!)

### 2. Firebase-asetusten konfigurointi

1. Firebase Console → Project Settings → Your apps → Web app
2. Kopioi Firebase-konfiguraatio
3. Luo `.env` tiedosto projektin juureen (kopioi `.env.example`):

```bash
cp .env.example .env
```

4. Päivitä `.env` tiedosto omilla Firebase-arvoillasi:

```env
VITE_FIREBASE_API_KEY=YOUR_API_KEY
VITE_FIREBASE_AUTH_DOMAIN=YOUR_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET=YOUR_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID=YOUR_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID=YOUR_APP_ID
```

**TÄRKEÄÄ:** `.env` tiedosto on `.gitignore`-listalla, joten se ei päädy versionhallintaan.

### 3. Riippuvuuksien asentaminen

```bash
# Asenna projektin riippuvuudet
npm install

# Asenna Firebase Functions riippuvuudet
cd functions
npm install
cd ..
```

### 4. Firebase CLI:n asentaminen ja kirjautuminen

```bash
# Asenna Firebase CLI globaalisti (jos ei ole jo asennettu)
npm install -g firebase-tools

# Kirjaudu Firebase-tilillesi
firebase login

# Varmista, että käytät oikeaa projektia
firebase use lahja-arvonta
```

### 5. Historiallisen datan lataaminen

```bash
# Lataa vuosien 2016-2025 arvontatulokset Firestoreen
npm run seed
```

### 6. Firestore-sääntöjen käyttöönotto

```bash
# Ota käyttöön Firestore-säännöt (read-only julkisesti)
firebase deploy --only firestore:rules
```

### 7. Firebase Functions käyttöönotto

```bash
# Ota käyttöön arvontafunktio
firebase deploy --only functions
```

**Huom:** Sovellus käyttää HTTP-funktiota, joten Firebase Spark-plan (ilmainen) riittää!

### 8. Päivitä funktio-URL

Avaa `src/App.jsx` ja päivitä `LOTTERY_FUNCTION_URL` omalla projektin ID:lläsi:

```javascript
const LOTTERY_FUNCTION_URL = 'https://europe-north1-SINUN-PROJEKTI-ID.cloudfunctions.net/runLottery';
```

### 9. Sovelluksen käynnistäminen paikallisesti

```bash
# Kehitysmoodi
npm run dev
```

Avaa selaimessa: http://localhost:5173

### 10. Tuotantoon vieminen

```bash
# Rakenna sovellus
npm run build

# Ota käyttöön Firebase Hostingissa
firebase deploy --only hosting
```

Sovellus on nyt saatavilla osoitteessa: `https://lahja-arvonta.web.app` (tai oma projektisi URL)

## 📁 Projektin rakenne

```
lahja-arvonta/
├── src/
│   ├── components/
│   │   ├── LotteryDisplay.jsx      # Nykyisen vuoden arvonnan näyttö
│   │   ├── LotteryDisplay.css
│   │   ├── HistoricalResults.jsx   # Historiallisten tulosten näyttö
│   │   └── HistoricalResults.css
│   ├── data/
│   │   └── historicalResults.js    # Historialliset arvontatulokset
│   ├── services/
│   │   └── firebase.js             # Firebase-konfiguraatio
│   ├── utils/
│   │   └── lotteryAlgorithm.js     # Arvonta-algoritmi
│   ├── App.jsx                     # Pääkomponentti
│   ├── App.css
│   ├── main.jsx
│   └── index.css
├── functions/
│   └── src/
│       ├── index.js                # Firebase Functions
│       └── lotteryAlgorithm.js     # Algoritmi backendiä varten
├── firebase.json                   # Firebase-konfiguraatio
├── firestore.rules                 # Firestore-säännöt
├── seedDatabase.js                 # Tietokannan alustusohjelma
└── README.md
```

## 🎲 Arvonta-algoritmi

Sovellus käyttää älykästä algoritmia, joka:

1. **Analysoi historiallista dataa**: Laskee, kuinka usein kukin henkilö on antanut lahjoja toisilleen
2. **Painottaa vaihtoehdot**: Antaa suuremman painoarvon harvemmille yhdistelmille
3. **Huomioi tuoreet yhdistelmät**: Välttää viime vuosina käytettyjä yhdistelmiä
4. **Varmistaa validiteetin**: 
   - Kukaan ei voi antaa lahjoja itselleen
   - Jokainen antaa ja saa täsmälleen yhden lahjan
5. **Maksimoi vaihtelun**: Pyrkii luomaan mahdollisimman erilaiset yhdistelmät vuosittain

## 🔧 Manuaalinen arvonta

Jos haluat ajaa arvonnan manuaalisesti (ilman automaattista ajastusta), voit kutsua HTTP-funktiota:

```bash
# Aja arvonta nykyiselle vuodelle
curl -X POST https://europe-north1-lahja-arvonta.cloudfunctions.net/manualLottery

# Aja arvonta tietylle vuodelle
curl -X POST https://europe-north1-lahja-arvonta.cloudfunctions.net/manualLottery \
  -H "Content-Type: application/json" \
  -d '{"year": 2026}'
```

## 👨‍👩‍👧‍👦 Osallistujat

- Iskä
- Äiti
- Pasi
- Olli
- Henna
- Mia

## 📝 Lisätietoja

### Arvonnan toiminta

- Arvonta suoritetaan manuaalisesti napin painalluksella
- Funktio tarkistaa, ettei kyseisen vuoden arvontaa ole jo suoritettu
- Jos arvonta on jo tehty, funktio palauttaa virheviestin

### Tietoturva

- Firestore on konfiguroitu read-only-tilaan kaikille käyttäjille
- Vain Firebase Functions voivat kirjoittaa tietokantaan
- Ei vaadi autentikointia (julkinen näkymä)

### Kustannukset

- **Firestore**: Ilmainen pienelle käytölle (päivittäinen lukumäärä pieni)
- **Hosting**: Ilmainen (10GB/kk)
- **Functions**: Ilmainen Spark-planilla (HTTP-funktiot sisältyvät)

**Yhteensä: TÄYSIN ILMAINEN! 💰**

## 🎄 Hyvää Joulua!

Nautitaan yhteisistä joulunvietoista ja yllätyslahjista! 🎅✨
