# SongGraber - Radio Monitoring Sistem

Aplikacija za praćenje i logovanje pesama sa radio stanica u realnom vremenu.

## Karakteristike
- **Upravljanje Stanicama:** Dodajte bilo koji URL radio stanice.
- **Detekcija Pesama:** Automatsko skrapovanje "Now Playing" informacija.
- **Istorija:** Hronološki prikaz svih detektovanih pesama.
- **Filtriranje i Pretraga:** Pronađite pesme po umetniku, naslovu ili stanici.
- **Izvoz Podataka:** Sačuvajte listu pesama u TXT formatu.
- **Statistika:** Pratite broj jedinstvenih pesama koje ste otkrili.

## Instalacija i Pokretanje

### 1. Prvi korak (Instalacija zavisnosti)
Pokrenite terminal u root folderu i izvršite:
```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Pokretanje Aplikacije
Potrebno je pokrenuti i backend i frontend istovremeno.

**Backend:**
```bash
cd backend
node server.js
```

**Frontend:**
```bash
cd frontend
npm run dev
```

Aplikacija će biti dostupna na adresi: `http://localhost:5173`.

## Kako se koristi
1. Na početnoj stranici dodajte naziv i URL radio stanice (npr. Naxi Radio - `https://naxi.rs`).
2. Kliknite na "Dodaj". Sistem će automatski početi da proverava stanicu svaka 2 minuta (možete promeniti u podešavanjima).
3. Na stranici **"Pesme"** možete videti kompletnu istoriju emitovanih pesama.

## Napomena za Skrapovanje
Različite radio stanice koriste različitu strukturu sajta. Trenutna logika je optimizovana za `naxi.rs`. Za druge stanice koje imaju specifične API-je ili CSS klase, potrebno je prilagoditi `backend/scraper.js`.
